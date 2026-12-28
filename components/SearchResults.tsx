import { HighlightedVerse } from "@/components/HighlightedVerse";
import { bookAnchor, displayBookName } from "@/lib/bible";
import {
  parseSearchMode,
  parseTestament,
  searchBible,
} from "@/lib/search";
import type { BookHitCount } from "@/lib/types";

type SearchResultsProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function BookNav({
  books,
  className,
}: {
  books: BookHitCount[];
  className: string;
}) {
  return (
    <nav aria-label="Books with matches" className={className}>
      <ol className="space-y-1">
        {books.map((book) => (
          <li key={book.book}>
            <a
              href={`#${bookAnchor(book.book)}`}
              className="flex items-baseline justify-between gap-3 border-b border-rule/70 py-1.5 font-sans text-sm text-ink hover:text-rubric"
            >
              <span>{displayBookName(book.book)}</span>
              <span className="tabular-nums text-muted">{book.verses}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export async function SearchResults({ searchParams }: SearchResultsProps) {
  const params = await searchParams;
  const query = firstParam(params.q);
  const mode = parseSearchMode(params.mode);
  const testament = parseTestament(params.scope);

  if (!query.trim()) {
    return (
      <section className="mt-10 border-t border-rule pt-8">
        <p className="max-w-2xl font-serif text-lg leading-8 text-muted">
          Type a word to see every verse that uses it. Whole-word search finds
          “love” without matching “beloved”; switch to Contains if you want
          every partial match.
        </p>
      </section>
    );
  }

  const search = searchBible(query, { mode, testament });

  if (search.verseCount === 0) {
    return (
      <section className="mt-10 border-t border-rule pt-8">
        <h2 className="font-display text-2xl text-cover">No verses found</h2>
        <p className="mt-3 max-w-2xl font-serif text-lg leading-8 text-muted">
          Nothing in this search uses “{search.query}”. Try another spelling, or
          switch to Contains to look inside longer words.
        </p>
      </section>
    );
  }

  const grouped = new Map<string, typeof search.results>();
  for (const hit of search.results) {
    const list = grouped.get(hit.book);
    if (list) list.push(hit);
    else grouped.set(hit.book, [hit]);
  }

  return (
    <section className="mt-10">
      <div className="mb-8 lg:hidden">
        <p className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-muted">
          Concordance
        </p>
        <p className="mt-2 font-display text-3xl leading-none text-cover">
          {search.verseCount.toLocaleString()}
        </p>
        <p className="mt-2 font-sans text-sm leading-6 text-muted">
          {search.verseCount === 1 ? "verse" : "verses"} use “{search.query}”
          {search.occurrenceCount !== search.verseCount
            ? ` · ${search.occurrenceCount.toLocaleString()} occurrences`
            : ""}
        </p>
        <details className="mt-4">
          <summary className="cursor-pointer font-sans text-sm font-semibold text-cover">
            Jump to a book
          </summary>
          <BookNav books={search.books} className="mt-3 max-h-64 overflow-auto pr-2" />
        </details>
      </div>

      <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="hidden lg:sticky lg:top-6 lg:block lg:self-start">
        <p className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-muted">
          Concordance
        </p>
        <p className="mt-2 font-display text-3xl leading-none text-cover">
          {search.verseCount.toLocaleString()}
        </p>
        <p className="mt-2 font-sans text-sm leading-6 text-muted">
          {search.verseCount === 1 ? "verse" : "verses"} use “{search.query}”
          {search.occurrenceCount !== search.verseCount
            ? ` · ${search.occurrenceCount.toLocaleString()} occurrences`
            : ""}
        </p>
        <BookNav
          books={search.books}
          className="mt-6 max-h-[70vh] overflow-auto pr-2"
        />
      </aside>

      <div className="space-y-10">
        {search.books.map((book) => {
          const hits = grouped.get(book.book) ?? [];
          return (
            <article key={book.book} id={bookAnchor(book.book)} className="scroll-mt-6">
              <header className="mb-4 flex items-end justify-between gap-4 border-b border-cover/20 pb-2">
                <h2 className="font-display text-2xl text-cover">
                  {displayBookName(book.book)}
                </h2>
                <p className="font-sans text-sm text-muted">
                  {book.verses} {book.verses === 1 ? "verse" : "verses"}
                </p>
              </header>
              <ol className="space-y-5">
                {hits.map((hit) => (
                  <li
                    key={hit.reference}
                    className="grid gap-2 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-5"
                  >
                    <p className="font-sans text-sm font-semibold tracking-wide text-rubric">
                      {hit.reference}
                    </p>
                    <HighlightedVerse
                      text={hit.text}
                      query={search.query}
                      mode={search.mode}
                    />
                  </li>
                ))}
              </ol>
            </article>
          );
        })}
      </div>
      </div>
    </section>
  );
}

export function SearchResultsFallback() {
  return (
    <p className="mt-10 font-serif text-lg text-muted">
      Looking through every verse…
    </p>
  );
}
