import { splitHighlight } from "@/lib/search-highlight"

export function HighlightedName({ name, query }: { name: string; query: string }) {
  const parts = splitHighlight(name, query)

  return (
    <>
      {parts.map((part, index) =>
        part.match ? (
          <mark
            key={`${part.text}-${index}`}
            className="rounded-sm bg-secondary px-0.5 font-semibold text-secondary-foreground"
          >
            {part.text}
          </mark>
        ) : (
          <span key={`${part.text}-${index}`}>{part.text}</span>
        ),
      )}
    </>
  )
}
