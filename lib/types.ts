export type Testament = "OT" | "NT";

export type SearchMode = "word" | "contains";

export type BibleBook = {
  name: string;
  testament: Testament;
};

export type BibleVerse = {
  book: string;
  chapter: number;
  verse: number;
  text: string;
};

export type BibleData = {
  translation: string;
  name: string;
  source: string;
  books: BibleBook[];
  verses: BibleVerse[];
};

export type SearchHit = BibleVerse & {
  reference: string;
  occurrences: number;
};

export type BookHitCount = {
  book: string;
  testament: Testament;
  verses: number;
  occurrences: number;
};

export type SearchResponse = {
  query: string;
  mode: SearchMode;
  verseCount: number;
  occurrenceCount: number;
  books: BookHitCount[];
  results: SearchHit[];
};
