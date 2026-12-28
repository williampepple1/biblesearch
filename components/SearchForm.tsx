"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent } from "react";
import type { SearchMode } from "@/lib/types";

export function SearchForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";
  const urlMode: SearchMode =
    searchParams.get("mode") === "contains" ? "contains" : "word";
  const urlScope = searchParams.get("scope") ?? "all";

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const next = new URLSearchParams();
    const trimmed = String(form.get("q") ?? "").trim();
    const mode = form.get("mode") === "contains" ? "contains" : "word";
    const scope = String(form.get("scope") ?? "all");

    if (trimmed) next.set("q", trimmed);
    if (mode !== "word") next.set("mode", mode);
    if (scope !== "all") next.set("scope", scope);

    const suffix = next.toString();
    router.push(suffix ? `/?${suffix}` : "/");
  }

  return (
    <form
      key={`${urlQuery}|${urlMode}|${urlScope}`}
      onSubmit={onSubmit}
      className="rounded-sm border border-rule bg-paper p-4 shadow-[0_18px_40px_-28px_rgba(20,36,31,0.55)] sm:p-5"
    >
      <label htmlFor="bible-query" className="sr-only">
        Search a word or phrase
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="bible-query"
          name="q"
          defaultValue={urlQuery}
          placeholder="Search a word or phrase"
          autoComplete="off"
          spellCheck={false}
          className="min-h-12 flex-1 border border-rule bg-stone px-4 font-sans text-base text-ink outline-none ring-rubric/30 placeholder:text-muted focus:border-cover focus:ring-2"
        />
        <button
          type="submit"
          className="min-h-12 bg-cover px-6 font-sans text-sm font-semibold tracking-wide text-paper transition-colors hover:bg-cover-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rubric"
        >
          Find every verse
        </button>
      </div>

      <div className="mt-4 flex flex-col gap-3 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <fieldset className="flex flex-wrap items-center gap-3">
          <legend className="sr-only">Match type</legend>
          <label className="inline-flex items-center gap-2">
            <input
              type="radio"
              name="mode"
              value="word"
              defaultChecked={urlMode === "word"}
            />
            Whole word
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="radio"
              name="mode"
              value="contains"
              defaultChecked={urlMode === "contains"}
            />
            Contains
          </label>
        </fieldset>

        <fieldset className="flex flex-wrap items-center gap-3">
          <legend className="sr-only">Testament</legend>
          {[
            ["all", "Whole Bible"],
            ["OT", "Old Testament"],
            ["NT", "New Testament"],
          ].map(([value, label]) => (
            <label key={value} className="inline-flex items-center gap-2">
              <input
                type="radio"
                name="scope"
                value={value}
                defaultChecked={urlScope === value}
              />
              {label}
            </label>
          ))}
        </fieldset>
      </div>
    </form>
  );
}

export function SearchFormFallback() {
  return (
    <div className="h-[8.5rem] animate-pulse rounded-sm border border-rule bg-paper" />
  );
}
