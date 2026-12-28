import { bible, formatReference } from "@/lib/bible";
import type {
  BookHitCount,
  SearchHit,
  SearchMode,
  SearchResponse,
  Testament,
} from "@/lib/types";

const WORD_CHAR = String.raw`[\p{L}\p{N}'’]`;

export function normalizeQuery(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

export function parseSearchMode(value: string | string[] | undefined): SearchMode {
  return value === "contains" ? "contains" : "word";
}

export function parseTestament(
  value: string | string[] | undefined,
): Testament | "all" {
  if (value === "OT" || value === "NT") return value;
  return "all";
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function queryTerms(query: string): string[] {
  const normalized = normalizeQuery(query);
  if (!normalized) return [];

  if (
    (normalized.startsWith('"') && normalized.endsWith('"')) ||
    (normalized.startsWith("“") && normalized.endsWith("”"))
  ) {
    return [normalized.slice(1, -1).trim()].filter(Boolean);
  }

  return normalized.split(" ").filter(Boolean);
}

function isPhraseQuery(query: string): boolean {
  const normalized = normalizeQuery(query);
  return (
    (normalized.startsWith('"') && normalized.endsWith('"') && normalized.length > 2) ||
    (normalized.startsWith("“") && normalized.endsWith("”") && normalized.length > 2) ||
    queryTerms(query).length === 1
  );
}

function termPattern(term: string, mode: SearchMode): RegExp {
  const escaped = escapeRegExp(term).replace(/['’]/g, "['’]");
  if (mode === "contains") {
    return new RegExp(escaped, "giu");
  }
  return new RegExp(`(?<!${WORD_CHAR})${escaped}(?!${WORD_CHAR})`, "giu");
}

function countMatches(text: string, pattern: RegExp): number {
  const matches = text.match(pattern);
  return matches?.length ?? 0;
}

function verseMatches(
  text: string,
  query: string,
  mode: SearchMode,
): { matched: boolean; occurrences: number } {
  const terms = queryTerms(query);
  if (terms.length === 0) return { matched: false, occurrences: 0 };

  if (isPhraseQuery(query) || terms.length === 1) {
    const phrase = terms.length === 1 ? terms[0] : terms.join(" ");
    const occurrences = countMatches(text, termPattern(phrase, mode));
    return { matched: occurrences > 0, occurrences };
  }

  let occurrences = 0;
  for (const term of terms) {
    const count = countMatches(text, termPattern(term, mode));
    if (count === 0) return { matched: false, occurrences: 0 };
    occurrences += count;
  }

  return { matched: true, occurrences };
}

export function highlightParts(
  text: string,
  query: string,
  mode: SearchMode,
): Array<{ text: string; match: boolean }> {
  const terms = queryTerms(query);
  if (terms.length === 0) return [{ text, match: false }];

  const patterns =
    isPhraseQuery(query) || terms.length === 1
      ? [termPattern(terms.length === 1 ? terms[0] : terms.join(" "), mode)]
      : terms.map((term) => termPattern(term, mode));

  const ranges: Array<{ start: number; end: number }> = [];

  for (const pattern of patterns) {
    const global = new RegExp(pattern.source, pattern.flags);
    for (const match of text.matchAll(global)) {
      if (match.index === undefined) continue;
      ranges.push({ start: match.index, end: match.index + match[0].length });
    }
  }

  if (ranges.length === 0) return [{ text, match: false }];

  ranges.sort((a, b) => a.start - b.start || b.end - a.end);

  const merged: Array<{ start: number; end: number }> = [];
  for (const range of ranges) {
    const last = merged[merged.length - 1];
    if (last && range.start <= last.end) {
      last.end = Math.max(last.end, range.end);
    } else {
      merged.push({ ...range });
    }
  }

  const parts: Array<{ text: string; match: boolean }> = [];
  let cursor = 0;
  for (const range of merged) {
    if (range.start > cursor) {
      parts.push({ text: text.slice(cursor, range.start), match: false });
    }
    parts.push({ text: text.slice(range.start, range.end), match: true });
    cursor = range.end;
  }
  if (cursor < text.length) {
    parts.push({ text: text.slice(cursor), match: false });
  }
  return parts;
}

export function searchBible(
  rawQuery: string,
  options: { mode?: SearchMode; testament?: Testament | "all" } = {},
): SearchResponse {
  const query = normalizeQuery(rawQuery);
  const mode = options.mode ?? "word";
  const testament = options.testament ?? "all";
  const bookMeta = new Map(bible.books.map((book) => [book.name, book]));

  const results: SearchHit[] = [];
  const bookCounts = new Map<string, BookHitCount>();
  let occurrenceCount = 0;

  if (!query) {
    return {
      query,
      mode,
      verseCount: 0,
      occurrenceCount: 0,
      books: [],
      results: [],
    };
  }

  for (const verse of bible.verses) {
    const meta = bookMeta.get(verse.book);
    if (!meta) continue;
    if (testament !== "all" && meta.testament !== testament) continue;

    const { matched, occurrences } = verseMatches(verse.text, query, mode);
    if (!matched) continue;

    occurrenceCount += occurrences;
    results.push({
      ...verse,
      reference: formatReference(verse.book, verse.chapter, verse.verse),
      occurrences,
    });

    const current = bookCounts.get(verse.book);
    if (current) {
      current.verses += 1;
      current.occurrences += occurrences;
    } else {
      bookCounts.set(verse.book, {
        book: verse.book,
        testament: meta.testament,
        verses: 1,
        occurrences,
      });
    }
  }

  const books = bible.books
    .map((book) => bookCounts.get(book.name))
    .filter((book): book is BookHitCount => Boolean(book));

  return {
    query,
    mode,
    verseCount: results.length,
    occurrenceCount,
    books,
    results,
  };
}
