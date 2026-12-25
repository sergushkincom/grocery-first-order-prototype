export type HighlightPart = {
  text: string
  match: boolean
}

/** Splits `text` so every case-insensitive occurrence of `query` can be marked. */
export function splitHighlight(text: string, query: string): HighlightPart[] {
  const needle = query.trim()
  if (!needle) return [{ text, match: false }]

  const lower = text.toLowerCase()
  const q = needle.toLowerCase()
  const parts: HighlightPart[] = []
  let start = 0

  while (start < text.length) {
    const index = lower.indexOf(q, start)
    if (index === -1) {
      parts.push({ text: text.slice(start), match: false })
      break
    }
    if (index > start) parts.push({ text: text.slice(start, index), match: false })
    parts.push({ text: text.slice(index, index + q.length), match: true })
    start = index + q.length
  }

  return parts.length > 0 ? parts : [{ text, match: false }]
}
