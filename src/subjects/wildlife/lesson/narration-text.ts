/** Sentence splitting for narration highlighting (pure). */
export function splitSentences(text: string): string[] {
  // No regex lookbehind (Safari 15): capture the ending punctuation
  // with its sentence, then trim.
  return (text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [])
    .map((s) => s.trim())
    .filter(Boolean);
}
