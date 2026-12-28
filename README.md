# Every Verse

A Bible concordance: search a word or phrase and every matching verse comes back with its reference.

This project uses Next.js, TypeScript, and Tailwind CSS.

## Translation

The app ships with the **Berean Standard Bible (BSB)**, which is in the public domain. The New International Version (NIV) is copyrighted by Biblica, so the full NIV text cannot be included here. If you later obtain a licensed NIV text in the same verse format, the search layer can use that file instead.

## Getting started

```bash
npm install
npm run build:bible
npm run build:icons
npm run dev
```

The app is a Progressive Web App. After it loads over HTTPS or localhost, you can install it from the browser or with the **Install app** button when the browser offers it.

Open [http://localhost:3000](http://localhost:3000).

`npm run build:bible` downloads the official BSB text if needed and writes `data/bsb.json`.

## Search

- Whole-word search is the default, so `love` does not match `beloved`.
- Contains search matches letters inside longer words.
- Multiple words require every word to appear in the verse.
- Quote a phrase, such as `"Holy Spirit"`, to match those words together.
- Filter by Old Testament, New Testament, or the whole Bible.

## Scripts

- `npm run dev` — start the development server
- `npm run build` — production build
- `npm run start` — run the production server
- `npm run lint` — lint the project
- `npm run build:bible` — rebuild the Bible JSON
