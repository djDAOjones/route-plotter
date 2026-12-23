// CORE-10 stage 4: the languages Export HTML offers for the author's title and labels, so that the page can mark them
// (WCAG 3.1.2). The page's own words are English whatever is chosen (src/adapters/html/page.ts, point 5).
//
// Its claim:
// 1. English is first and is exactly `en`, the page's own tag: with any other spelling of it (`en-GB`, `EN`) the page
//    would take the author's words out of the picture's name for nothing.
// 2. Then a short fixed list in order of name: the other languages of Britain and Ireland, and some more widely
//    written ones. Names are the browser's, in English, as the editor's own words are.
// 3. Last, "Another, or several", whose tag is empty: the page then says that the language is not known. A screen
//    reader may read those words in the wrong voice, but the page does not claim they are English.
// 4. Its limit: no language written from right to left is listed (Arabic, Hebrew, Persian, Urdu). The page marks a
//    language but no direction, and a label mixing two scripts can be drawn out of order. Whoever needs one has the
//    last choice.

/** One language to choose: its tag, as `buildPage` takes it, and its name. */
interface PageLanguage {
  readonly tag: string;
  readonly name: string;
}

/** The page's own language, and the choice at first (point 1). */
export const ENGLISH = 'en';

const OTHERS = [
  'cy', 'ga', 'gd', 'gv', 'kw', 'sco', 'bn', 'de', 'el', 'es', 'fr', 'gu', 'hi', 'it', 'ja', 'la', 'nl', 'pa', 'pl',
  'pt', 'ro', 'so', 'tr', 'uk', 'zh',
] as const;

const names = new Intl.DisplayNames(['en-GB'], { type: 'language' });
const named = (tag: string): PageLanguage => Object.freeze({ tag, name: names.of(tag) ?? tag });

/** Every language offered, in the order it is shown (points 1 to 4). */
export const PAGE_LANGUAGES: readonly PageLanguage[] = Object.freeze([
  named(ENGLISH),
  ...OTHERS.map(named).sort((a, b) => a.name.localeCompare(b.name, 'en-GB')),
  Object.freeze({ tag: '', name: 'Another, or several' }),
]);
