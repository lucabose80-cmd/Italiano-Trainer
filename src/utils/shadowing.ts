import { VOCAB_BANK } from '../data/vocabBank';
import type { CefrLevel, LevelFocus, SrsEntry, VocabItem } from '../types/italian';
import { findMissing, Knowledge } from './wordKnowledge';

/** Längere Sätze lassen sich nicht in einem Atemzug mitsprechen. */
const MAX_WORDS = 11;
const MIN_WORDS = 3;

/** Wörter, die schon richtig beantwortet wurden und deren Beispielsatz sich zum Mitsprechen eignet. */
export function getShadowingVocab(srs: Record<string, SrsEntry>, level: LevelFocus): VocabItem[] {
  return VOCAB_BANK.filter((v) => {
    if ((level !== 'ALL' && v.level !== level) || (srs[`vocab:${v.id}`]?.box ?? 0) < 1) return false;
    const words = v.exampleIt.split(/\s+/).length;
    return words >= MIN_WORDS && words <= MAX_WORDS && !v.exampleIt.includes('/');
  });
}

/** Beispielsätze in zufälliger Reihenfolge; Sätze ohne unbekannte Wörter kommen zuerst. */
export function pickShadowingSentences(
  srs: Record<string, SrsEntry>,
  level: 'ALL' | CefrLevel,
  count: number,
  rng: () => number = Math.random,
): { it: string; de: string }[] {
  const known = new Knowledge(srs, level);
  return getShadowingVocab(srs, level)
    .map((v) => ({ v, order: rng() }))
    .sort((a, b) => a.order - b.order)
    // Genug Auswahl zum Sortieren, ohne jeden Satz der Sammlung zu prüfen.
    .slice(0, count * 5)
    .map(({ v }) => ({ v, missing: findMissing({ texts: [v.exampleIt], level: v.level }, known).needs.length }))
    .sort((a, b) => a.missing - b.missing)
    .slice(0, count)
    .map(({ v }) => ({ it: v.exampleIt, de: v.exampleDe }));
}
