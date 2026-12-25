import { describe, expect, it } from 'vitest';
import { DEFAULT_CAFE_MENU } from '../../data/defaultCafeMenu';
import { DIALOGUE_BANK } from '../../data/dialogueBank';
import { GRAMMAR_BANK } from '../../data/grammarBank';
import { MODULES } from '../../data/modules';
import { VERB_BANK } from '../../data/verbBank';
import { VOCAB_BANK } from '../../data/vocabBank';
import { evaluateItalianAnswer } from '../italianEvaluator';
import { generateOrderExercise } from '../orderGenerator';
import {
  buildDailyMixSession,
  buildLevelCheckSession,
  getLevelReadiness,
  getModuleProgress,
  recordAnswerResult,
} from '../srsEngine';
import { createDefaultState, normalizeLoadedState } from '../storage';

describe('Italiano-Trainer A1 → A2 core', () => {
  it('validates curriculum data integrity with zero duplicates', () => {
    expect(MODULES.length).toBe(12);
    expect(MODULES.filter((m) => m.level === 'A1').length).toBe(6);
    expect(MODULES.filter((m) => m.level === 'A2').length).toBe(6);
    expect(VOCAB_BANK.length).toBeGreaterThanOrEqual(230);
    expect(GRAMMAR_BANK.length).toBe(12);
    expect(VERB_BANK.length).toBe(16);
    expect(DIALOGUE_BANK.length).toBe(16);

    const modIds = new Set(MODULES.map((m) => m.id));
    const seenVocab = new Set<string>();
    for (const v of VOCAB_BANK) {
      expect(modIds.has(v.moduleId)).toBe(true);
      expect(seenVocab.has(v.id)).toBe(false);
      seenVocab.add(v.id);
    }
  });

  it('evaluates Italian answers with apostrophe and accent hints', () => {
    expect(evaluateItalianAnswer("un'acqua", ["un’acqua"]).correct).toBe(true);
    const accentRes = evaluateItalianAnswer('caffe', ['caffè']);
    expect(accentRes.correct).toBe(true);
    expect(accentRes.accentWarning).toContain('caffè');
    expect(evaluateItalianAnswer('ciao', ['grazie']).correct).toBe(false);
  });

  it('records SRS answers, updates streak, and computes A1 readiness', () => {
    const initial = createDefaultState('2026-12-25');
    const next = recordAnswerResult(initial, 'vocab:v-001', true, '2026-12-25');
    expect(next.todayStats.answered).toBe(1);
    expect(next.todayStats.correct).toBe(1);
    expect(next.streakDays).toBe(1);
    expect(next.srs['vocab:v-001'].box).toBe(1);

    const prog = getModuleProgress('a1-begrussung', next.srs);
    expect(prog.learned).toBe(1);

    const readiness = getLevelReadiness('A1', next.srs);
    expect(readiness.vocabLearned).toBe(1);
    expect(readiness.vocabTotal).toBeGreaterThan(100);
  });

  it('builds level-filtered daily mix sessions', () => {
    const a1Session = buildDailyMixSession({}, 10, { levelFocus: 'A1' });
    expect(a1Session.length).toBe(10);
    expect(a1Session.every((e) => e.level === 'A1')).toBe(true);

    const a2Session = buildDailyMixSession({}, 10, { levelFocus: 'A2' });
    expect(a2Session.length).toBe(10);
    expect(a2Session.every((e) => e.level === 'A2')).toBe(true);
  });

  it('builds 15-question A1 and A2 milestone check sessions', () => {
    const a1Check = buildLevelCheckSession('A1', {});
    expect(a1Check.length).toBe(15);
    expect(a1Check.every((e) => e.level === 'A1')).toBe(true);

    const a2Check = buildLevelCheckSession('A2', {});
    expect(a2Check.length).toBe(15);
    expect(a2Check.every((e) => e.level === 'A2')).toBe(true);
  });

  it('generates A1 (1-item) and A2 guest orders from active cafe menu', () => {
    const a1Ord = generateOrderExercise(DEFAULT_CAFE_MENU, 'A1');
    expect(a1Ord.lines.length).toBe(1);
    expect(a1Ord.difficulty).toBe('A1');

    const a2Ord = generateOrderExercise(DEFAULT_CAFE_MENU, 'A2');
    expect(a2Ord.lines.length).toBeGreaterThanOrEqual(1);
    expect(a2Ord.totalEur).toBeGreaterThan(0);
    expect(a2Ord.difficulty).toBe('A2');
  });

  it('rolls over todayStats when date changes and defaults targetLevel to A1', () => {
    const stale = createDefaultState('2020-01-01');
    stale.todayStats.answered = 12;
    const loaded = normalizeLoadedState(stale);
    expect(loaded.todayStats.answered).toBe(0);
    expect(loaded.settings.targetLevel).toBe('A1');
    expect(loaded.passedChecks).toEqual([]);
  });
});
