// Text statistics and keyword density (deterministic, offline).
import { countSentences, extractWords } from './segmentation';

export const READING_WPM = 200;
export const SPEAKING_WPM = 130;

export interface TextStats {
  readonly characters: number;
  readonly charactersNoSpaces: number;
  readonly words: number;
  readonly uniqueWords: number;
  readonly sentences: number;
  readonly paragraphs: number;
  readonly lines: number;
  readonly bytes: number;
  readonly readingMinutes: number;
  readonly speakingMinutes: number;
  readonly avgWordLength: number;
  readonly avgSentenceLength: number;
}

export interface WordFreq {
  readonly word: string;
  readonly count: number;
  readonly share: number;
}

const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'are',
  'as',
  'at',
  'be',
  'but',
  'by',
  'for',
  'from',
  'had',
  'has',
  'have',
  'he',
  'her',
  'his',
  'i',
  'in',
  'is',
  'it',
  'its',
  'of',
  'on',
  'or',
  'our',
  'she',
  'that',
  'the',
  'their',
  'them',
  'they',
  'this',
  'to',
  'was',
  'we',
  'were',
  'will',
  'with',
  'you',
  'your',
]);

export function textStats(text: string): TextStats {
  let characters: number;
  let charactersNoSpaces: number;
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const graphemes = [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(text)];
    characters = graphemes.length;
    charactersNoSpaces = graphemes.filter((g) => !/^\s+$/u.test(g.segment)).length;
  } else {
    const chars = Array.from(text);
    characters = chars.length;
    charactersNoSpaces = chars.filter((c) => !/\s/u.test(c)).length;
  }

  const wordList = extractWords(text);
  const words = wordList.length;
  const uniqueWords = new Set(wordList.map((w) => w.toLowerCase())).size;
  const sentences = countSentences(text);
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim() !== '').length;
  const lines = text === '' ? 0 : text.split(/\r\n|\r|\n/).length;
  const bytes = new TextEncoder().encode(text).length;
  const totalWordChars = wordList.reduce((acc, w) => acc + [...w].length, 0);

  return {
    characters,
    charactersNoSpaces,
    words,
    uniqueWords,
    sentences,
    paragraphs,
    lines,
    bytes,
    readingMinutes: words / READING_WPM,
    speakingMinutes: words / SPEAKING_WPM,
    avgWordLength: words ? totalWordChars / words : 0,
    avgSentenceLength: sentences ? words / sentences : 0,
  };
}

export function topWords(text: string, limit = 12, excludeStopWords = true): WordFreq[] {
  const wordList = extractWords(text)
    .map((w) => w.toLowerCase())
    .filter((w) => w.length > 1 && (!excludeStopWords || !STOP_WORDS.has(w)));
  if (wordList.length === 0) return [];
  const freq = new Map<string, number>();
  for (const w of wordList) freq.set(w, (freq.get(w) ?? 0) + 1);
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([word, count]) => ({ word, count, share: (count / wordList.length) * 100 }));
}

export function formatMinutes(minutes: number): string {
  if (minutes <= 0) return '0 min';
  const seconds = Math.round(minutes * 60);
  if (seconds < 60) return `${seconds} sec`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s === 0 ? `${m} min` : `${m} min ${s} sec`;
}

