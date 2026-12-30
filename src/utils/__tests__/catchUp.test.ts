import { describe, expect, it } from 'vitest';
import { GRAMMAR_BANK } from '../../data/grammarBank';
import { VOCAB_BANK } from '../../data/vocabBank';
import { SrsEntry, UserState } from '../../types/italian';
import { buildCatchUpRound, describeCatchUpPending, getCatchUpPending, recordCatchUpAnswer } from '../catchUp';
import { findLearningPause } from '../learningPause';
import { addDaysIso, getTodayIso, isItemKnown } from '../srsEngine';
import { createDefaultState } from '../storage';
import { getVerbTasks } from '../verbPractice';

const today = getTodayIso();
const lastDay = addDaysIso(today, -60);
const entry = (itemId: string, box: number, daysAgo = 60): SrsEntry => ({
  itemId, box, seen: 4, correct: 4, dueAt: addDaysIso(today, -daysAgo + 7),
  lastSeenAt: new Date(Date.now() - daysAgo * 86_400_000).toISOString(),
});
const pausedState = (entries: SrsEntry[]): UserState => ({
  ...createDefaultState(),
  lastActiveDate: lastDay,
  history: { [lastDay]: { answered: 9, correct: 9 } },
  srs: Object.fromEntries(entries.map((e) => [e.itemId, e])),
});
const pauseOf = (s: UserState) => findLearningPause(s.history, s.lastActiveDate, today);

const vocab = VOCAB_BANK.map((v) => `vocab:${v.id}`);
const drill = `grammar:${GRAMMAR_BANK[0].drills[0].id}`;
const verb = getVerbTasks('A1')[0].key;

describe('Aufholen nach einer Pause', () => {
  it('fragt Gekonntes aus allen Bereichen, das älteste zuerst', () => {
    const s = pausedState([entry(vocab[0], 3, 61), entry(drill, 4, 80), entry(verb, 5, 90), entry(vocab[1], 1, 99)]);
    const pending = getCatchUpPending(s.srs, pauseOf(s));
    expect(pending.map((p) => p.key)).toEqual([verb, drill, vocab[0]]);
    expect(describeCatchUpPending(pending)).toBe('1 Vokabel, 1 Grammatik-Aufgabe und 1 Verbform');
    const round = buildCatchUpRound(s.srs, pauseOf(s));
    expect(round.map((ex) => ex.srsKey)).toEqual([verb, drill, vocab[0]]);
    expect(round.some((ex) => ex.kind.startsWith('learn'))).toBe(false);
  });

  it('nimmt Vergessenes aus dem Gekonnten und wird fertig', () => {
    let s = pausedState([...vocab.slice(0, 15).map((k) => entry(k, 5)), entry(verb, 5)]);
    let rounds = 0;
    for (; rounds < 5; rounds += 1) {
      const round = buildCatchUpRound(s.srs, pauseOf(s));
      if (round.length === 0) break;
      for (const ex of round) s = recordCatchUpAnswer(s, ex.srsKey, ex.srsKey !== vocab[0] && ex.srsKey !== verb);
    }
    expect(rounds).toBe(2);
    expect(isItemKnown(s.srs[vocab[0]])).toBe(false);
    expect(isItemKnown(s.srs[verb])).toBe(false);
    expect(s.srs[vocab[0]].dueAt).toBe(today);
    expect(vocab.slice(1, 15).every((k) => isItemKnown(s.srs[k]))).toBe(true);
  });
});
