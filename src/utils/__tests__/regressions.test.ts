import { describe, expect, it } from 'vitest';
import { DEFAULT_CAFE_MENU } from '../../data/defaultCafeMenu';
import { DIALOGUE_BANK } from '../../data/dialogueBank';
import { GRAMMAR_BANK } from '../../data/grammarBank';
import { getVerbAcceptedForms, VERB_BANK } from '../../data/verbBank';
import { VOCAB_BANK } from '../../data/vocabBank';
import { WRITING_BANK } from '../../data/writingBank';
import { SrsEntry, UserState } from '../../types/italian';
import { mergeUserStateWithRemote } from '../cloudSync';
import { evaluateItalianAnswer } from '../italianEvaluator';
import { generateOrderExercise, isModifierSensible } from '../orderGenerator';
import {
  generateItalianListening,
  generateItalianReading,
  generateItalianWriting,
} from '../practiceGenerators';
import { scrambleChunks, seededShuffle } from '../shuffle';
import {
  buildLevelCheckSession,
  buildWeakDrillSession,
  getEffectiveStreak,
  getVocabAcceptedAnswers,
  getWeakSrsCount,
} from '../srsEngine';
import { createDefaultState } from '../storage';

const words = (text: string) => text.trim().split(/\s+/).length;
const seeds = Array.from({ length: 60 }, (_, i) => 1_700_000_000_000 + i * 7919);

function entry(id: string, seen: number, correct: number, lastSeenAt = '2026-01-01T10:00:00.000Z'): SrsEntry {
  return { itemId: id, box: 1, dueAt: '2026-01-01', seen, correct, lastSeenAt };
}

describe('Aufgaben sind lösbar', () => {
  it('accepts every vocab entry, its variants and its text without brackets', () => {
    for (const v of VOCAB_BANK) {
      const accepted = getVocabAcceptedAnswers(v);
      expect(evaluateItalianAnswer(v.it, accepted).correct, v.id).toBe(true);
      expect(evaluateItalianAnswer(v.it.replace(/\s*\([^)]*\)/g, ''), accepted).correct, v.id).toBe(true);
      expect(evaluateItalianAnswer(v.it.replace(/\//g, ' '), accepted).correct, v.id).toBe(true);
    }
  });

  it('offers exactly one correct choice per question in the level checks', () => {
    for (const level of ['A1', 'A2', 'B1', 'B2'] as const) {
      for (let run = 0; run < 40; run += 1) {
        for (const ex of buildLevelCheckSession(level, {})) {
          if (!ex.choices || ex.chunks) continue;
          expect(new Set(ex.choices).size, ex.id).toBe(ex.choices.length);
          const right = ex.choices.filter((c) => evaluateItalianAnswer(c, ex.acceptedAnswers).correct);
          expect(right, ex.id).toEqual([ex.answer]);
        }
      }
    }
  });

  it('builds an accepted sentence from every dialogue and grammar puzzle', () => {
    for (const d of DIALOGUE_BANK) {
      expect(evaluateItalianAnswer(d.chunks.join(' '), d.acceptedReplies).correct, d.id).toBe(true);
    }
    for (const drill of GRAMMAR_BANK.flatMap((g) => g.drills)) {
      if (drill.chunks) {
        const accepted = drill.acceptedAnswers ?? [drill.answer];
        expect(evaluateItalianAnswer(drill.chunks.join(' '), accepted).correct, drill.id).toBe(true);
        expect(scrambleChunks(drill.chunks, drill.id)).not.toEqual(drill.chunks);
      }
      expect((drill.sentenceIt ?? '').split('___').length, drill.id).toBeLessThanOrEqual(2);
      if (drill.choices) expect(drill.choices, drill.id).toContain(drill.answer);
    }
  });

  it('keeps writing samples at or above their own minimum length', () => {
    const generated = seeds.flatMap((s) => (['A1', 'A2', 'B1'] as const).map((l) => generateItalianWriting(l, s)));
    for (const task of [...WRITING_BANK, ...generated]) {
      expect(words(task.sampleIt), task.id).toBeGreaterThanOrEqual(task.minWords);
    }
  });

  it('accepts feminine participles and common verb variants', () => {
    const andare = VERB_BANK.find((v) => v.infinitive === 'andare')!;
    expect(getVerbAcceptedForms(andare, 'sono andato')).toContain('sono andata');
    const dovere = VERB_BANK.find((v) => v.infinitive === 'dovere')!;
    expect(getVerbAcceptedForms(dovere, 'dové')).toContain('dovette');
  });
});

describe('Abwechslung', () => {
  it('spreads the correct answer over all positions', () => {
    const drills = GRAMMAR_BANK.flatMap((g) => g.drills).filter((d) => d.choices);
    const positions = drills.map((d) => seededShuffle(d.choices!, d.id).indexOf(d.answer));
    for (const pos of [0, 1, 2, 3]) {
      expect(positions.filter((p) => p === pos).length).toBeGreaterThan(drills.length * 0.1);
    }
  });

  it('varies every answer of the generated exercises', () => {
    for (const level of ['A1', 'A2', 'B1'] as const) {
      expect(new Set(seeds.map((s) => generateItalianListening(level, s).answer)).size).toBe(3);
    }
    for (const level of ['A1', 'A2'] as const) {
      const passages = seeds.map((s) => generateItalianReading(level, s));
      for (const q of [0, 1, 2]) {
        expect(new Set(passages.map((p) => p.questions[q].answer)).size).toBeGreaterThanOrEqual(3);
      }
      for (const q of passages.flatMap((p) => p.questions)) {
        expect(q.choices).toContain(q.answer);
        expect(new Set(q.choices).size).toBe(3);
      }
    }
    expect(new Set(seeds.map((s) => generateItalianWriting('A2', s).titleDe)).size).toBeGreaterThan(6);
  });

  it('creates only sensible orders', () => {
    const cold = DEFAULT_CAFE_MENU.find((m) => m.id === 'menu-macchiato-freddo')!;
    const decaf = DEFAULT_CAFE_MENU.find((m) => m.id === 'menu-deca')!;
    expect(isModifierSensible(cold, 'molto-caldo')).toBe(false);
    expect(isModifierSensible(decaf, 'decaffeinato')).toBe(false);
    for (let i = 0; i < 200; i += 1) {
      const order = generateOrderExercise(DEFAULT_CAFE_MENU, 'B2');
      expect(order.spokenScriptIt).not.toContain('Ciao!');
      expect(order.spokenScriptIt.includes('il conto')).toBe(order.place === 'al_tavolo');
      expect(order.spokenScriptDe).not.toMatch(/am tisch|an der theke|zum mitnehmen/);
    }
  });
});

describe('Fortschritt', () => {
  it('counts only items with mistakes as weak', () => {
    const [a, b] = VOCAB_BANK.filter((v) => v.level === 'A1');
    const srs = { [`vocab:${a.id}`]: entry(a.id, 1, 1), [`vocab:${b.id}`]: entry(b.id, 2, 1) };
    expect(getWeakSrsCount(srs, 'A1')).toBe(1);
    expect(buildWeakDrillSession(srs, 'A1').map((e) => e.srsKey)).toEqual([`vocab:${b.id}`]);
  });

  it('shows a broken streak as zero', () => {
    expect(getEffectiveStreak(5, '2026-03-09', '2026-03-10')).toBe(5);
    expect(getEffectiveStreak(5, '2026-03-08', '2026-03-10')).toBe(0);
    expect(getEffectiveStreak(5, null, '2026-03-10')).toBe(0);
  });

  it('returns the same state when the cloud has nothing new', () => {
    const local: UserState = { ...createDefaultState(), srs: { x: entry('x', 1, 1) } };
    const remote = JSON.parse(JSON.stringify(local)) as UserState;
    expect(mergeUserStateWithRemote(local, remote)).toBe(local);
  });

  it('does not bring old progress back after a reset', () => {
    const before: UserState = {
      ...createDefaultState(),
      srs: { old: entry('old', 3, 3) },
      streakDays: 9,
      lastActiveDate: '2026-01-01',
      passedChecks: ['A1'],
      history: { '2026-01-01': { answered: 4, correct: 4 } },
    };
    const reset: UserState = { ...createDefaultState(), resetAt: '2026-01-02T00:00:00.000Z' };

    const sameDevice = mergeUserStateWithRemote(reset, before);
    const otherDevice = mergeUserStateWithRemote(before, reset);
    for (const merged of [sameDevice, otherDevice]) {
      expect(merged.srs).toEqual({});
      expect(merged.streakDays).toBe(0);
      expect(merged.passedChecks).toEqual([]);
      expect(merged.history).toEqual({});
      expect(merged.resetAt).toBe(reset.resetAt);
    }
  });

  it('keeps a broken streak broken when an older cloud copy arrives', () => {
    const local: UserState = { ...createDefaultState(), streakDays: 1, lastActiveDate: '2026-03-10' };
    const merged = mergeUserStateWithRemote(local, { streakDays: 30, lastActiveDate: '2026-03-01' });
    expect(merged.streakDays).toBe(1);
  });
});
