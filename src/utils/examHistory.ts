import type { CefrLevel } from '../types/italian';
import type { FramePicks } from './examFrames';
import { shuffle } from './shuffle';

export type ExamLevel = Exclude<CefrLevel, 'B2'>;
export type ExamSectionId = 'listening' | 'reading' | 'structure' | 'writing' | 'speaking';

export interface ExamResult {
  date: string;
  level: ExamLevel;
  percents: Partial<Record<ExamSectionId, number>>;
}

/** Merkt sich, was wann dran war. `turn` zählt die erzeugten Prüfungen und Einzelaufgaben. */
export interface ExamHistory {
  turn: number;
  used: Record<string, number>;
  picks: Record<string, FramePicks>;
  results: ExamResult[];
}

export function emptyExamHistory(): ExamHistory {
  return { turn: 0, used: {}, picks: {}, results: [] };
}

/**
 * Feste Texte sind beim zweiten Mal wortgleich, Texte mit Bausteinen nicht.
 * Feste Texte kommen deshalb erst nach dieser Zahl weiterer Runden wieder an die Reihe.
 */
const FIXED_TEXT_REST = 12;

function rank(history: ExamHistory, key: string, fixed: boolean): number {
  const last = history.used[key];
  return last === undefined ? 0 : last + (fixed ? FIXED_TEXT_REST : 0);
}

/** Bevorzugt, was noch nie oder am längsten nicht dran war; bei Gleichstand entscheidet der Zufall. */
export function pickFresh<T>(
  items: T[],
  count: number,
  history: ExamHistory,
  keyOf: (item: T) => string,
  random: () => number = Math.random,
  isFixed: (item: T) => boolean = () => false,
): T[] {
  return shuffle(items, random)
    .map((item) => ({ item, rank: rank(history, keyOf(item), isFixed(item)) }))
    .sort((a, b) => a.rank - b.rank)
    .slice(0, count)
    .map((x) => x.item);
}

/** Kopie für die nächste Runde; die Vorlage bleibt unverändert. */
export function nextTurn(history: ExamHistory): ExamHistory {
  return {
    turn: history.turn + 1,
    used: { ...history.used },
    picks: { ...history.picks },
    results: history.results,
  };
}
