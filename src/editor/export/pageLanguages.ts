// CORE-10 stage 4: the languages Export HTML offers for the author's title and labels, so that the page can mark them,
// and the editor the title in its box (WCAG 3.1.2). The page's own words are English whatever is chosen
// (src/adapters/html/page.ts, point 5).
//
// Its claim:
// 1. English is first and is exactly `en`, the page's own tag: with any other spelling of it (`en-GB`, `EN`) the page
//    would take the author's words out of the picture's name for nothing.
// 2. Then a short fixed list in order of name: the other languages of Britain and Ireland, and some more widely
//    written ones. Each name is written here, in English, as the editor's own words are: `Intl.DisplayNames` is not
//    asked, since Chrome has no name for Manx, Cornish or Scots and gives back "gv", "kw" and "sco".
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

const listed = (tag: string, name: string): PageLanguage => Object.freeze({ tag, name });

/** Every language offered, in the order it is shown (points 1 to 4). */
export const PAGE_LANGUAGES: readonly PageLanguage[] = Object.freeze([
  listed(ENGLISH, 'English'),
  listed('bn', 'Bangla'),
  listed('zh', 'Chinese'),
  listed('kw', 'Cornish'),
  listed('nl', 'Dutch'),
  listed('fr', 'French'),
  listed('de', 'German'),
  listed('el', 'Greek'),
  listed('gu', 'Gujarati'),
  listed('hi', 'Hindi'),
  listed('ga', 'Irish'),
  listed('it', 'Italian'),
  listed('ja', 'Japanese'),
  listed('la', 'Latin'),
  listed('gv', 'Manx'),
  listed('pl', 'Polish'),
  listed('pt', 'Portuguese'),
  listed('pa', 'Punjabi'),
  listed('ro', 'Romanian'),
  listed('sco', 'Scots'),
  listed('gd', 'Scottish Gaelic'),
  listed('so', 'Somali'),
  listed('es', 'Spanish'),
  listed('tr', 'Turkish'),
  listed('uk', 'Ukrainian'),
  listed('cy', 'Welsh'),
  listed('', 'Another, or several'),
]);
