import { describe, expect, it } from 'vitest';
import { GRAMMAR_BANK } from '../../data/grammarBank';
import { VOCAB_BANK } from '../../data/vocabBank';
import { SessionExercise, SrsEntry, UserState } from '../../types/italian';
import { mergeUserStateWithRemote } from '../cloudSync';
import {
  addDaysIso,
  buildDailyMixSession,
  buildGuidedLessonSession,
  buildWeakDrillSession,
  getDueSrsCount,
  getTodayIso,
  markItemIntroduced,
  recordAnswerResult,
} from '../srsEngine';
import { createDefaultState } from '../storage';
import { getVerbTasks } from '../verbPractice';

const today = getTodayIso();
const isTeachCard = (ex: SessionExercise) => ex.kind === 'learn_vocab' || ex.kind === 'learn_grammar';

function entry(itemId: string, box: number, daysOverdue: number, extra: Partial<SrsEntry> = {}): SrsEntry {
  return {
    itemId,
    box,
    dueAt: addDaysIso(today, -daysOverdue),
    seen: 3,
    correct: 3,
    lastSeenAt: `${addDaysIso(today, -daysOverdue - 5)}T10:00:00.000Z`,
    ...extra,
  };
}

const toSrs = (entries: SrsEntry[]) => Object.fromEntries(entries.map((e) => [e.itemId, e]));

describe('Fälliges: das älteste zuerst', () => {
  it('sortiert Vokabeln, Grammatik und Konjugationen gemeinsam nach Fälligkeit', () => {
    const vocab = VOCAB_BANK.filter((v) => v.level === 'A1').map((v) => `vocab:${v.id}`);
    const drill = `grammar:${GRAMMAR_BANK.find((g) => g.level === 'A1')!.drills[0].id}`;
    const verb = getVerbTasks('A1')[0].key;
    // Das Unsicherste ist am kürzesten fällig und darf trotzdem nicht vorne stehen.
    const srs = toSrs([
      entry(vocab[0], 0, 0),
      entry(vocab[1], 1, 1),
      entry(verb, 2, 4),
      entry(vocab[2], 3, 6),
      entry(drill, 4, 8),
      entry(vocab[3], 5, 10),
    ]);
    const expected = [vocab[3], drill, vocab[2], verb, verb, vocab[1], vocab[0]];
    const mix = buildDailyMixSession(srs, 10, { levelFocus: 'A1' });
    expect(mix.slice(0, 7).map((ex) => ex.srsKey)).toEqual(expected);
    const lesson = buildGuidedLessonSession(VOCAB_BANK[0].moduleId, srs, 5, today, 'A1');
    expect(lesson.slice(0, 7).map((ex) => ex.srsKey)).toEqual(expected);
  });

  it('lässt bei großem Rückstand das Jüngste liegen, nicht das Älteste', () => {
    const vocab = VOCAB_BANK.filter((v) => v.level === 'A1').slice(0, 14).map((v) => `vocab:${v.id}`);
    const srs = toSrs(vocab.map((key, i) => entry(key, i % 5, i)));
    const mix = buildDailyMixSession(srs, 10, { levelFocus: 'A1' });
    expect(mix.slice(0, 10).map((ex) => ex.srsKey)).toEqual([...vocab].reverse().slice(0, 10));
  });

  it('beginnt „Schwächen üben“ mit dem am längsten nicht Geübten', () => {
    const vocab = VOCAB_BANK.filter((v) => v.level === 'A1').slice(0, 4).map((v) => `vocab:${v.id}`);
    const srs = toSrs(vocab.map((key, i) => entry(key, i, i, { correct: 1 })));
    expect(buildWeakDrillSession(srs, 'A1').map((ex) => ex.srsKey)).toEqual([...vocab].reverse());
  });
});

describe('Abgebrochene Session', () => {
  const start = (): UserState => createDefaultState();
  const moduleId = VOCAB_BANK.find((v) => v.level === 'A1')!.moduleId;

  it('fragt angesehene Wörter beim nächsten Mal gleich ab, statt sie neu vorzustellen', () => {
    const lesson = buildGuidedLessonSession(moduleId, {}, 5, today);
    const seen = lesson.filter(isTeachCard).slice(0, 4);
    const state = seen.reduce((s, ex) => markItemIntroduced(s, ex.srsKey), start());

    for (const next of [
      buildGuidedLessonSession(moduleId, state.srs, 5, today),
      buildDailyMixSession(state.srs, 10, { moduleId }),
    ]) {
      const keys = seen.map((ex) => ex.srsKey);
      expect(next.filter(isTeachCard).some((ex) => keys.includes(ex.srsKey))).toBe(false);
      const quizzed = next.filter((ex) => !isTeachCard(ex)).map((ex) => ex.srsKey);
      expect(quizzed).toEqual(expect.arrayContaining(keys.filter((key) => key.startsWith('vocab:'))));
    }
    // Angesehen ist noch nicht beantwortet.
    expect(state.todayStats.answered).toBe(0);
    expect(getDueSrsCount(state.srs)).toBe(0);
  });

  it('zeigt auch Regel und Konjugationstabelle nicht noch einmal', () => {
    const lesson = buildGuidedLessonSession(moduleId, {}, 5, today);
    const rule = lesson.find((ex) => ex.kind === 'learn_grammar')!;
    const afterRule = markItemIntroduced(start(), rule.srsKey);
    const next = buildGuidedLessonSession(moduleId, afterRule.srs, 5, today);
    expect(next.some((ex) => ex.srsKey === rule.srsKey)).toBe(false);
    expect(next.some((ex) => ex.kind === 'grammar_drill')).toBe(true);

    const learned = toSrs(
      VOCAB_BANK.filter((v) => v.level === 'A1').map((v) => entry(`vocab:${v.id}`, 3, -5)),
    );
    const table = buildDailyMixSession(learned, 10, { levelFocus: 'A1' }).find((ex) => ex.srsKey.startsWith('verb_intro:'))!;
    const afterTable = markItemIntroduced({ ...start(), srs: learned }, table.srsKey);
    const mix = buildDailyMixSession(afterTable.srs, 10, { levelFocus: 'A1' });
    expect(mix.some((ex) => ex.srsKey === table.srsKey)).toBe(false);
    expect(mix.some((ex) => ex.srsKey === table.targetSrsKey)).toBe(true);
  });

  it('überschreibt einen beantworteten Stand nie, auch nicht beim Abgleich', () => {
    const key = `vocab:${VOCAB_BANK[0].id}`;
    const answered = recordAnswerResult(start(), key, true);
    expect(markItemIntroduced(answered, key)).toBe(answered);
    const remote = markItemIntroduced(start(), key);
    remote.srs[key].lastSeenAt = '2099-01-01T00:00:00.000Z';
    expect(mergeUserStateWithRemote(answered, remote).srs[key].seen).toBe(1);
    expect(mergeUserStateWithRemote(remote, answered).srs[key].seen).toBe(1);
  });
});
