import { GRAMMAR_BANK } from '../data/grammarBank';
import { ITALIAN_LISTENING_BANK } from '../data/listeningBank';
import { LISTENING_FRAMES } from '../data/examListeningFrames';
import { MATCHING_ADS, READING_FRAMES } from '../data/examReadingFrames';
import { SPEAKING_FRAMES } from '../data/examSpeakingFrames';
import { WRITING_FRAMES } from '../data/examWritingFrames';
import { LONG_LISTENING_BANK, type LongListeningExercise, type SpokenLine } from '../data/longListeningBank';
import { READING_BANK } from '../data/readingBank';
import { SPEAKING_BANK, type SpeakingTask } from '../data/speakingBank';
import { VERB_BANK } from '../data/verbBank';
import { getVerbAcceptedForms, getVerbForm, getVerbPersons } from '../data/verbFactory';
import { VOCAB_BANK } from '../data/vocabBank';
import { WRITING_BANK, type WritingTask } from '../data/writingBank';
import type { CefrLevel, ReadingPassage, VerbPronoun, VerbTense } from '../types/italian';
import {
  buildListening,
  buildMatching,
  buildReading,
  buildSpeaking,
  buildWriting,
  type FramePicks,
  type Generated,
} from './examFrames';
import { nextTurn, pickFresh, type ExamHistory, type ExamLevel, type ExamSectionId } from './examHistory';
import { generateItalianListening } from './practiceGenerators';
import { shuffle } from './shuffle';
import { makeVocabQuizExercise } from './srsEngine';


export const EXAM_LEVELS: ExamLevel[] = ['A1', 'A2', 'B1'];
export const EXAM_SECTIONS: ExamSectionId[] = ['listening', 'reading', 'structure', 'writing', 'speaking'];
export const EXAM_SECTION_LABELS: Record<ExamSectionId, string> = {
  listening: 'Hören',
  reading: 'Lesen',
  structure: 'Grammatik & Wortschatz',
  writing: 'Schreiben',
  speaking: 'Sprechen',
};

/** Richtzeiten in Minuten; sie werden angezeigt, aber nicht erzwungen. */
export const EXAM_MINUTES: Record<ExamLevel, Record<ExamSectionId, number>> = {
  A1: { listening: 12, reading: 15, structure: 10, writing: 10, speaking: 5 },
  A2: { listening: 15, reading: 25, structure: 12, writing: 20, speaking: 8 },
  B1: { listening: 20, reading: 35, structure: 15, writing: 35, speaking: 10 },
};

interface Plan {
  long: number;
  short: number;
  texts: number;
  grammar: number;
  verbs: number;
  vocab: number;
  tenses: VerbTense[];
}

const PLANS: Record<ExamLevel, Plan> = {
  A1: { long: 2, short: 3, texts: 1, grammar: 6, verbs: 4, vocab: 5, tenses: ['presente'] },
  A2: { long: 2, short: 4, texts: 2, grammar: 7, verbs: 5, vocab: 6, tenses: ['presente', 'passatoProssimo', 'imperfetto', 'futuro', 'imperativo'] },
  B1: {
    long: 2,
    short: 4,
    texts: 2,
    grammar: 8,
    verbs: 6,
    vocab: 6,
    tenses: ['passatoProssimo', 'imperfetto', 'futuro', 'condizionale', 'trapassatoProssimo', 'congiuntivoPresente'],
  },
};

const MATCHING_COUNT: Record<ExamLevel, number> = { A1: 6, A2: 7, B1: 8 };

const TENSE_NAMES: Partial<Record<VerbTense, string>> = {
  presente: 'Presente',
  passatoProssimo: 'Passato prossimo',
  imperfetto: 'Imperfetto',
  futuro: 'Futuro',
  condizionale: 'Condizionale',
  trapassatoProssimo: 'Trapassato prossimo',
  congiuntivoPresente: 'Congiuntivo presente',
  imperativo: 'Imperativo',
};

export interface ExamQuestion {
  key: string;
  promptDe: string;
  promptIt?: string;
  choices: string[];
  answer: string;
  explanationDe: string;
}

export interface ExamListeningText {
  id: string;
  titleDe: string;
  situationDe: string;
  lines: SpokenLine[];
  questions: ExamQuestion[];
}

export interface ExamReadingText {
  id: string;
  title: string;
  genreDe: string;
  textIt: string;
  task?: ReadingPassage['task'];
  questions: ExamQuestion[];
}

export interface Exam {
  id: string;
  level: ExamLevel;
  sections: ExamSectionId[];
  listening: ExamListeningText[];
  reading: ExamReadingText[];
  structure: ExamQuestion[];
  writing: WritingTask[];
  speaking: SpeakingTask[];
}

type Random = () => number;

interface Candidate<T> {
  key: string;
  fixed: boolean;
  make: (previous: FramePicks | undefined, random: Random) => Generated<T>;
}

function fixedCandidates<T extends { id: string }>(items: T[]): Candidate<T>[] {
  return items.map((item) => ({ key: item.id, fixed: true, make: () => ({ item, picks: {} }) }));
}

function take<T>(candidates: Candidate<T>[], count: number, history: ExamHistory, random: Random): T[] {
  return pickFresh(candidates, count, history, (c) => c.key, random, (c) => c.fixed).map((c) => {
    const { item, picks } = c.make(history.picks[c.key], random);
    history.used[c.key] = history.turn;
    if (!c.fixed) history.picks[c.key] = picks;
    return item;
  });
}

function listeningCandidates(level: CefrLevel): Candidate<LongListeningExercise>[] {
  return [
    ...fixedCandidates(LONG_LISTENING_BANK.filter((l) => l.level === level)),
    ...LISTENING_FRAMES.filter((f) => f.level === level).map((f) => ({
      key: `frame-listen:${f.id}`,
      fixed: false,
      make: (previous: FramePicks | undefined, random: Random) => buildListening(f, previous, random),
    })),
  ];
}

function readingCandidates(level: CefrLevel): Candidate<ReadingPassage>[] {
  return [
    ...fixedCandidates(READING_BANK.filter((r) => r.level === level && r.examLength && r.task !== 'matching')),
    ...READING_FRAMES.filter((f) => f.level === level).map((f) => ({
      key: `frame-read:${f.id}`,
      fixed: false,
      make: (previous: FramePicks | undefined, random: Random) => buildReading(f, previous, random),
    })),
  ];
}

function writingCandidates(level: CefrLevel): Candidate<WritingTask>[] {
  return [
    ...fixedCandidates(WRITING_BANK.filter((w) => w.level === level && w.examLength)),
    ...WRITING_FRAMES.filter((f) => f.level === level).map((f) => ({
      key: `frame-write:${f.id}`,
      fixed: false,
      make: (previous: FramePicks | undefined, random: Random) => buildWriting(f, previous, random),
    })),
  ];
}

function speakingCandidates(level: CefrLevel, kinds: SpeakingTask['kind'][]): Candidate<SpeakingTask>[] {
  return [
    ...fixedCandidates(SPEAKING_BANK.filter((s) => s.level === level && kinds.includes(s.kind))),
    ...SPEAKING_FRAMES.filter((f) => f.level === level && kinds.includes(f.kind)).map((f) => ({
      key: `frame-speak:${f.id}`,
      // Vorträge ohne Bausteine bleiben beim zweiten Mal gleich.
      fixed: Object.keys(f.slots).length === 0,
      make: (previous: FramePicks | undefined, random: Random) => buildSpeaking(f, previous, random),
    })),
  ];
}

function matchingText(level: ExamLevel, history: ExamHistory, random: Random): ReadingPassage {
  const ads = pickFresh(MATCHING_ADS[level], MATCHING_COUNT[level], history, (ad) => ad.id, random);
  for (const ad of ads) history.used[ad.id] = history.turn;
  return buildMatching(level, ads, random);
}

function toListening(text: LongListeningExercise, random: Random): ExamListeningText {
  return {
    ...text,
    questions: text.questions.map((q, i) => ({
      key: `listen:${text.id}:${i + 1}`,
      promptDe: q.questionDe,
      // Bei „Kommt vor / Kommt nicht vor“ bleibt die gewohnte Reihenfolge.
      choices: q.choices.length === 2 ? q.choices : shuffle(q.choices, random),
      answer: q.answer,
      explanationDe: q.explanationDe,
    })),
  };
}

function shortListening(level: ExamLevel, count: number, history: ExamHistory, random: Random): ExamListeningText[] {
  const fixed = pickFresh(
    ITALIAN_LISTENING_BANK.filter((l) => l.level === level),
    Math.floor(count / 2),
    history,
    (l) => l.id,
    random,
    () => true,
  );
  for (const l of fixed) history.used[l.id] = history.turn;
  const items = [...fixed];
  // Zwei Ansagen gleicher Bauart in einer Prüfung wären eintönig.
  for (let i = 0; items.length < count && i < 60; i += 1) {
    const next = generateItalianListening(level, Math.floor(random() * 2 ** 31));
    const kind = next.situationDe;
    if (!items.some((l) => l.situationDe === kind) || i > 40) items.push(next);
  }
  return shuffle(items, random).map((l) => ({
    id: l.id,
    titleDe: l.titleDe,
    situationDe: l.situationDe,
    lines: [{ voice: random() < 0.5 ? 'A' : 'B', speaker: '', it: l.spokenIt }],
    questions: [
      {
        key: `listen:${l.id}`,
        promptDe: l.questionDe,
        choices: shuffle(l.choices, random),
        answer: l.answer,
        explanationDe: l.explanationDe,
      },
    ],
  }));
}

function toReading(text: ReadingPassage, random: Random): ExamReadingText {
  return {
    id: text.id,
    title: text.title,
    genreDe: text.genreDe,
    textIt: text.textIt,
    task: text.task,
    questions: text.questions.map((q) => ({
      key: `read:${q.id}`,
      promptDe: q.questionDe,
      choices: text.task === 'matching' ? q.choices : shuffle(q.choices, random),
      answer: q.answer,
      explanationDe: q.explanationDe,
    })),
  };
}

const PERSON_LABELS: Record<VerbPronoun, string> = {
  io: 'io',
  tu: 'tu',
  lui_lei: 'lui / lei',
  noi: 'noi',
  voi: 'voi',
  loro: 'loro',
};

function verbQuestions(level: ExamLevel, history: ExamHistory, random: Random): ExamQuestion[] {
  const { verbs: count, tenses } = PLANS[level];
  const allowed = VERB_BANK.filter((v) => v.level <= level);
  const pairs = allowed.flatMap((verb) =>
    tenses
      .filter((tense) => getVerbPersons(verb, tense).length > 0)
      .map((tense) => ({ verb, tense, key: `verb:${verb.id}:${tense}` })),
  );
  const seen = new Set<string>();
  const questions: ExamQuestion[] = [];
  for (const { verb, tense, key } of pickFresh(pairs, pairs.length, history, (p) => p.key, random)) {
    if (questions.length === count) break;
    if (seen.has(verb.id)) continue;
    const persons = getVerbPersons(verb, tense);
    const person = persons[Math.floor(random() * persons.length)];
    const answer = getVerbForm(verb, tense, person);
    const accepted = new Set(getVerbAcceptedForms(verb, answer));
    const samePerson = tenses.filter((t) => t !== tense && getVerbPersons(verb, t).includes(person));
    const wrong = [
      ...shuffle(persons.filter((p) => p !== person), random).map((p) => getVerbForm(verb, tense, p)),
      ...shuffle(samePerson, random).map((t) => getVerbForm(verb, t, person)),
    ].filter((form) => !accepted.has(form));
    const choices = shuffle(Array.from(new Set(wrong)), random).slice(0, 3);
    if (choices.length < 3) continue;
    seen.add(verb.id);
    history.used[key] = history.turn;
    const label = tense === 'imperativo' && person === 'lui_lei' ? 'Lei (höflich)' : PERSON_LABELS[person];
    questions.push({
      key,
      promptDe: `Welche Form passt? ${TENSE_NAMES[tense]}, ${label}`,
      promptIt: `${verb.infinitive} (${verb.meaningDe})`,
      choices: shuffle([answer, ...choices], random),
      answer,
      explanationDe: `${label}: ${answer}. Beispiel: ${verb.exampleIt}`,
    });
  }
  return questions;
}

function grammarQuestions(level: ExamLevel, history: ExamHistory, random: Random): ExamQuestion[] {
  const drills = GRAMMAR_BANK.filter((g) => g.level === level).flatMap((g) =>
    g.drills.filter((d) => d.choices && d.choices.length > 1 && d.type !== 'builder'),
  );
  const cards = new Set<string>();
  const questions: ExamQuestion[] = [];
  for (const d of pickFresh(drills, drills.length, history, (x) => `grammar:${x.id}`, random)) {
    if (questions.length === PLANS[level].grammar) break;
    if (cards.has(d.grammarId)) continue;
    cards.add(d.grammarId);
    const key = `grammar:${d.id}`;
    history.used[key] = history.turn;
    questions.push({
      key,
      promptDe: d.promptDe,
      promptIt: d.sentenceIt,
      choices: shuffle(d.choices ?? [], random),
      answer: d.answer,
      explanationDe: d.explanationDe,
    });
  }
  return questions;
}

function vocabQuestions(level: ExamLevel, history: ExamHistory, random: Random): ExamQuestion[] {
  const items = pickFresh(
    VOCAB_BANK.filter((v) => v.level === level),
    PLANS[level].vocab,
    history,
    (v) => `vocab:${v.id}`,
    random,
  );
  return items.map((item, i) => {
    const key = `vocab:${item.id}`;
    history.used[key] = history.turn;
    // Lernstufe 0 liefert abwechselnd Deutsch → Italienisch und umgekehrt, immer mit Auswahl.
    const ex = makeVocabQuizExercise(item, 0, i);
    return {
      key,
      promptDe: ex.kind === 'vocab_de_it' ? `Wie heißt das auf Italienisch? „${ex.promptDe}“` : ex.promptDe,
      promptIt: ex.promptIt,
      choices: ex.choices ?? [],
      answer: ex.answer,
      explanationDe: ex.explanationDe,
    };
  });
}

/** Stellt eine neue Prüfung zusammen und liefert den fortgeschriebenen Verlauf mit. */
export function createExam(
  level: ExamLevel,
  sections: ExamSectionId[],
  previous: ExamHistory,
  random: Random = Math.random,
): { exam: Exam; history: ExamHistory } {
  const history = nextTurn(previous);
  const plan = PLANS[level];
  const has = (id: ExamSectionId) => sections.includes(id);
  const exam: Exam = {
    id: `${level}-${history.turn}`,
    level,
    sections: EXAM_SECTIONS.filter(has),
    listening: !has('listening')
      ? []
      : [
          ...take(listeningCandidates(level), plan.long, history, random).map((t) => toListening(t, random)),
          ...shortListening(level, plan.short, history, random),
        ],
    reading: !has('reading')
      ? []
      : [...take(readingCandidates(level), plan.texts, history, random), matchingText(level, history, random)].map(
          (t) => toReading(t, random),
        ),
    structure: !has('structure')
      ? []
      : [
          ...grammarQuestions(level, history, random),
          ...verbQuestions(level, history, random),
          ...vocabQuestions(level, history, random),
        ],
    writing: !has('writing') ? [] : take(writingCandidates(level), 1, history, random),
    speaking: !has('speaking')
      ? []
      : [
          ...take(speakingCandidates(level, ['monologue', 'picture']), 1, history, random),
          ...take(speakingCandidates(level, ['roleplay']), 1, history, random),
        ],
  };
  return { exam, history };
}

/** Eine einzelne neue Aufgabe für die Übungsbereiche, immer mit wechselndem Inhalt. */
function createSingle<T>(
  candidates: Candidate<T>[],
  previous: ExamHistory,
  random: Random,
): { item: T; history: ExamHistory } {
  const history = nextTurn(previous);
  const [item] = take(candidates.filter((c) => c.key.startsWith('frame-')), 1, history, random);
  return { item, history };
}

export function createListeningTask(level: ExamLevel, history: ExamHistory, random: Random = Math.random) {
  return createSingle(listeningCandidates(level), history, random);
}

export function createWritingTask(level: ExamLevel, history: ExamHistory, random: Random = Math.random) {
  return createSingle(writingCandidates(level), history, random);
}

export function createSpeakingTask(level: ExamLevel, history: ExamHistory, random: Random = Math.random) {
  return createSingle(speakingCandidates(level, ['monologue', 'roleplay']), history, random);
}

/** Jeder vierte neue Lesetext ist eine Zuordnung. */
export function createReadingTask(level: ExamLevel, previous: ExamHistory, random: Random = Math.random) {
  if (random() >= 0.25) return createSingle(readingCandidates(level), previous, random);
  const history = nextTurn(previous);
  return { item: matchingText(level, history, random), history };
}

export function getSectionQuestions(exam: Exam, section: ExamSectionId): ExamQuestion[] {
  if (section === 'listening') return exam.listening.flatMap((t) => t.questions);
  if (section === 'reading') return exam.reading.flatMap((t) => t.questions);
  return section === 'structure' ? exam.structure : [];
}

export function percentOf(part: number, whole: number): number {
  return whole === 0 ? 0 : Math.round((part / whole) * 100);
}

/** Schreiben zählt nach abgehakten Punkten; ein zu kurzer Text mindert das Ergebnis anteilig. */
export function writingPercent(words: number, minWords: number, checked: number): number {
  return Math.round((checked / 3) * Math.min(1, words / minWords) * 100);
}

export function averagePercent(percents: Partial<Record<ExamSectionId, number>>): number {
  const values = Object.values(percents);
  return values.length === 0 ? 0 : Math.round(values.reduce((sum, v) => sum + v, 0) / values.length);
}

export const EXAM_PASS_PERCENT = 66;
