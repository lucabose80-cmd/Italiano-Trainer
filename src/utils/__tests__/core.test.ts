import { describe, expect, it } from 'vitest';
import { DEFAULT_CAFE_MENU } from '../../data/defaultCafeMenu';
import { buildLevelCheckSession } from '../levelCheck';
import { DIALOGUE_BANK } from '../../data/dialogueBank';
import { GRAMMAR_BANK } from '../../data/grammarBank';
import { MODULES } from '../../data/modules';
import { READING_BANK } from '../../data/readingBank';
import { VERB_BANK } from '../../data/verbBank';
import { VOCAB_BANK } from '../../data/vocabBank';
import { CefrLevel } from '../../types/italian';
import { evaluateItalianAnswer } from '../italianEvaluator';
import { generateOrderExercise } from '../orderGenerator';
import {
  buildDailyMixSession,
  buildGuidedLessonSession,
  getLevelReadiness,
  getModuleProgress,
  getNextRecommendedModule,
  markItemKnown,
  recordAnswerResult,
} from '../srsEngine';
import { createDefaultState, normalizeLoadedState } from '../storage';
import { cleanTextForTts } from '../tts';

describe('Italiano-Trainer A1 → B2 core', () => {
  it('validates curriculum data integrity with zero duplicates across A1-B2', () => {
    expect(MODULES.length).toBe(31);
    expect(MODULES.filter((m) => m.level === 'A1').length).toBe(9);
    expect(GRAMMAR_BANK.filter((g) => g.level === 'A1').length).toBe(23);

    for (const [lvl, modules, rules] of [['A2', 8, 23], ['B1', 8, 22], ['B2', 6, 12]] as [CefrLevel, number, number][]) {
      expect(MODULES.filter((m) => m.level === lvl).length).toBe(modules);
      expect(GRAMMAR_BANK.filter((g) => g.level === lvl).length).toBe(rules);
    }

    for (const lvl of ['A1', 'A2', 'B1', 'B2'] as CefrLevel[]) {
      expect(VOCAB_BANK.filter((v) => v.level === lvl).length).toBeGreaterThanOrEqual(250);
      expect(VERB_BANK.filter((v) => v.level === lvl).length).toBeGreaterThanOrEqual(10);
      expect(DIALOGUE_BANK.filter((d) => d.level === lvl).length).toBe(8);
      expect(READING_BANK.filter((r) => r.level === lvl && !r.examLength).length).toBe(3);
      const firstMod = MODULES.find((m) => m.level === lvl);
      expect(firstMod?.track).toBe('grammatik');
    }

    expect(MODULES.find((m) => m.level === 'A1')?.id).toBe('a1-bausteine-satzbau');
    expect(MODULES.find((m) => m.level === 'A2')?.id).toBe('a2-vergangenheit');
    expect(MODULES.find((m) => m.level === 'B1')?.id).toBe('b1-erzaehlen-zeiten');
    expect(MODULES.find((m) => m.level === 'B2')?.id).toBe('b2-hypothesen-konjunktiv');

    expect(VOCAB_BANK.length).toBeGreaterThanOrEqual(2150);
    expect(GRAMMAR_BANK.length).toBe(80);
    expect(GRAMMAR_BANK.reduce((acc, g) => acc + g.drills.length, 0)).toBeGreaterThanOrEqual(440);
    expect(VERB_BANK.length).toBe(186);
    expect(DIALOGUE_BANK.length).toBe(32);
    expect(READING_BANK.length).toBe(27);

    const modIds = new Set(MODULES.map((m) => m.id));
    const seenVocab = new Set<string>();
    for (const v of VOCAB_BANK) {
      expect(modIds.has(v.moduleId)).toBe(true);
      expect(seenVocab.has(v.id)).toBe(false);
      seenVocab.add(v.id);
    }

    // Core A1/A2 phrases should include Wort-für-Wort breakdowns
    const a1a2WithBreakdown = VOCAB_BANK.filter(
      (v) => (v.level === 'A1' || v.level === 'A2') && Boolean(v.breakdown && v.breakdown.trim().length > 0),
    );
    expect(a1a2WithBreakdown.length).toBeGreaterThanOrEqual(25);
  });

  it('teaches building blocks before phrases in guided lessons', () => {
    const starter = buildGuidedLessonSession('a1-bausteine-satzbau', {}, 5);
    expect(starter.some((e) => e.kind === 'learn_vocab')).toBe(true);
    expect(starter.some((e) => e.kind === 'grammar_drill')).toBe(true);

    const begrussung = buildGuidedLessonSession('a1-begrussung', {}, 5);
    const introVocabIds = begrussung
      .filter((e) => e.kind === 'learn_vocab')
      .map((e) => e.srsKey.replace('vocab:', ''));
    const introItems = introVocabIds.map((id) => VOCAB_BANK.find((v) => v.id === id)!);
    const firstPhraseIdx = introItems.findIndex((v) => Boolean(v?.isPhrase));
    if (firstPhraseIdx >= 0) {
      expect(introItems.slice(0, firstPhraseIdx).every((v) => !v?.isPhrase)).toBe(true);
    }
  });

  it('enforces Teach-First invariant for unseen items in guided lessons and daily mix', () => {
    const guided = buildGuidedLessonSession('a1-begrussung', {}, 5);
    expect(guided.length).toBeGreaterThan(0);

    const seenTeachKeys = new Set<string>();
    for (const ex of guided) {
      if (ex.kind === 'learn_vocab' || ex.kind === 'learn_grammar') {
        seenTeachKeys.add(ex.targetSrsKey ?? ex.srsKey);
      } else if (ex.srsKey.startsWith('vocab:')) {
        expect(seenTeachKeys.has(ex.srsKey)).toBe(true);
      }
    }

    const dailyA1 = buildDailyMixSession({}, 10, { levelFocus: 'A1' });
    expect(dailyA1.length).toBeGreaterThanOrEqual(10);
    expect(dailyA1.every((e) => e.level === 'A1')).toBe(true);

    const seenDailyTeach = new Set<string>();
    for (const ex of dailyA1) {
      if (ex.kind === 'learn_vocab' || ex.kind === 'learn_grammar') {
        seenDailyTeach.add(ex.targetSrsKey ?? ex.srsKey);
      } else if (ex.srsKey.startsWith('vocab:')) {
        expect(seenDailyTeach.has(ex.srsKey)).toBe(true);
      }
    }
  });

  it('allows fast-tracking known items via markItemKnown', () => {
    const initial = createDefaultState('2026-12-25');
    const known = markItemKnown(initial, 'vocab:v-001', '2026-12-25');
    expect(known.srs['vocab:v-001']).toBeDefined();
    expect(known.srs['vocab:v-001'].box).toBeGreaterThanOrEqual(2);
    expect(getLevelReadiness('A1', known.srs).vocabLearned).toBe(1);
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

    // Einmal richtig ist noch nicht gekonnt.
    expect(getModuleProgress('a1-begrussung', next.srs).learned).toBe(0);
    expect(getLevelReadiness('A1', next.srs).vocabLearned).toBe(0);

    const twice = recordAnswerResult(next, 'vocab:v-001', true, '2026-12-26');
    expect(getLevelReadiness('A1', twice.srs).vocabLearned).toBe(0);
    const thrice = recordAnswerResult(twice, 'vocab:v-001', true, '2026-12-29');
    expect(getModuleProgress('a1-begrussung', thrice.srs).learned).toBe(1);
    const readiness = getLevelReadiness('A1', thrice.srs);
    expect(readiness.vocabLearned).toBe(1);
    expect(readiness.vocabTotal).toBeGreaterThanOrEqual(250);

    // Wieder falsch: das Wort sitzt doch nicht.
    const forgotten = recordAnswerResult(thrice, 'vocab:v-001', false, '2027-01-05');
    expect(getLevelReadiness('A1', forgotten.srs).vocabLearned).toBe(0);
  });

  it('zählt früher mit „Kann ich schon“ abgehakte Wörter weiter mit', () => {
    const old = { itemId: 'vocab:v-001', box: 2, dueAt: '2026-12-28', seen: 1, correct: 1, lastSeenAt: '2026-12-25T10:00:00Z' };
    expect(getLevelReadiness('A1', { 'vocab:v-001': old }).vocabLearned).toBe(1);
  });

  it('empfiehlt das nächste Modul, sobald alles einmal dran war', () => {
    const first = getNextRecommendedModule('A1', {});
    let state = createDefaultState('2026-12-25');
    const keys = [
      ...VOCAB_BANK.filter((v) => v.moduleId === first.id).map((v) => `vocab:${v.id}`),
      ...GRAMMAR_BANK.filter((g) => g.moduleId === first.id).flatMap((g) => g.drills.map((d) => `grammar:${d.id}`)),
      ...DIALOGUE_BANK.filter((d) => d.moduleId === first.id).map((d) => `dlg:${d.id}`),
      ...READING_BANK.filter((r) => r.moduleId === first.id && !r.examLength).flatMap((r) => r.questions.map((q) => `read:${q.id}`)),
    ];
    for (const key of keys) state = recordAnswerResult(state, key, true, '2026-12-25');
    expect(getModuleProgress(first.id, state.srs).percent).toBeLessThan(100);
    expect(getNextRecommendedModule('A1', state.srs).id).not.toBe(first.id);
  });

  it('builds 20-question milestone check sessions for A1, A2, B1, and B2', () => {
    for (const lvl of ['A1', 'A2', 'B1', 'B2'] as CefrLevel[]) {
      const check = buildLevelCheckSession(lvl, {}).exercises;
      expect(check.length).toBe(20);
      expect(check.every((e) => e.level === lvl)).toBe(true);
    }
  });

  it('generates guest orders across A1, A2, B1, and B2 from active cafe menu', () => {
    for (const lvl of ['A1', 'A2', 'B1', 'B2'] as CefrLevel[]) {
      const ord = generateOrderExercise(DEFAULT_CAFE_MENU, lvl);
      expect(ord.lines.length).toBeGreaterThanOrEqual(1);
      expect(ord.totalEur).toBeGreaterThan(0);
      expect(ord.difficulty).toBe(lvl);
    }
    const a1Ord = generateOrderExercise(DEFAULT_CAFE_MENU, 'A1');
    expect(a1Ord.lines.length).toBe(1);
  });

  it('rolls over todayStats when date changes and migrates legacy A1_A2 focus to ALL', () => {
    const stale = createDefaultState('2020-01-01');
    stale.todayStats.answered = 12;
    const loaded = normalizeLoadedState(stale);
    expect(loaded.todayStats.answered).toBe(0);
    expect(loaded.settings.targetLevel).toBe('A1');
    expect(loaded.passedChecks).toEqual([]);

    const legacy = {
      ...createDefaultState('2026-12-25'),
      settings: { ...createDefaultState('2026-12-25').settings, targetLevel: 'A1_A2' },
    };
    const migrated = normalizeLoadedState(legacy as Parameters<typeof normalizeLoadedState>[0]);
    expect(migrated.settings.targetLevel).toBe('ALL');
  });

  it('cleans blanks and slashes for TTS and migrates v2 autoSpeak false to true on v3', () => {
    expect(cleanTextForTts('Io ___ italiano / inglese  ')).toBe('Io italiano, inglese');

    const v2 = {
      ...createDefaultState('2026-12-25'),
      version: 2,
      settings: { ...createDefaultState('2026-12-25').settings, autoSpeak: false },
    };
    const migratedV3 = normalizeLoadedState(v2);
    expect(migratedV3.version).toBe(3);
    expect(migratedV3.settings.autoSpeak).toBe(true);

    const v3Off = {
      ...createDefaultState('2026-12-25'),
      version: 3,
      settings: { ...createDefaultState('2026-12-25').settings, autoSpeak: false },
    };
    expect(normalizeLoadedState(v3Off).settings.autoSpeak).toBe(false);
  });

  it('places SRS-due items strictly before new items and forces active typing at box >= 3', () => {
    const a1Vocab = VOCAB_BANK.filter((v) => v.level === 'A1');
    const dueSrs: Record<string, { itemId: string; box: number; dueAt: string; seen: number; correct: number; lastSeenAt: string }> = {};
    for (let i = 0; i < 6; i += 1) {
      const v = a1Vocab[i];
      dueSrs[`vocab:${v.id}`] = {
        itemId: `vocab:${v.id}`,
        box: 3,
        dueAt: '2026-12-20',
        seen: 4,
        correct: 3,
        lastSeenAt: '2026-12-19T10:00:00Z',
      };
    }

    const session = buildDailyMixSession(dueSrs, 6, { levelFocus: 'A1' }, '2026-12-25');
    expect(session.length).toBe(6);
    expect(session.every((ex) => ex.kind === 'vocab_type')).toBe(true);
    expect(session.every((ex) => !ex.choices && !ex.chunks)).toBe(true);
  });
});
