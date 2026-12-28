import bibleData from "@/data/bsb.json";
import type { BibleData } from "@/lib/types";

export const bible = bibleData as BibleData;

export function displayBookName(book: string): string {
  return book === "Psalm" ? "Psalms" : book;
}

export function formatReference(
  book: string,
  chapter: number,
  verse: number,
): string {
  return `${displayBookName(book)} ${chapter}:${verse}`;
}

export function bookAnchor(book: string): string {
  return displayBookName(book)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
}
