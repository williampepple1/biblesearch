import { Suspense } from "react";
import { PwaControls } from "@/components/PwaControls";
import { SearchForm, SearchFormFallback } from "@/components/SearchForm";
import {
  SearchResults,
  SearchResultsFallback,
} from "@/components/SearchResults";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b border-cover/20 bg-cover text-paper">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-8 sm:px-6">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            Berean Standard Bible
          </p>
          <h1 className="font-display text-4xl leading-none sm:text-5xl">
            Every Verse
          </h1>
          <p className="max-w-2xl font-serif text-lg leading-8 text-paper/80">
            Search a word and every reference comes back, from Genesis through
            Revelation, in the order they appear.
          </p>
          <PwaControls />
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Suspense fallback={<SearchFormFallback />}>
          <SearchForm />
        </Suspense>
        <Suspense fallback={<SearchResultsFallback />}>
          <SearchResults searchParams={searchParams} />
        </Suspense>
      </main>

      <footer className="border-t border-rule bg-paper">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-6 font-sans text-sm leading-6 text-muted sm:px-6">
          <p>
            Scripture text: Berean Standard Bible, dedicated to the public
            domain.{" "}
            <a
              href="https://berean.bible"
              className="text-cover underline decoration-rule underline-offset-2 hover:text-rubric"
            >
              berean.bible
            </a>
          </p>
          <p>
            The New International Version is copyrighted by Biblica and cannot
            be bundled with this app. A licensed NIV text can be swapped in
            later without changing the search itself.
          </p>
        </div>
      </footer>
    </div>
  );
}
