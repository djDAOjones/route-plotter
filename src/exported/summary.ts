// CORE-10 stage 3: the scene's summary, written into the page. It is the one place where the player puts the author's
// own words in the page as text, so it is where they are marked with the author's language (WCAG 3.1.2). The builder
// marks the title, the only other such words (src/adapters/html/page.ts). It stands apart from player.ts, its one
// caller, since no test reaches that file: the elements are handed in, so a test can read what was written in them.
// An attribute cannot be marked in part, and an element's description is read as one run of words, whatever the parts
// it comes from are marked with. So when the author's language is not the page's, the canvas is described by the counts
// alone, which are the page's words; the labels follow them on the page, each marked.
import type { Page } from './frame';
import { LANGUAGE, summaryOf } from './words';

/** What this writes of an element: the page's own elements, or a test's stand-ins. */
export interface Writable<E> {
  textContent: string | null;
  lang: string;
  id: string;
  setAttribute(name: string, value: string): void;
  replaceChildren(...children: E[]): void;
}

/** The id the counts are given when they alone describe the canvas. */
const COUNTS = 'player-counts';

/** The two parts of the page the summary is for, and a maker of the elements it is written in. */
interface Described<E> {
  readonly summary: E;
  readonly canvas: E;
  readonly make: (kind: 'p' | 'ol' | 'li') => E;
}

/** Fills in the scene's summary: a paragraph or an ordered list for each of its blocks, each word of it as text. */
export function writeSummary<E extends Writable<E>>(described: Described<E>, page: Page, lengthMs: number): void {
  const { summary, canvas, make } = described;
  const marked = page.language !== LANGUAGE;
  const holding = (kind: 'p' | 'li', words: string): E => {
    const element = make(kind);
    element.textContent = words;
    return element;
  };
  const blocks = summaryOf(page, lengthMs).map((block) => {
    if ('text' in block) return holding('p', block.text);
    const list = make('ol');
    list.replaceChildren(...block.list.map((label) => {
      const item = holding('li', label);
      if (marked) item.lang = page.language;
      return item;
    }));
    return list;
  });
  summary.replaceChildren(...blocks);
  const [counts] = blocks;
  if (!marked || counts === undefined) return;
  counts.id = COUNTS;
  canvas.setAttribute('aria-describedby', COUNTS);
}
