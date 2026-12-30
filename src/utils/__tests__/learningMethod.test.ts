import { describe, expect, it, vi, afterEach } from 'vitest';
import { createDefaultState } from '../storage';
import { recordCatchUpAnswer } from '../catchUp';
import { mergeReadTimes } from '../readSpeed';
import { pickShadowingSentences } from '../shadowing';
import { compareSpoken, usesPhrase } from '../speechRecognition';
import { recordAnswerResult } from '../srsEngine';
import { VOCAB_BANK } from '../../data/vocabBank';

const KEY = `vocab:${VOCAB_BANK[0].id}`;
const at = (day: string) => vi.setSystemTime(new Date(`${day}T12:00:00`));

afterEach(() => vi.useRealTimers());

describe('Höchstens eine Stufe pro Tag', () => {
  it('bleibt nach mehreren richtigen Antworten am selben Tag bei einer Stufe', () => {
    vi.useFakeTimers();
    at('2026-03-02');
    let state = recordAnswerResult(createDefaultState(), KEY, true);
    const first = state.srs[KEY];
    state = recordAnswerResult(recordAnswerResult(state, KEY, true), KEY, true);
    expect(state.srs[KEY].box).toBe(first.box);
    expect(state.srs[KEY].dueAt).toBe(first.dueAt);
    at('2026-03-04');
    state = recordAnswerResult(state, KEY, true);
    expect(state.srs[KEY].box).toBe(first.box + 1);
  });

  it('holt einen Fehler am selben Tag auf, aber steigt nicht darüber hinaus', () => {
    vi.useFakeTimers();
    at('2026-03-02');
    let state = recordAnswerResult(createDefaultState(), KEY, true);
    at('2026-03-04');
    state = recordAnswerResult(state, KEY, false);
    expect(state.srs[KEY].box).toBe(0);
    for (let i = 0; i < 4; i += 1) state = recordAnswerResult(state, KEY, true);
    expect(state.srs[KEY].box).toBe(2);
  });

  it('bringt nach dem Aufholen die alte Stufe nicht am selben Tag zurück', () => {
    vi.useFakeTimers();
    at('2026-03-02');
    const base = recordAnswerResult(createDefaultState(), KEY, true);
    const learned = { ...base, srs: { ...base.srs, [KEY]: { ...base.srs[KEY], box: 5, dueAt: '2026-03-03' } } };
    at('2026-05-02');
    let state = recordCatchUpAnswer(learned, KEY, false);
    const box = state.srs[KEY].box;
    for (let i = 0; i < 4; i += 1) state = recordAnswerResult(state, KEY, true);
    expect(state.srs[KEY].box).toBe(box + 1);
  });

  it('zählt eine Wiederholung nach einem Fehler nur als Übung', () => {
    const state = recordAnswerResult(createDefaultState(), KEY, false);
    const after = recordAnswerResult(state, null, true);
    expect(after.srs).toBe(state.srs);
    expect(after.history).not.toEqual(state.history);
  });
});

describe('Lesen auf Zeit', () => {
  it('behält beim Abgleich die neuesten Zeiten beider Geräte ohne Doppelte', () => {
    const times = [1, 2, 3, 4].map((d) => ({ at: `2026-03-0${d}T10:00:00.000Z`, sec: d }));
    const later = [4, 5, 6].map((d) => ({ at: `2026-03-0${d}T10:00:00.000Z`, sec: d }));
    expect(mergeReadTimes(later, times).readTimes?.map((t) => t.sec)).toEqual([2, 3, 4, 5, 6]);
    expect(mergeReadTimes(undefined, undefined)).toEqual({});
  });
});

describe('Nachsprechen', () => {
  it('nimmt nur Sätze zu gelernten Wörtern', () => {
    expect(pickShadowingSentences({}, 'ALL', 6)).toEqual([]);
    let state = createDefaultState();
    const words = VOCAB_BANK.filter((v) => v.level === 'A1').slice(0, 30);
    for (const v of words) state = recordAnswerResult(state, `vocab:${v.id}`, true);
    const picked = pickShadowingSentences(state.srs, 'A1', 6);
    expect(picked).toHaveLength(6);
    for (const s of picked) expect(words.map((v) => v.exampleIt)).toContain(s.it);
  });

  it('vergleicht das Gesagte Wort für Wort', () => {
    const missing = (target: string, spoken: string) =>
      compareSpoken(target, spoken).filter((w) => !w.heard).map((w) => w.word);
    expect(missing('Vorrei un caffè, per favore.', 'vorrei un caffe per favore')).toEqual([]);
    expect(missing('L’amico è già qui.', "l'amico e gia qui")).toEqual([]);
    expect(missing('Vorrei un caffè, per favore.', 'vorrei un tè per favore')).toEqual(['caffè']);
    expect(missing('Vado al mare con Anna.', 'allora vado mare con con Anna')).toEqual(['al']);
    expect(missing('Ciao', '')).toEqual(['Ciao']);
  });

  it('erkennt benutzte Bausteine', () => {
    expect(usesPhrase('mi chiamo Luca e ho trenta anni', 'Mi chiamo … e ho … anni.')).toBe(true);
    expect(usesPhrase('mi chiamo Luca', 'Mi chiamo … e ho … anni.')).toBe(false);
    expect(usesPhrase('ci sono due gatti', 'C’è … / Ci sono …')).toBe(true);
    expect(usesPhrase("l'estate scorsa sono andata a Roma", 'L’estate scorsa sono andato/a …')).toBe(true);
    expect(usesPhrase('vado a casa', 'L’estate scorsa sono andato/a …')).toBe(false);
  });
});
