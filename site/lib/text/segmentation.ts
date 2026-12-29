export function extractWords(text: string): string[] {
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    return [...new Intl.Segmenter('en', { granularity: 'word' }).segment(text)]
      .filter((s) => s.isWordLike)
      .map((s) => s.segment);
  }
  return text.split(/\s+/u).filter((w) => /[\p{L}\p{N}]/u.test(w));
}

export function countSentences(text: string): number {
  if (!text.trim()) return 0;
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const n = [...new Intl.Segmenter('en', { granularity: 'sentence' }).segment(text)].filter((s) =>
      /[\p{L}\p{N}]/u.test(s.segment),
    ).length;
    return n;
  }
  return text.split(/[.!?।]+\s*/u).filter((s) => /[\p{L}\p{N}]/u.test(s)).length;
}
