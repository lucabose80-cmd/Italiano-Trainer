import { GRAMMAR_BANK } from '../data/grammarBank';
import { VOCAB_BANK } from '../data/vocabBank';
import { SessionExercise, SrsEntry, UserState } from '../types/italian';
import type { LearningPause } from './learningPause';
import { getOwnSentenceTitle } from './ownSentence/task';
import {
  getTodayIso,
  isItemKnown,
  KNOWN_BOX,
  makeGrammarDrillExercise,
  makeVocabQuizExercise,
  recordAnswerResult,
} from './srsEngine';
import { getVerbTasks, makeVerbReviewExercises } from './verbPractice';

const ROUND_SIZE = 12;

type Kind = 'vocab' | 'grammar' | 'verb';

export interface CatchUpItem {
  key: string;
  kind: Kind;
  /** Name in der Liste dessen, was nicht mehr sitzt. */
  label: string;
  build: (entry: SrsEntry) => SessionExercise;
}

const ITEMS: CatchUpItem[] = [
  ...VOCAB_BANK.map((v): CatchUpItem => ({
    key: `vocab:${v.id}`,
    kind: 'vocab',
    label: v.it,
    build: (entry) => makeVocabQuizExercise(v, entry.box, 0),
  })),
  ...GRAMMAR_BANK.flatMap((g) =>
    g.drills.map((d): CatchUpItem => ({
      key: `grammar:${d.id}`,
      kind: 'grammar',
      label: g.title,
      build: (entry) => makeGrammarDrillExercise(g, d, entry.box, 'catchup-g'),
    })),
  ),
  ...getVerbTasks('ALL').map((t): CatchUpItem => ({
    key: t.key,
    kind: 'verb',
    label: t.verb.infinitive,
    build: (entry) => makeVerbReviewExercises(t, entry)[0],
  })),
];
const LABELS = new Map(ITEMS.map((item) => [item.key, item.label]));

export function getCatchUpLabel(srsKey: string): string {
  return LABELS.get(srsKey) ?? getOwnSentenceTitle(srsKey) ?? srsKey;
}

/** Gekonntes, das seit der Rückkehr noch nicht dran war; das am längsten nicht Geübte zuerst. */
export function getCatchUpPending(
  srs: Record<string, SrsEntry>,
  pause: LearningPause | null,
): CatchUpItem[] {
  if (!pause) return [];
  return ITEMS.filter(
    ({ key }) => isItemKnown(srs[key]) && getTodayIso(new Date(srs[key].lastSeenAt)) < pause.returnDay,
  ).sort((a, b) => srs[a.key].lastSeenAt.localeCompare(srs[b.key].lastSeenAt));
}

export function describeCatchUpPending(pending: CatchUpItem[]): string {
  const part = (kind: Kind, one: string, many: string) => {
    const count = pending.filter((item) => item.kind === kind).length;
    return count > 0 ? [`${count} ${count === 1 ? one : many}`] : [];
  };
  const parts = [
    ...part('vocab', 'Vokabel', 'Vokabeln'),
    ...part('grammar', 'Grammatik-Aufgabe', 'Grammatik-Aufgaben'),
    ...part('verb', 'Verbform', 'Verbformen'),
  ];
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} und ${parts[parts.length - 1]}` : parts.join('');
}

/** Eine Frage je Eintrag, so schwer wie vor der Pause. */
export function buildCatchUpRound(
  srs: Record<string, SrsEntry>,
  pause: LearningPause | null,
): SessionExercise[] {
  return getCatchUpPending(srs, pause)
    .slice(0, ROUND_SIZE)
    .map((item) => item.build(srs[item.key]));
}

/** Was nach der Pause nicht mehr sitzt, gilt nicht länger als gekonnt und ist gleich wieder fällig. */
export function recordCatchUpAnswer(state: UserState, srsKey: string, isCorrect: boolean): UserState {
  const next = recordAnswerResult(state, srsKey, isCorrect);
  const entry = next.srs[srsKey];
  if (isCorrect || !entry) return next;
  const box = Math.min(entry.box, KNOWN_BOX - 1);
  // Ohne neuen Tagesbeginn brächte Üben am selben Tag die alte Stufe zurück.
  const dayStart = { day: getTodayIso(), stage: box, isNew: false };
  return { ...next, srs: { ...next.srs, [srsKey]: { ...entry, box, dayStart } } };
}
