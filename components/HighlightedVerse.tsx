import { highlightParts } from "@/lib/search";
import type { SearchMode } from "@/lib/types";

type HighlightedVerseProps = {
  text: string;
  query: string;
  mode: SearchMode;
};

export function HighlightedVerse({ text, query, mode }: HighlightedVerseProps) {
  const parts = highlightParts(text, query, mode);

  return (
    <p className="font-serif text-[1.05rem] leading-8 text-ink">
      {parts.map((part, index) =>
        part.match ? (
          <mark
            key={`${part.text}-${index}`}
            className="rounded-[2px] bg-gold/80 px-0.5 text-ink"
          >
            {part.text}
          </mark>
        ) : (
          <span key={`${part.text}-${index}`}>{part.text}</span>
        ),
      )}
    </p>
  );
}
