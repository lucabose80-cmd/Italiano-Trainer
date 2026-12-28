import { describe, expect, it } from 'vitest';
import { LISTENING_FRAMES } from '../../data/examListeningFrames';
import { MATCHING_ADS, READING_FRAMES } from '../../data/examReadingFrames';
import { SPEAKING_FRAMES } from '../../data/examSpeakingFrames';
import { WRITING_FRAMES } from '../../data/examWritingFrames';
import {
  createExam,
  createListeningTask,
  createReadingTask,
  createSpeakingTask,
  createWritingTask,
  EXAM_LEVELS,
  EXAM_SECTIONS,
  writingPercent,
  type Exam,
} from '../examEngine';
import { emptyExamHistory, type ExamHistory } from '../examHistory';
import { buildListening, buildReading, buildSpeaking, buildWriting } from '../examFrames';
import { isGeneratedKey } from '../practiceGenerators';
import { hashString } from '../shuffle';
import { buildLevelCheckSession } from '../levelCheck';
import { checkItalianWriting } from '../writingCheck';

function seeded(seed: string): () => number {
  let step = 0;
  return () => {
    step += 1;
    return hashString(`${seed}#${step}`) / 2 ** 32;
  };
}

function series(level: (typeof EXAM_LEVELS)[number], count: number): Exam[] {
  const random = seeded(`serie-${level}`);
  let history: ExamHistory = emptyExamHistory();
  return Array.from({ length: count }, () => {
    const next = createExam(level, EXAM_SECTIONS, history, random);
    history = next.history;
    return next.exam;
  });
}

const allQuestions = (e: Exam) => [
  ...e.listening.flatMap((t) => t.questions),
  ...e.reading.flatMap((t) => t.questions),
  ...e.structure,
];

const LEFTOVER = /[{}|]|undefined|\s{2,}(?!\n)|\.\.(?!\.)|[?!]\./;

describe('Prüfungstexte mit Bausteinen', () => {
  const variants = 40;

  it('füllt alle Hör- und Lesetexte vollständig und eindeutig aus', () => {
    for (const frame of [...LISTENING_FRAMES, ...READING_FRAMES]) {
      for (let i = 0; i < variants; i += 1) {
        const random = seeded(`${frame.id}-${i}`);
        const { item } = 'lines' in frame ? buildListening(frame, undefined, random) : buildReading(frame, undefined, random);
        const text = 'lines' in item ? item.lines.map((l) => l.it).join('\n') : item.textIt;
        expect(text, `${frame.id}: ${text}`).not.toMatch(/[{}|]|undefined|[?!]\.|(?<!\.)\.\.(?!\.)|\.,| ,/);
        expect(text, frame.id).not.toMatch(/ {2}|'/);
        for (const q of item.questions) {
          expect(q.questionDe + q.choices.join(), frame.id).not.toMatch(LEFTOVER);
          expect(new Set(q.choices).size, `${frame.id}: ${q.choices.join(' / ')}`).toBe(3);
          expect(q.choices).toContain(q.answer);
          const quoted = q.explanationDe.slice(1, -1).toLowerCase();
          expect(text.toLowerCase(), `${frame.id}: ${quoted}`).toContain(
            // „Wovor hat er Angst“ steht im Dialog in der Ich-Form.
            frame.id === 'b1-umzug' && quoted.startsWith('di ') ? quoted.slice(0, 5) : quoted,
          );
        }
      }
    }
  });

  it('ändert beim nächsten Mal jeden Baustein', () => {
    for (const frame of [...LISTENING_FRAMES, ...READING_FRAMES]) {
      const random = seeded(`wechsel-${frame.id}`);
      const build = (previous?: Record<string, number>) =>
        'lines' in frame ? buildListening(frame, previous, random) : buildReading(frame, previous, random);
      const first = build();
      const second = build(first.picks);
      for (const slot of Object.keys(frame.slots)) expect(second.picks[slot], `${frame.id}.${slot}`).not.toBe(first.picks[slot]);
      first.item.questions.forEach((q, i) => expect(second.item.questions[i].answer).not.toBe(q.answer));
    }
  });

  it('liefert Schreibaufgaben mit fehlerfreier Musterlösung in passender Länge', () => {
    for (const frame of WRITING_FRAMES) {
      for (let i = 0; i < variants; i += 1) {
        const { item } = buildWriting(frame, undefined, seeded(`${frame.id}-${i}`));
        const words = item.sampleIt.split(/\s+/).length;
        expect(words, `${frame.id}: ${words} Wörter`).toBeGreaterThanOrEqual(item.minWords);
        expect(words, `${frame.id}: ${words} Wörter`).toBeLessThanOrEqual(Math.round((item.maxWords ?? 0) * 1.15));
        expect(checkItalianWriting(item.sampleIt), `${frame.id}: ${item.sampleIt}`).toEqual([]);
        for (const t of [item.titleDe, item.promptDe, item.sampleIt, item.sampleDe]) expect(t, frame.id).not.toMatch(LEFTOVER);
        const low = item.sampleIt.toLowerCase();
        for (const k of item.expectedKeywords) expect(low, `${frame.id}: ${k}`).toContain(k.toLowerCase());
      }
    }
  });

  it('liefert vollständige Sprechaufgaben', () => {
    for (const frame of SPEAKING_FRAMES) {
      for (let i = 0; i < variants; i += 1) {
        const { item } = buildSpeaking(frame, undefined, seeded(`${frame.id}-${i}`));
        if (item.kind === 'roleplay') expect(item.turns, frame.id).toHaveLength(5);
        else expect((item.sampleIt?.length ?? 0) > 200 && (item.sampleDe?.length ?? 0) > 200, frame.id).toBe(true);
        for (const t of item.turns ?? []) {
          for (const part of [t.partnerIt, t.partnerDe, t.yourTaskDe, t.sampleIt]) {
            expect(part, frame.id).toBeTruthy();
            expect(part, `${frame.id}: ${part}`).not.toMatch(LEFTOVER);
          }
        }
      }
    }
  });

  it('stellt beim nächsten Vortrag andere Nachfragen', () => {
    for (const frame of SPEAKING_FRAMES.filter((f) => f.kind === 'monologue')) {
      expect(frame.followUps, frame.id).toHaveLength(6);
      const random = seeded(`nachfrage-${frame.id}`);
      const first = buildSpeaking(frame, undefined, random);
      const second = buildSpeaking(frame, first.picks, random);
      const asked = [...first.item.guideDe, ...second.item.guideDe].filter((g) => g.startsWith('Nachfrage'));
      expect(new Set(asked).size, frame.id).toBe(4);
      for (const t of [...asked, first.item.sampleIt, first.item.sampleDe]) expect(t, frame.id).not.toMatch(LEFTOVER);
    }
  });

  it.each(EXAM_LEVELS)('erzeugt für %s jeden Teil einzeln und ohne Ende', (level) => {
    for (const section of EXAM_SECTIONS) {
      const random = seeded(`endlos-${level}-${section}`);
      let history = emptyExamHistory();
      const recent: string[] = [];
      for (let i = 0; i < 200; i += 1) {
        const next = createExam(level, [section], history, random);
        history = next.history;
        const content = next.exam[section];
        expect(content.length, `${level} ${section}`).toBeGreaterThan(0);
        // Unter den letzten fünf Durchgängen ist keiner gleich.
        const text = JSON.stringify(content, (key, value) => (key === 'id' || key === 'key' ? undefined : value));
        expect(recent.slice(-5)).not.toContain(text);
        recent.push(text);
      }
    }
  });

  it('hat eindeutige Kennungen und genug Anzeigen für Zuordnungen', () => {
    for (const frames of [LISTENING_FRAMES, READING_FRAMES, WRITING_FRAMES, SPEAKING_FRAMES]) {
      expect(new Set(frames.map((f) => f.id)).size).toBe(frames.length);
    }
    for (const level of EXAM_LEVELS) {
      const ads = MATCHING_ADS[level];
      expect(ads.length).toBeGreaterThanOrEqual(16);
      expect(new Set(ads.map((a) => a.personDe)).size).toBe(ads.length);
    }
  });
});

describe('Prüfungssimulation', () => {
  it.each(EXAM_LEVELS)('stellt für %s viele gültige Prüfungen zusammen', (level) => {
    const exams = series(level, 60);
    for (const exam of exams) {
      const questions = allQuestions(exam);
      const keys = questions.map((q) => q.key);
      expect(new Set(keys).size).toBe(keys.length);
      for (const q of questions) {
        expect(q.choices, q.key).toContain(q.answer);
        expect(new Set(q.choices).size, `${q.key}: ${q.choices.join(' / ')}`).toBe(q.choices.length);
        expect(q.choices.length, q.key).toBeGreaterThanOrEqual(2);
      }
      expect(exam.structure).toHaveLength({ A1: 15, A2: 18, B1: 20 }[level]);
      expect(exam.listening).toHaveLength(level === 'A1' ? 5 : 6);
      expect(exam.reading.some((t) => t.task === 'matching')).toBe(true);
      expect(exam.writing).toHaveLength(1);
      expect(exam.speaking.map((s) => s.kind === 'roleplay')).toEqual([false, true]);
    }
  });

  it.each(EXAM_LEVELS)('wiederholt bei %s in zehn Prüfungen keinen langen Text', (level) => {
    const exams = series(level, 10);
    const texts = exams.flatMap((e) => [
      ...e.listening.filter((t) => t.lines.length > 1).map((t) => t.lines.map((l) => l.it).join()),
      ...e.reading.map((t) => t.textIt),
      ...e.writing.map((w) => w.promptDe),
    ]);
    expect(new Set(texts).size).toBe(texts.length);
    // Auch Grammatik- und Vokabelfragen kehren in fünf Prüfungen nicht wieder.
    const structure = exams.slice(0, 5).flatMap((e) => e.structure.map((q) => q.key));
    expect(new Set(structure).size).toBe(structure.length);
  });

  it('hält einmalige Texte aus dem Lernstand heraus und zählt feste Inhalte mit', () => {
    const [exam] = series('B1', 1);
    expect(exam.structure.every((q) => !isGeneratedKey(q.key))).toBe(true);
    const matching = exam.reading.find((t) => t.task === 'matching');
    expect(matching?.questions.every((q) => isGeneratedKey(q.key))).toBe(true);
  });

  it('erzeugt nur die gewählten Teile', () => {
    const { exam } = createExam('A2', ['writing'], emptyExamHistory(), seeded('teil'));
    expect(exam.sections).toEqual(['writing']);
    expect(allQuestions(exam)).toHaveLength(0);
    expect(exam.speaking).toHaveLength(0);
  });

  it('liefert für die Übungsbereiche jedes Mal eine andere Aufgabe', () => {
    for (const create of [createListeningTask, createReadingTask, createWritingTask, createSpeakingTask]) {
      const random = seeded(create.name);
      let history = emptyExamHistory();
      let last = '';
      for (let i = 0; i < 30; i += 1) {
        const next = create('A2', history, random);
        const { id: _id, ...content } = next.item;
        const text = JSON.stringify(content);
        expect(text).not.toBe(last);
        last = text;
        history = next.history;
      }
    }
  });

  it('wiederholt im Stufen-Check erst, wenn alle Aufgaben dran waren', () => {
    let history = emptyExamHistory();
    const seen: string[] = [];
    for (let i = 0; i < 6; i += 1) {
      const next = buildLevelCheckSession('A2', {}, history);
      seen.push(...next.exercises.map((e) => e.srsKey).filter((k) => !k.startsWith('dlg:')));
      history = next.history;
    }
    expect(new Set(seen).size).toBe(seen.length);
  });

  it('bewertet kurze Texte anteilig', () => {
    expect(writingPercent(50, 100, 3)).toBe(50);
    expect(writingPercent(130, 100, 2)).toBe(67);
  });
});
