import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = path.join(root, "data", "bsb.txt");
const outputPath = path.join(root, "data", "bsb.json");
const sourceUrl = "https://bereanbible.com/bsb.txt";

async function ensureSource() {
  try {
    return await readFile(sourcePath, "utf8");
  } catch {
    const response = await fetch(sourceUrl);
    if (!response.ok) {
      throw new Error(`Failed to download BSB text: ${response.status}`);
    }
    const text = await response.text();
    await mkdir(path.dirname(sourcePath), { recursive: true });
    await writeFile(sourcePath, text, "utf8");
    return text;
  }
}

function parseBible(text) {
  const verses = [];
  const books = [];
  let currentBook = null;
  let testament = "OT";

  for (const rawLine of text.split(/\r?\n/)) {
    const tab = rawLine.indexOf("\t");
    if (tab === -1) continue;

    const reference = rawLine.slice(0, tab).trim();
    const verseText = rawLine.slice(tab + 1).trim();
    const match = reference.match(/^(.+?) (\d+):(\d+)$/);
    if (!match || !verseText) continue;

    const book = match[1];
    const chapter = Number(match[2]);
    const verse = Number(match[3]);

    if (book !== currentBook) {
      currentBook = book;
      if (book === "Matthew") testament = "NT";
      books.push({ name: book, testament });
    }

    verses.push({ book, chapter, verse, text: verseText });
  }

  return {
    translation: "BSB",
    name: "Berean Standard Bible",
    source: sourceUrl,
    books,
    verses,
  };
}

const bible = parseBible(await ensureSource());

if (bible.verses.length < 31000 || bible.books.length !== 66) {
  throw new Error(
    `Unexpected Bible size: ${bible.books.length} books, ${bible.verses.length} verses`,
  );
}

await writeFile(outputPath, JSON.stringify(bible), "utf8");
console.log(
  `Wrote ${bible.verses.length} verses from ${bible.books.length} books to data/bsb.json`,
);
