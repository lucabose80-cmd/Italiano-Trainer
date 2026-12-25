import { describe, expect, it } from 'vitest';
import { DEFAULT_CAFE_MENU } from '../../data/defaultCafeMenu';
import { DIALOGUE_BANK } from '../../data/dialogueBank';
import { GRAMMAR_BANK } from '../../data/grammarBank';
import { MODULES } from '../../data/modules';
import { VOCAB_BANK } from '../../data/vocabBank';
import { evaluateItalianAnswer } from '../italianEvaluator';
import { generateOrderExercise } from '../orderGenerator';
import { buildDailyMixSession, getModuleProgress, recordAnswerResult } from '../srsEngine';
import { createDefaultState, normalizeLoadedState } from '../storage';

describe('Italiano-Trainer core', () => {
  it('validates curriculum data integrity', () => {
    expect(MODULES.length).toBe(12);
    expect(VOCAB_BANK.length).toBeGreaterThanOrEqual(100);
    expect(GRAMMAR_BANK.length).toBeGreaterThanOrEqual(8);
    expect(DIALOGUE_BANK.length).toBeGreaterThanOrEqual(8);
    const modIds = new Set(MODULES.map((m) => m.id));
    for (const v of VOCAB_BANK) {
      expect(modIds.has(v.moduleId)).toBe(true);
    }
  });

  it('evaluates Italian answers with apostrophe and accent hints', () => {
    expect(evaluateItalianAnswer("un'acqua", ["un’acqua"]).correct).toBe(true);
    const accentRes = evaluateItalianAnswer('caffe', ['caffè']);
    expect(accentRes.correct).toBe(true);
    expect(accentRes.accentWarning).toContain('caffè');
    expect(evaluateItalianAnswer('ciao', ['grazie']).correct).toBe(false);
  });

  it('records SRS answers and updates daily stats and streak', () => {
    const initial = createDefaultState('2026-12-25');
    const next = recordAnswerResult(initial, 'vocab:v-001', true, '2026-12-25');
    expect(next.todayStats.answered).toBe(1);
    expect(next.todayStats.correct).toBe(1);
    expect(next.streakDays).toBe(1);
    expect(next.srs['vocab:v-001'].box).toBe(1);

    const prog = getModuleProgress('m1-begrussung', next.srs);
    expect(prog.learned).toBe(1);
  });

  it('builds a daily mix session', () => {
    const session = buildDailyMixSession({}, 10);
    expect(session.length).toBe(10);
  });

  it('generates valid guest orders from active cafe menu', () => {
    const ord = generateOrderExercise(DEFAULT_CAFE_MENU);
    expect(ord.lines.length).toBeGreaterThanOrEqual(1);
    expect(ord.totalEur).toBeGreaterThan(0);
    expect(ord.spokenScriptIt.length).toBeGreaterThan(10);
  });

  it('rolls over todayStats when date changes', () => {
    const stale = createDefaultState('2020-01-01');
    stale.todayStats.answered = 12;
    const loaded = normalizeLoadedState(stale);
    expect(loaded.todayStats.answered).toBe(0);
  });
});
