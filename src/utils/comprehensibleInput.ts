import { VOCAB_BANK } from '../data/vocabBank';
import { CefrLevel, LevelFocus, SrsEntry } from '../types/italian';

export type TextFitTier = 'fit' | 'stretch' | 'hard';

export interface TextFitAssessment {
  tier: TextFitTier;
  labelDe: string;
}

const LEVEL_RANK: Record<CefrLevel, number> = {
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
};

export function getRecommendedItalianLevel(
  srs: Record<string, SrsEntry>,
  targetLevel: LevelFocus,
): CefrLevel {
  if (targetLevel !== 'ALL') return targetLevel;
  const learnedA1 = VOCAB_BANK.filter(
    (v) => v.level === 'A1' && (srs[`vocab:${v.id}`]?.box ?? 0) >= 2,
  ).length;
  if (learnedA1 < 60) return 'A1';
  const learnedA2 = VOCAB_BANK.filter(
    (v) => v.level === 'A2' && (srs[`vocab:${v.id}`]?.box ?? 0) >= 2,
  ).length;
  if (learnedA2 < 60) return 'A2';
  const learnedB1 = VOCAB_BANK.filter(
    (v) => v.level === 'B1' && (srs[`vocab:${v.id}`]?.box ?? 0) >= 2,
  ).length;
  return learnedB1 < 60 ? 'B1' : 'B2';
}

export function assessItalianTextFit(
  itemLevel: CefrLevel,
  srs: Record<string, SrsEntry>,
  targetLevel: LevelFocus,
): TextFitAssessment {
  const rec = getRecommendedItalianLevel(srs, targetLevel);
  const diff = LEVEL_RANK[itemLevel] - LEVEL_RANK[rec];
  if (diff <= 0) return { tier: 'fit', labelDe: 'Passt gut' };
  if (diff === 1) return { tier: 'stretch', labelDe: 'Leicht fordernd' };
  return { tier: 'hard', labelDe: 'Noch schwer' };
}
