import { DIALOGUE_BANK } from '../data/dialogueBank';
import { READING_FRAMES } from '../data/examReadingFrames';
import { GRAMMAR_BANK } from '../data/grammarBank';
import { READING_BANK } from '../data/readingBank';
import { VOCAB_BANK } from '../data/vocabBank';
import type { CefrLevel, ReadingPassage, SessionExercise, SrsEntry } from '../types/italian';
import { emptyExamHistory, nextTurn, pickFresh, type ExamHistory } from './examHistory';
import { buildReading } from './examFrames';
import { generateItalianReading } from './practiceGenerators';
import { scrambleChunks, shuffle } from './shuffle';
import { makeVocabQuizExercise } from './srsEngine';

function randomSeed(): number {
  return Math.floor(Math.random() * 2 ** 31);
}

function freshLongText(level: CefrLevel, history: ExamHistory): ReadingPassage {
  const keyOf = (f: { id: string }) => `frame-read:${f.id}`;
  const [frame] = pickFresh(READING_FRAMES.filter((f) => f.level === level), 1, history, keyOf);
  const { item, picks } = buildReading(frame, history.picks[keyOf(frame)]);
  history.used[keyOf(frame)] = history.turn;
  history.picks[keyOf(frame)] = picks;
  return item;
}

export function buildLevelCheckSession(
  level: CefrLevel,
  srs: Record<string, SrsEntry>,
  previous: ExamHistory = emptyExamHistory(),
): { exercises: SessionExercise[]; history: ExamHistory } {
  const history = nextTurn(previous);
  // Was in den letzten Checks schon vorkam, kommt erst wieder, wenn alles andere dran war.
  const take = <T,>(items: T[], count: number, keyOf: (item: T) => string): T[] => {
    const taken = pickFresh(items, count, history, keyOf);
    for (const item of taken) history.used[keyOf(item)] = history.turn;
    return taken;
  };
  const vocabPool = take(VOCAB_BANK.filter((v) => v.level === level), 8, (v) => `vocab:${v.id}`);
  const vocabExercises = vocabPool.map((v, i) =>
    makeVocabQuizExercise(v, Math.max(1, srs[`vocab:${v.id}`]?.box ?? 1), i),
  );

  const allDrills = GRAMMAR_BANK.filter((g) => g.level === level).flatMap((g) =>
    g.drills.map((d) => ({ g, d })),
  );
  const drillExercises: SessionExercise[] = take(allDrills, 6, ({ d }) => `grammar:${d.id}`)
    .map(({ g, d }) => ({
      id: `chk-g-${d.id}`,
      srsKey: `grammar:${d.id}`,
      moduleId: g.moduleId,
      level: g.level,
      kind: 'grammar_drill',
      register: 'neutral',
      promptDe: d.promptDe,
      promptIt: d.sentenceIt,
      speakText: d.sentenceIt ? d.sentenceIt.replace('___', d.answer) : d.answer,
      answer: d.answer,
      acceptedAnswers: d.acceptedAnswers ?? [d.answer],
      choices: d.choices ? shuffle(d.choices) : undefined,
      chunks: d.chunks ? scrambleChunks(d.chunks) : undefined,
      explanationDe: d.explanationDe,
    }));

  const dlgExercises: SessionExercise[] = take(DIALOGUE_BANK.filter((d) => d.level === level), 3, (d) => `dlg:${d.id}`)
    .map((d) => ({
      id: `chk-d-${d.id}`,
      srsKey: `dlg:${d.id}`,
      moduleId: d.moduleId,
      level: d.level,
      kind: 'dialogue_reply',
      register: d.register,
      promptDe: `${d.title}: Wie antwortest du passend?`,
      promptIt: d.speakerLineIt,
      speakText: d.speakerLineIt,
      answer: d.bestReplyIt,
      acceptedAnswers: d.acceptedReplies,
      choices: shuffle([d.bestReplyIt, ...d.distractors]),
      explanationDe: d.tipDe,
    }));

  const allReadQs = READING_BANK.filter((r) => r.level === level && !r.examLength).flatMap((r) =>
    r.questions.map((q) => ({ r, q })),
  );
  // Der feste Vorrat an Textfragen ist klein, deshalb kommen in A1 bis B1 zwei neu erzeugte Texte dazu.
  const freshTexts = level === 'B2' ? [] : [generateItalianReading(level, randomSeed()), freshLongText(level, history)];
  const readQuestions = [
    ...take(allReadQs, 3 - freshTexts.length, ({ q }) => `read:${q.id}`),
    ...freshTexts.map((r) => ({ r, q: shuffle(r.questions)[0] })),
  ];
  const readExercises: SessionExercise[] = readQuestions
    .map(({ r, q }) => ({
      id: `chk-r-${q.id}`,
      srsKey: `read:${q.id}`,
      moduleId: r.moduleId,
      level: r.level,
      kind: 'reading_comprehension',
      register: 'neutral',
      promptDe: `Text „${r.title}“: ${q.questionDe}`,
      promptIt: r.textIt,
      speakText: r.textIt,
      answer: q.answer,
      acceptedAnswers: [q.answer],
      choices: shuffle(q.choices),
      explanationDe: q.explanationDe,
    }));

  const exercises = shuffle([...vocabExercises, ...drillExercises, ...dlgExercises, ...readExercises]).slice(0, 20);
  return { exercises, history };
}
