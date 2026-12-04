// CORE-09: stand-ins for the browser's storage, for storage's tests only (no package fakes IndexedDB here): a Web Locks
// manager shared by the tabs of one test, and an `indexedDB` holding several databases, which records every database
// opened or deleted, and every lock asked for. Each copies values in and out with structuredClone, as the browser does.
import type { Opener } from './indexeddb';
import type { Locks } from './recovery';

/**
 * One browser's lock manager: the tabs of a test share it, as the tabs of one origin share `navigator.locks`. `seeded`
 * names locks another page (v3, say) already holds and never lets go in the test: each is held from the start.
 */
export function memoryLocks(seeded: readonly string[] = []): Locks & { readonly held: ReadonlySet<string>; readonly asked: readonly string[] } {
  const held = new Set<string>(seeded);
  const asked: string[] = [];
  return {
    held,
    asked,
    async request(name, _options, callback) {
      asked.push(name);
      if (held.has(name)) return callback(null);
      held.add(name);
      try {
        return await callback({ name });
      } finally {
        held.delete(name);
      }
    },
  };
}

type Database = { version: number; readonly stores: Map<string, Map<string, unknown>> };

interface Request<T> {
  result: T;
  error: unknown;
  onsuccess: (() => void) | null;
  onerror: (() => void) | null;
}

/** A request whose work runs a moment later, as the browser's do: its result and onsuccess, or its error and onerror. */
function later<T>(work: () => T, empty: T): Request<T> {
  const request: Request<T> = { result: empty, error: null, onsuccess: null, onerror: null };
  queueMicrotask(() => {
    try {
      request.result = work();
      request.onsuccess?.();
    } catch (error) {
      request.error = error;
      request.onerror?.();
    }
  });
  return request;
}

function handle(database: Database) {
  return {
    objectStoreNames: { contains: (name: string) => database.stores.has(name) },
    createObjectStore: (name: string) => database.stores.set(name, new Map()),
    transaction(name: string, mode: 'readonly' | 'readwrite') {
      const objects = database.stores.get(name);
      if (objects === undefined) throw new Error(`no store ${name}`);
      const transaction = {
        error: null as unknown,
        oncomplete: null as (() => void) | null,
        onerror: null as (() => void) | null,
        onabort: null as (() => void) | null,
        objectStore: () => ({
          get: (key: string) => later<unknown>(() => structuredClone(objects.get(key)), undefined),
          getAllKeys: () => later<unknown[]>(() => [...objects.keys()], []),
          put: (value: unknown, key: string) => {
            if (mode !== 'readwrite') throw new Error('read-only transaction');
            return later<unknown>(() => void objects.set(key, structuredClone(value)), undefined);
          },
          delete: (key: string) => {
            if (mode !== 'readwrite') throw new Error('read-only transaction');
            return later<unknown>(() => void objects.delete(key), undefined);
          },
        }),
      };
      setTimeout(() => transaction.oncomplete?.(), 0);
      return transaction;
    },
  };
}

/** An `indexedDB` holding `seed`'s databases (name → store → key → value); `opened` and `deleted` list every call. */
export function fakeIndexedDb(seed: Record<string, Record<string, Record<string, unknown>>> = {}) {
  const databases = new Map<string, Database>();
  for (const [name, stores] of Object.entries(seed)) {
    databases.set(name, {
      version: 1,
      stores: new Map(Object.entries(stores).map(([store, entries]) => [store, new Map(Object.entries(structuredClone(entries)))])),
    });
  }
  const opened: string[] = [];
  const deleted: string[] = [];
  const factory: Opener & { deleteDatabase(name: string): unknown } = {
    open(name, version) {
      opened.push(name);
      let database = databases.get(name);
      if (database === undefined) databases.set(name, (database = { version: 0, stores: new Map() }));
      const found = database;
      const request = {
        result: handle(found),
        error: null as unknown,
        onsuccess: null as (() => void) | null,
        onerror: null as (() => void) | null,
        onupgradeneeded: null as (() => void) | null,
      };
      queueMicrotask(() => {
        if (version > found.version) {
          found.version = version;
          request.onupgradeneeded?.();
        }
        request.onsuccess?.();
      });
      return request;
    },
    deleteDatabase(name) {
      deleted.push(name);
      databases.delete(name);
      return later<undefined>(() => undefined, undefined);
    },
  };
  return { factory, databases, opened, deleted };
}
