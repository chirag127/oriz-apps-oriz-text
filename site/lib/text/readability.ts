// Readability formulas (deterministic, offline).
import { automatedReadability } from 'automated-readability';
import { colemanLiau } from 'coleman-liau';
import { flesch } from 'flesch';
import { fleschKincaid } from 'flesch-kincaid';
import { gunningFog } from 'gunning-fog';
import { smogFormula } from 'smog-formula';
import { syllable } from 'syllable';
import { countSentences, extractWords } from './segmentation';

export interface ReadabilityReport {
  readonly words: number;
  readonly sentences: number;
  readonly syllables: number;
  readonly polysyllabicWords: number;
  readonly fleschEase: number;
  readonly fleschLabel: string;
  readonly fleschKincaidGrade: number;
  readonly gunningFog: number;
  readonly smog: number;
  readonly colemanLiau: number;
  readonly ari: number;
  readonly consensusGrade: number;
}

export function fleschBand(score: number): string {
  if (score >= 90) return 'Very easy (Grade 5)';
  if (score >= 80) return 'Easy (Grade 6)';
  if (score >= 70) return 'Fairly easy (Grade 7)';
  if (score >= 60) return 'Standard plain English (Grades 8–9)';
  if (score >= 50) return 'Fairly difficult (Grades 10–12)';
  if (score >= 30) return 'Difficult (College)';
  return 'Very difficult (Graduate / technical)';
}

const round1 = (n: number): number => (Number.isFinite(n) ? Math.round(n * 10) / 10 : 0);

/** Computes six standard English readability indices. Returns null when text has no words. */
export function readability(text: string): ReadabilityReport | null {
  const wordList = extractWords(text).filter((w) => /[a-zA-Z]/.test(w));
  if (wordList.length === 0) return null;
  const sentences = Math.max(1, countSentences(text));
  const words = wordList.length;
  let syllables = 0;
  let polysyllabicWords = 0;
  let letters = 0;
  for (const w of wordList) {
    const syl = Math.max(1, syllable(w));
    syllables += syl;
    if (syl >= 3) polysyllabicWords += 1;
    letters += w.replace(/[^a-zA-Z0-9]/g, '').length;
  }

  const fleschEase = round1(
    Math.max(0, Math.min(100, flesch({ sentence: sentences, word: words, syllable: syllables }))),
  );
  const fleschKincaidGrade = round1(
    Math.max(0, fleschKincaid({ sentence: sentences, word: words, syllable: syllables })),
  );
  const fog = round1(
    Math.max(0, gunningFog({ sentence: sentences, word: words, complexPolysillabicWord: polysyllabicWords })),
  );
  const smog = round1(Math.max(0, smogFormula({ sentence: sentences, polysillabicWord: polysyllabicWords })));
  const cl = round1(Math.max(0, colemanLiau({ sentence: sentences, word: words, letter: letters })));
  const ari = round1(
    Math.max(0, automatedReadability({ sentence: sentences, word: words, character: letters })),
  );
  const consensusGrade = round1((fleschKincaidGrade + fog + smog + cl + ari) / 5);

  return {
    words,
    sentences,
    syllables,
    polysyllabicWords,
    fleschEase,
    fleschLabel: fleschBand(fleschEase),
    fleschKincaidGrade,
    gunningFog: fog,
    smog,
    colemanLiau: cl,
    ari,
    consensusGrade,
  };
}
