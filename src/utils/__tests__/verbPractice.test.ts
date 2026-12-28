import { describe, expect, it } from 'vitest';
import { getVerbForm, VERB_BANK } from '../../data/verbBank';
import { VOCAB_BANK } from '../../data/vocabBank';
import { SrsEntry } from '../../types/italian';
import { evaluateItalianAnswer } from '../italianEvaluator';
import {
  addDaysIso,
  buildDailyMixSession,
  buildGuidedLessonSession,
  getDueSrsCount,
  recordAnswerResult,
} from '../srsEngine';
import { createDefaultState } from '../storage';
import { getVerbTasks, makeNewVerbExercises } from '../verbPractice';

const today = '2026-12-28';
const entry = (key: string, box: number, dueAt: string): Record<string, SrsEntry> => ({
  [key]: { itemId: key, box, dueAt, seen: 2, correct: 1, lastSeenAt: '2026-12-26T10:00:00Z' },
});
const vocabKey = (it: string) => `vocab:${VOCAB_BANK.find((v) => v.it === it)!.id}`;
const learned = (...words: string[]) =>
  Object.assign({}, ...words.map((w) => entry(vocabKey(w), 1, '2027-01-01'))) as Record<string, SrsEntry>;
const verbKeys = (session: { srsKey: string }[]) => [
  ...new Set(session.map((ex) => ex.srsKey).filter((k) => k.startsWith('verb:'))),
];

describe('Konjugationen im Tages-Mix', () => {
  it('bringt nur Konjugationen von Verben, deren Grundform gelernt ist', () => {
    expect(verbKeys(buildDailyMixSession({}, 10, { levelFocus: 'A1' }, today))).toEqual([]);

    const srs = learned('essere', 'avere', 'volere', 'prendere');
    const session = buildDailyMixSession(srs, 10, { levelFocus: 'A1' }, today);
    expect(verbKeys(session)).toEqual(['verb:vb-essere:presente', 'verb:vb-avere:presente']);
    expect(session[0].kind).toBe('learn_grammar');
    expect(session[0].grammarTable?.map((r) => r.form)).toEqual(['sono', 'sei', 'è', 'siamo', 'siete', 'sono']);
    expect(session.filter((ex) => !ex.kind.startsWith('learn_'))).toHaveLength(10);
  });

  it('erkennt Verben auch in Wortpaaren', () => {
    const srs = learned('mangiare / bere / dormire');
    expect(verbKeys(buildDailyMixSession(srs, 10, { levelFocus: 'A1' }, today))).toEqual([
      'verb:vb-bere:presente',
      'verb:vb-mangiare:presente',
    ]);
  });

  it('stellt fällige Konjugationen vor alles Neue und zählt sie mit', () => {
    const key = 'verb:vb-essere:presente';
    const srs = { ...learned('essere', 'avere'), ...entry(key, 2, today) };
    expect(getDueSrsCount(srs, 'A1', today)).toBe(1);
    const mix = buildDailyMixSession(srs, 10, { levelFocus: 'A1' }, today);
    expect(mix.slice(0, 2).map((ex) => ex.srsKey)).toEqual([key, key]);
    expect(mix.slice(0, 2).every((ex) => !ex.choices && !ex.chunks)).toBe(true);
    const lesson = buildGuidedLessonSession('a1-begrussung', srs, 5, today, 'A1');
    expect(lesson.slice(0, 2).map((ex) => ex.srsKey)).toEqual([key, key]);
  });

  it('hängt auch bei vielen fälligen Karten ein neues Verb hinten an', () => {
    const due = VOCAB_BANK.filter((v) => v.level === 'A1').slice(20, 40);
    const srs = Object.assign(learned('essere'), ...due.map((v) => entry(`vocab:${v.id}`, 1, today)));
    const mix = buildDailyMixSession(srs, 10, { levelFocus: 'A1' }, today);
    expect(mix.slice(0, 10).every((ex) => srs[ex.srsKey])).toBe(true);
    expect(verbKeys(mix.slice(10))).toHaveLength(1);
    expect(verbKeys(buildDailyMixSession(srs, 5, { levelFocus: 'A1' }, today))).toEqual([]);
  });

  it('schaltet die nächste Zeitform erst frei, wenn die vorige sitzt und die Stufe passt', () => {
    const presente = 'verb:vb-essere:presente';
    const withBox = (box: number) => ({ ...learned('essere'), ...entry(presente, box, '2027-01-01') });
    const keys = (box: number, levelFocus: 'A1' | 'A2' | 'ALL') =>
      verbKeys(buildDailyMixSession(withBox(box), 10, { levelFocus }, today));
    expect(keys(1, 'A2')).toEqual([]);
    expect(keys(2, 'A1')).toEqual([]);
    expect(keys(2, 'ALL')).toEqual([]);
    expect(keys(2, 'A2')).toEqual(['verb:vb-essere:passatoProssimo']);
  });

  it('steigt pro Tag höchstens eine Stufe', () => {
    const key = 'verb:vb-essere:presente';
    let state = createDefaultState();
    for (let i = 0; i < 3; i += 1) state = recordAnswerResult(state, key, true, today);
    expect(state.srs[key]).toMatchObject({ box: 1, dueAt: addDaysIso(today, 1), seen: 3, correct: 3 });
    state = recordAnswerResult(state, key, false, today);
    expect(state.srs[key]).toMatchObject({ box: 0, dueAt: today });
    state = recordAnswerResult(state, key, true, addDaysIso(today, 1));
    expect(state.srs[key].box).toBe(1);
  });

  it('erzeugt für jedes Verb und jede Zeitform lösbare Aufgaben', () => {
    for (const task of getVerbTasks('ALL')) {
      const [card, ...questions] = makeNewVerbExercises(task);
      expect(card.grammarTable!.every((row) => row.form.trim())).toBe(true);
      for (const q of questions) {
        expect(evaluateItalianAnswer(q.answer, q.acceptedAnswers).correct, q.id).toBe(true);
        if (q.choices) {
          expect(q.choices.length, q.id).toBeGreaterThan(1);
          const right = q.choices.filter((c) => evaluateItalianAnswer(c, q.acceptedAnswers).correct);
          expect(right, q.id).toEqual([q.answer]);
        }
      }
    }
  });

  it('beugt die ergänzten Verben richtig', () => {
    const form = (inf: string, tense: Parameters<typeof getVerbForm>[1], p: Parameters<typeof getVerbForm>[2]) =>
      getVerbForm(VERB_BANK.find((v) => v.infinitive === inf)!, tense, p);
    expect(form('cominciare', 'presente', 'tu')).toBe('cominci');
    expect(form('cominciare', 'futuro', 'io')).toBe('comincerò');
    expect(form('litigare', 'presente', 'noi')).toBe('litighiamo');
    expect(form('consigliare', 'futuro', 'io')).toBe('consiglierò');
    expect(form('inviare', 'presente', 'tu')).toBe('invii');
    expect(form('inviare', 'congiuntivoPresente', 'loro')).toBe('inviino');
    expect(form('trasferirsi', 'presente', 'loro')).toBe('si trasferiscono');
    expect(form('cadere', 'futuro', 'io')).toBe('cadrò');
    expect(form('muovere', 'passatoRemoto', 'loro')).toBe('mossero');
    expect(form('perdersi', 'passatoProssimo', 'noi')).toBe('ci siamo persi');
  });
});
