import { describe, expect, it } from 'vitest';
import { DIALOGUE_BANK } from '../../data/dialogueBank';
import { GRAMMAR_BANK } from '../../data/grammarBank';
import { VERB_BANK } from '../../data/verbBank';
import { VOCAB_BANK } from '../../data/vocabBank';
import { CefrLevel, SessionExercise, SrsEntry } from '../../types/italian';
import { evaluateItalianAnswer } from '../italianEvaluator';
import { LONG_TEXT_UNLOCK, pickPracticeExercises, PRACTICE_UNLOCK } from '../practiceMix';
import { addDaysIso, buildDailyMixSession, buildGuidedLessonSession, updateSrsEntry } from '../srsEngine';

const today = '2026-12-28';
const entry = (key: string, box: number, dueAt: string): Record<string, SrsEntry> => ({
  [key]: { itemId: key, box, dueAt, seen: 2, correct: 2, lastSeenAt: '2026-12-20T10:00:00Z' },
});
const words = (count: number, level: CefrLevel = 'A1', dueAt = '2027-02-01') =>
  Object.assign(
    {},
    ...VOCAB_BANK.filter((v) => v.level === level)
      .slice(0, count)
      .map((v) => entry(`vocab:${v.id}`, 3, dueAt)),
  ) as Record<string, SrsEntry>;
/** Alle Wörter, Präsensformen und Regeln der Stufe sind vorgestellt, die ersten davon sitzen. */
const introduced = (count: number, level: CefrLevel = 'A1') => ({
  ...Object.fromEntries(
    Object.entries(words(5000, level)).map(([key, e]) => [key, { ...e, box: 0, seen: 0, correct: 0 }]),
  ),
  ...Object.assign({}, ...VERB_BANK.map((v) => entry(`verb:${v.id}:presente`, 3, '2027-02-01'))),
  ...Object.assign(
    {},
    ...GRAMMAR_BANK.filter((g) => g.level <= level).map((g) => entry(`grammar_intro:${g.id}`, 0, '2027-02-01')),
  ),
  ...words(count, level),
});
const PRACTICE = ['dialogue_reply', 'listening', 'reading_comprehension', 'writing', 'speaking'];
const practiceOf = (session: SessionExercise[]) => session.filter((ex) => PRACTICE.includes(ex.kind));

/** Spielt mehrere Tage durch und merkt sich, welche Aufgabenarten vorkamen. */
function playDays(known: number, days: number, level: CefrLevel = 'A1', skipProduction = false) {
  let srs: Record<string, SrsEntry> = introduced(known, level);
  const kinds: string[] = [];
  for (let i = 0; i < days; i += 1) {
    const day = addDaysIso(today, i);
    for (const { exercise } of pickPracticeExercises(srs, level, 2, day)) {
      kinds.push(exercise.kind);
      expect(exercise.level === level || (level === 'B2' && exercise.level === 'B1')).toBe(true);
      if (skipProduction && (exercise.kind === 'writing' || exercise.kind === 'speaking')) continue;
      const next = updateSrsEntry(srs[exercise.srsKey], exercise.srsKey, true, day);
      srs = { ...srs, [exercise.srsKey]: { ...next, lastSeenAt: `${day}T10:00:00Z` } };
    }
  }
  return kinds;
}

describe('Praxis-Aufgaben im Tages-Mix', () => {
  it('kommen erst mit passendem Wortschatz dazu', () => {
    expect(practiceOf(buildDailyMixSession({}, 10, { levelFocus: 'A1' }, today))).toEqual([]);
    expect(new Set(playDays(PRACTICE_UNLOCK.dialogue, 12))).toEqual(new Set(['dialogue_reply']));
    expect(new Set(playDays(PRACTICE_UNLOCK.listening, 12))).toEqual(new Set(['dialogue_reply', 'listening']));
  });

  it('bringen in jeder Stufe alle Aufgabenarten, auch wenn Schreiben und Sprechen übersprungen werden', () => {
    for (const level of ['A1', 'A2', 'B1', 'B2'] as CefrLevel[]) {
      for (const skip of [false, true]) {
        const kinds = playDays(PRACTICE_UNLOCK.speaking, 12, level, skip);
        expect([...new Set(kinds)].sort(), level).toEqual([...PRACTICE].sort());
        expect(kinds.filter((k) => k === 'writing' || k === 'speaking')).toHaveLength(4);
      }
    }
  });

  it('stellen Fälliges vor Neues und lassen die Runde nicht ausufern', () => {
    const dlg = `dlg:${DIALOGUE_BANK.find((d) => d.level === 'A1')!.id}`;
    const srs = { ...introduced(15), ...entry(dlg, 1, today) };
    const mix = buildDailyMixSession(srs, 10, { levelFocus: 'A1' }, today);
    expect(mix[0].srsKey).toBe(dlg);
    expect(mix.filter((ex) => !ex.kind.startsWith('learn_'))).toHaveLength(10);
  });

  it('hängen bei vielen fälligen Karten nur eine Aufgabe hinten an', () => {
    const mix = buildDailyMixSession({ ...introduced(30), ...words(30, 'A1', today) }, 10, { levelFocus: 'A1' }, today);
    expect(mix.slice(0, 10).every((ex) => ex.srsKey.startsWith('vocab:'))).toBe(true);
    expect(practiceOf(mix)).toHaveLength(1);
  });

  it('gehören zur Lektion des Tages, aber nicht zu Modul, Sprint und selbst gewählter Lektion', () => {
    const srs = introduced(40);
    const moduleId = 'a1-begrussung';
    expect(practiceOf(buildGuidedLessonSession(moduleId, srs, 5, today, 'A1'))).toHaveLength(1);
    expect(practiceOf(buildGuidedLessonSession(moduleId, srs, 5, today))).toEqual([]);
    expect(practiceOf(buildDailyMixSession(srs, 10, { moduleId }, today))).toEqual([]);
    expect(practiceOf(buildDailyMixSession(srs, 5, { levelFocus: 'A1' }, today))).toEqual([]);
  });

  it('führen Dialoge von der Auswahl über das Puzzle zum eigenen Satz und bleiben lösbar', () => {
    const base = introduced(PRACTICE_UNLOCK.dialogue);
    for (const d of DIALOGUE_BANK) {
      expect(evaluateItalianAnswer(d.chunks.join(' '), d.acceptedReplies).correct, d.id).toBe(true);
    }
    const d = DIALOGUE_BANK.find((x) => x.level === 'A1')!;
    const at = (box: number) =>
      pickPracticeExercises({ ...base, ...entry(`dlg:${d.id}`, box, today) }, 'A1', 2, today)[0].exercise;
    expect(at(1).choices).toContain(d.bestReplyIt);
    expect(at(2).choices).toBeUndefined();
    expect([...at(2).chunks!].sort()).toEqual([...d.chunks].sort());
    expect(at(3).choices ?? at(3).chunks).toBeUndefined();
  });

  it('nehmen lange Texte erst mit großem Wortschatz dazu', () => {
    const listeningIds = (known: number) => {
      const all = pickAllListening(introduced(known));
      return all.some((ex) => ex.spokenLines);
    };
    expect(listeningIds(LONG_TEXT_UNLOCK - 1)).toBe(false);
    expect(listeningIds(LONG_TEXT_UNLOCK)).toBe(true);
  });
});

function pickAllListening(start: Record<string, SrsEntry>): SessionExercise[] {
  let srs = start;
  const found: SessionExercise[] = [];
  for (let i = 0; i < 80; i += 1) {
    for (const { exercise } of pickPracticeExercises(srs, 'A1', 3, addDaysIso(today, 1))) {
      if (exercise.kind === 'listening') {
        expect(exercise.choices).toContain(exercise.answer);
        found.push(exercise);
      }
      srs = { ...srs, ...entry(exercise.srsKey, 5, '2028-01-01') };
      srs[exercise.srsKey].lastSeenAt = `2027-01-01T10:${String(i % 60).padStart(2, '0')}:00Z`;
    }
  }
  return found;
}
