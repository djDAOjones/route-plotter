// CORE-09: the database recovery writes to, behind a small interface so its users are tested with a stand-in. It
// opens v4's database alone (names.ts): it never opens, lists or deletes another database, and never touches
// `localStorage`.
import { DATABASE, DATABASE_VERSION, STORES } from './names';
import type { StoreName } from './names';

/** A key-value store in v4's database. Values are copied in and out, as IndexedDB copies them. */
export interface Store {
  get(store: StoreName, key: string): Promise<unknown>;
  put(store: StoreName, key: string, value: unknown): Promise<void>;
  delete(store: StoreName, key: string): Promise<void>;
  keys(store: StoreName): Promise<string[]>;
}

// The parts of the browser's IndexedDB the store uses, typed so that the browser's `indexedDB` and a test's stand-in
// both fit: a handler is set, never read, so its parameters are `never`.
type Handler = ((this: never, event: never) => unknown) | null;
interface Request<T> {
  readonly result: T;
  readonly error: unknown;
  onsuccess: Handler;
  onerror: Handler;
}
interface Objects {
  get(key: string): Request<unknown>;
  put(value: unknown, key: string): Request<unknown>;
  delete(key: string): Request<unknown>;
  getAllKeys(): Request<unknown[]>;
}
interface Transaction {
  readonly error: unknown;
  oncomplete: Handler;
  onerror: Handler;
  onabort: Handler;
  objectStore(name: string): Objects;
}
interface Database {
  readonly objectStoreNames: { contains(name: string): boolean };
  createObjectStore(name: string): unknown;
  transaction(store: string, mode: 'readonly' | 'readwrite'): Transaction;
}
/** The part of the browser's `indexedDB` the store uses. */
export interface Opener {
  open(name: string, version: number): Request<Database> & { onupgradeneeded: Handler };
}

const failure = (error: unknown, words: string) => (error instanceof Error ? error : new Error(words));

function done<T>(request: Request<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(failure(request.error, 'The browser’s storage refused a request.'));
  });
}

function committed(transaction: Transaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(failure(transaction.error, 'The browser’s storage refused a write.'));
    transaction.onabort = () => reject(failure(transaction.error, 'The browser’s storage stopped a write.'));
  });
}

/** v4's database, opened (and on first use created with both stores) through `factory`, the browser's `indexedDB`. */
export async function openDatabase(factory: Opener): Promise<Store> {
  const request = factory.open(DATABASE, DATABASE_VERSION);
  request.onupgradeneeded = () => {
    const database = request.result;
    for (const name of Object.values(STORES)) {
      if (!database.objectStoreNames.contains(name)) database.createObjectStore(name);
    }
  };
  const database = await done(request);
  const read = async <T>(store: StoreName, ask: (objects: Objects) => Request<T>): Promise<T> =>
    done(ask(database.transaction(store, 'readonly').objectStore(store)));
  const write = async (store: StoreName, change: (objects: Objects) => void): Promise<void> => {
    const transaction = database.transaction(store, 'readwrite');
    const finished = committed(transaction);
    change(transaction.objectStore(store));
    await finished;
  };
  return {
    get: (store, key) => read<unknown>(store, (objects) => objects.get(key)),
    put: (store, key, value) => write(store, (objects) => objects.put(value, key)),
    delete: (store, key) => write(store, (objects) => objects.delete(key)),
    keys: async (store) => (await read(store, (objects) => objects.getAllKeys())).filter((key): key is string => typeof key === 'string'),
  };
}
