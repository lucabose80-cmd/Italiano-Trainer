import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { VOCAB_BANK } from '../../data/vocabBank';
import type { UserState } from '../../types/italian';
import { getItemStage, getTodayIso, recordAnswerResult } from '../srsEngine';
import { createDefaultState } from '../storage';

const KEY = `vocab:${VOCAB_BANK[0].id}`;

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const DAY = 24 * 60 * 60 * 1000;
const gapDays = (s: UserState) => (Date.parse(s.srs[KEY].dueAt) - Date.parse(getTodayIso())) / DAY;
const answer = (s: UserState, ok: boolean) => recordAnswerResult(s, KEY, ok);
const goToDue = (s: UserState) => vi.setSystemTime(new Date(`${s.srs[KEY].dueAt}T12:00:00`));

/** Bis Stufe 5 immer genau bei Fälligkeit richtig beantwortet. */
function reachTop(): UserState {
  vi.setSystemTime(new Date(2027, 0, 4, 12));
  let s = createDefaultState();
  for (let i = 0; i < 5; i += 1) {
    if (i > 0) goToDue(s);
    s = answer(s, true);
  }
  expect(s.srs[KEY].box).toBe(5);
  return s;
}

it('fragt Gekonntes auf Stufe 5 weiter ab, in wachsenden Abständen', () => {
  let s = reachTop();
  const gaps = [gapDays(s)];
  for (let i = 0; i < 4; i += 1) {
    goToDue(s);
    s = answer(s, true);
    gaps.push(gapDays(s));
  }
  expect(gaps).toEqual([30, 60, 120, 120, 120]);
});

it('beginnt nach einem Fehler wieder beim ersten Abstand', () => {
  let s = reachTop();
  goToDue(s);
  s = answer(s, true);
  goToDue(s);
  s = answer(s, false);
  expect(s.srs[KEY].box).toBe(4);
  expect(gapDays(s)).toBeLessThan(1);
  vi.setSystemTime(Date.now() + DAY);
  s = answer(s, true);
  expect(gapDays(s)).toBe(30);
});

it('lässt den Abstand durch Üben vor der Fälligkeit weder wachsen noch schrumpfen', () => {
  let s = reachTop();
  goToDue(s);
  s = answer(s, true);
  const gap = gapDays(s);
  vi.setSystemTime(Date.now() + 5 * DAY);
  s = answer(answer(s, true), true);
  expect(gapDays(s)).toBe(gap);
});

it('zeigt eine Stufe nur für Vokabeln, Grammatik und Konjugationen', () => {
  expect(getItemStage(reachTop().srs, KEY)).toBe(5);
  expect(getItemStage({}, KEY)).toBe(0);
  expect(getItemStage({}, 'dlg:x')).toBeNull();
});
