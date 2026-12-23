// For tests only: a small reader of the built page, since Node has no HTML parser and none is added. It knows what a
// page this folder writes may hold, and throws at anything else, so it never passes over what a browser would read.

/** One element, by its start tag, and the text up to its next tag (for a script, a style or a title, to its end). */
export interface Tag {
  readonly name: string;
  readonly attributes: ReadonlyMap<string, string>;
  readonly text: string;
}

const CHARACTERS: Readonly<Record<string, string>> = {
  '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'",
};
const read = (text: string) => text.replace(/&(amp|lt|gt|quot|#39);/g, (entity) => CHARACTERS[entity] ?? entity);

/** What stands in these is text to its own end tag, never markup; a title's entities are read, the others' are not. */
const RAW = ['script', 'style', 'title'];

/** A page's elements, in order. */
export function tagsOf(html: string): Tag[] {
  const start = /<([a-z][a-z0-9]*)((?:\s+[^\s"'<>/=]+(?:="[^"]*")?)*)\s*>/y;
  const tags: Tag[] = [];
  let at = html.indexOf('<');
  while (at !== -1) {
    start.lastIndex = at;
    const found = start.exec(html);
    if (found === null) {
      if (!/^<(\/[a-z][a-z0-9]*|!DOCTYPE html)>/.test(html.slice(at, at + 40))) {
        throw new Error(`not a tag the page may hold: ${html.slice(at, at + 40)}`);
      }
      at = html.indexOf('<', at + 1);
      continue;
    }
    const [whole, name = '', written = ''] = found;
    const attributes = new Map([...written.matchAll(/([^\s"'<>/=]+)(?:="([^"]*)")?/g)]
      .map(([, key = '', value = '']) => [key, read(value)]));
    const from = at + whole.length;
    if (RAW.includes(name)) {
      const end = html.slice(from).search(new RegExp(`</${name}`, 'i'));
      if (end === -1) throw new Error(`the page's ${name} never ends`);
      const text = html.slice(from, from + end);
      // Past either, a browser no longer takes the next end tag for the script's end.
      if (name === 'script' && /<!--|<script/i.test(text)) throw new Error('a browser would read past the script');
      tags.push({ name, attributes, text: name === 'title' ? read(text) : text });
      at = html.indexOf('<', from + end);
    } else {
      at = html.indexOf('<', from);
      tags.push({ name, attributes, text: read(html.slice(from, at === -1 ? undefined : at)) });
    }
  }
  return tags;
}

/** The one element of that id; throws when the page has none or several. */
export function partOf(html: string, id: string): Tag {
  const [found, ...others] = tagsOf(html).filter(({ attributes }) => attributes.get('id') === id);
  if (found === undefined) throw new Error(`the page has no ${id}`);
  if (others.length > 0) throw new Error(`the page has more than one ${id}`);
  return found;
}
