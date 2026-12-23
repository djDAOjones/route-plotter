// For tests only: a small reader of the built page, since Node has no HTML parser and none is added. It knows what a
// page this folder writes may hold, and throws at anything else, so it never passes over what a browser would read.

/** One element, by its start tag, and the text up to its next tag (for a script, a style or a title, to its end). */
export interface Tag {
  readonly name: string;
  readonly attributes: ReadonlyMap<string, string>;
  readonly text: string;
  /** The ids of the elements it stands in that have one, outermost first. */
  readonly inside: readonly string[];
  /** The language it is marked with, by itself or by the nearest element it stands in; null when none is marked. */
  readonly language: string | null;
}

const CHARACTERS: Readonly<Record<string, string>> = {
  '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'",
};
const read = (text: string) => text.replace(/&(amp|lt|gt|quot|#39);/g, (entity) => CHARACTERS[entity] ?? entity);

/** What stands in these is text to its own end tag, never markup; a title's entities are read, the others' are not. */
const RAW = ['script', 'style', 'title'];

/** These have no end tag. */
const EMPTY = ['meta', 'img', 'input'];

/** A page's elements, in order; throws when one is not ended where it should be. */
export function tagsOf(html: string): Tag[] {
  const start = /<([a-z][a-z0-9]*)((?:\s+[^\s"'<>/=]+(?:="[^"]*")?)*)\s*>/y;
  const end = /<\/([a-z][a-z0-9]*)>/y;
  const tags: Tag[] = [];
  const open: { readonly name: string; readonly id: string | undefined; readonly language: string | null }[] = [];
  let at = html.startsWith('<!DOCTYPE html>') ? html.indexOf('<', 1) : 0;
  while (at !== -1) {
    start.lastIndex = at;
    end.lastIndex = at;
    const ended = end.exec(html)?.[1];
    if (ended !== undefined) {
      const { name } = open.pop() ?? {};
      if (name !== ended) throw new Error(`a ${ended} ends where a ${name ?? 'nothing'} is open`);
      at = html.indexOf('<', at + 1);
      continue;
    }
    const found = start.exec(html);
    if (found === null) throw new Error(`not a tag the page may hold: ${html.slice(at, at + 40)}`);
    const [whole, name = '', written = ''] = found;
    const pairs = [...written.matchAll(/([^\s"'<>/=]+)(?:="([^"]*)")?/g)]
      .map(([, key = '', value = '']) => [key, read(value)] as const);
    const attributes = new Map(pairs);
    // A browser keeps the first of two and a Map the last, so a page may have neither.
    if (new Set(pairs.map(([key]) => key.toLowerCase())).size < pairs.length) {
      throw new Error(`a ${name} has an attribute twice`);
    }
    const language = attributes.get('lang') ?? open.at(-1)?.language ?? null;
    const inside = open.flatMap(({ id }) => (id === undefined ? [] : [id]));
    const from = at + whole.length;
    if (!EMPTY.includes(name)) open.push({ name, id: attributes.get('id'), language });
    if (RAW.includes(name)) {
      const length = html.slice(from).search(new RegExp(`</${name}`, 'i'));
      if (length === -1) throw new Error(`the page's ${name} never ends`);
      const text = html.slice(from, from + length);
      // Past either, a browser no longer takes the next end tag for the script's end.
      if (name === 'script' && /<!--|<script/i.test(text)) throw new Error('a browser would read past the script');
      tags.push({ name, attributes, text: name === 'title' ? read(text) : text, inside, language });
      at = from + length;
    } else {
      at = html.indexOf('<', from);
      tags.push({ name, attributes, text: read(html.slice(from, at === -1 ? undefined : at)), inside, language });
    }
  }
  if (open.length > 0) throw new Error(`the page ends with a ${open.at(-1)?.name ?? ''} open`);
  return tags;
}

/** The one element of that id; throws when the page has none or several. */
export function partOf(html: string, id: string): Tag {
  const [found, ...others] = tagsOf(html).filter(({ attributes }) => attributes.get('id') === id);
  if (found === undefined) throw new Error(`the page has no ${id}`);
  if (others.length > 0) throw new Error(`the page has more than one ${id}`);
  return found;
}
