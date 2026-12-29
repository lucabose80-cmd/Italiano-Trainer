import { DIALOGUE_BANK } from '../data/dialogueBank';
import { ITALIAN_LISTENING_BANK } from '../data/listeningBank';
import { LONG_LISTENING_BANK } from '../data/longListeningBank';
import { READING_BANK } from '../data/readingBank';
import { SPEAKING_BANK } from '../data/speakingBank';
import { WRITING_BANK } from '../data/writingBank';
import {
  CafeMenuItem,
  CefrLevel,
  DialogueScenario,
  LevelFocus,
  SessionExercise,
  SrsEntry,
} from '../types/italian';
import { getRecommendedItalianLevel } from './comprehensibleInput';
import { generateOrderExercise } from './orderGenerator';
import { scrambleChunks, shuffle } from './shuffle';

type Srs = Record<string, SrsEntry>;
type PracticeSkill = 'dialogue' | 'order' | 'listening' | 'reading' | 'writing' | 'speaking';

export interface PracticePick {
  exercise: SessionExercise;
  /** Schon einmal geübt und heute wieder dran. */
  due: boolean;
}

/**
 * Ab so vielen sicheren Wörtern (Stufe 2) kommt eine Aufgabenart in den Tages-Mix:
 * erst kurze Reaktionen, dann Verstehen, zuletzt freies Schreiben und Sprechen.
 */
export const PRACTICE_UNLOCK: Record<PracticeSkill, number> = {
  dialogue: 10,
  order: 10,
  listening: 20,
  reading: 30,
  writing: 60,
  speaking: 60,
};
/** Ab hier kommen auch Hör- und Lesetexte in Prüfungslänge vor. */
export const LONG_TEXT_UNLOCK = 150;
/** Schreiben und Sprechen dauern länger, deshalb kommen sie nur jeden dritten Tag. */
const PRODUCTION_EVERY_DAYS = 3;

const SKILL_KEYS: Record<PracticeSkill, string> = {
  dialogue: 'dlg:',
  order: 'sim:order',
  listening: 'listen:',
  reading: 'read:',
  writing: 'write:',
  speaking: 'speak:',
};

interface Candidate {
  key: string;
  build: () => SessionExercise;
}

function dayNumber(isoDate: string): number {
  return Math.floor(Date.parse(`${isoDate}T00:00:00Z`) / 86_400_000);
}

function makeDialogueExercise(d: DialogueScenario, box: number): SessionExercise {
  return {
    id: `mix-d-${d.id}`,
    srsKey: `dlg:${d.id}`,
    moduleId: d.moduleId,
    level: d.level,
    kind: 'dialogue_reply',
    register: d.register,
    promptDe: `${d.contextDe} Wie antwortest du?`,
    promptIt: d.speakerLineIt,
    speakText: d.speakerLineIt,
    answer: d.bestReplyIt,
    acceptedAnswers: d.acceptedReplies,
    // Erst auswählen, dann zusammenbauen, dann selbst schreiben.
    choices: box < 2 ? shuffle([d.bestReplyIt, ...d.distractors]) : undefined,
    chunks: box === 2 ? scrambleChunks(d.chunks) : undefined,
    explanationDe: `${d.speakerLineDe} → ${d.bestReplyDe}`,
    tip: d.tipDe,
  };
}

function getCandidates(
  skill: PracticeSkill,
  level: CefrLevel,
  srs: Srs,
  learnedWords: number,
  menu: CafeMenuItem[],
): Candidate[] {
  const base = { moduleId: 'praxis', level, register: 'neutral' as const, acceptedAnswers: [], explanationDe: '' };
  const allowLong = learnedWords >= LONG_TEXT_UNLOCK;

  switch (skill) {
    case 'dialogue':
      return DIALOGUE_BANK.filter((d) => d.level === level).map((d) => ({
        key: `dlg:${d.id}`,
        build: () => makeDialogueExercise(d, srs[`dlg:${d.id}`]?.box ?? 0),
      }));

    case 'order':
      if (menu.length === 0) return [];
      return [
        {
          key: 'sim:order',
          build: () => {
            const order = generateOrderExercise(menu, level);
            return {
              ...base,
              id: `mix-${order.id}`,
              srsKey: 'sim:order',
              kind: 'order',
              promptDe: 'Nimm die Bestellung auf',
              speakText: order.spokenScriptIt,
              answer: '',
              order,
            };
          },
        },
      ];

    case 'listening': {
      const short: Candidate[] = ITALIAN_LISTENING_BANK.filter((i) => i.level === level).map((i) => ({
        key: `listen:${i.id}`,
        build: () => ({
          ...base,
          id: `mix-l-${i.id}`,
          srsKey: `listen:${i.id}`,
          kind: 'listening',
          promptDe: `${i.situationDe} ${i.questionDe}`,
          speakText: i.spokenIt,
          answer: i.answer,
          choices: shuffle(i.choices),
          explanationDe: i.explanationDe,
        }),
      }));
      const long: Candidate[] = LONG_LISTENING_BANK.filter((i) => allowLong && i.level === level).flatMap((i) =>
        i.questions.map((q, qi) => ({
          key: `listen:${i.id}:${qi + 1}`,
          build: () => ({
            ...base,
            id: `mix-l-${i.id}-${qi + 1}`,
            srsKey: `listen:${i.id}:${qi + 1}`,
            kind: 'listening',
            promptDe: `${i.situationDe} ${q.questionDe}`,
            spokenLines: i.lines,
            answer: q.answer,
            choices: shuffle(q.choices),
            explanationDe: q.explanationDe,
          }),
        })),
      );
      return [...short, ...long];
    }

    case 'reading':
      return READING_BANK.filter((r) => r.level === level && (allowLong || !r.examLength)).flatMap((r) =>
        r.questions.map((q) => ({
          key: `read:${q.id}`,
          build: () => ({
            ...base,
            id: `mix-r-${q.id}`,
            srsKey: `read:${q.id}`,
            moduleId: r.moduleId,
            kind: 'reading_comprehension',
            promptDe: `Text „${r.title}“: ${q.questionDe}`,
            promptIt: r.textIt,
            speakText: r.textIt,
            answer: q.answer,
            acceptedAnswers: [q.answer],
            choices: shuffle(q.choices),
            explanationDe: q.explanationDe,
          }),
        })),
      );

    case 'writing':
      return WRITING_BANK.filter((w) => w.level === level && (allowLong || !w.examLength)).map((w) => ({
        key: `write:${w.id}`,
        build: () => ({
          ...base,
          id: `mix-w-${w.id}`,
          srsKey: `write:${w.id}`,
          kind: 'writing',
          promptDe: w.titleDe,
          answer: '',
          writingTask: w,
        }),
      }));

    case 'speaking': {
      // Für B2 gibt es keine eigenen Sprechaufgaben, dort passen die aus B1 am besten.
      const speakingLevel = level === 'B2' ? 'B1' : level;
      return SPEAKING_BANK.filter((t) => t.level === speakingLevel).map((t) => ({
        key: `speak:${t.id}`,
        build: () => ({
          ...base,
          id: `mix-s-${t.id}`,
          srsKey: `speak:${t.id}`,
          level: t.level,
          kind: 'speaking',
          promptDe: t.titleDe,
          answer: '',
          speakingTask: t,
        }),
      }));
    }
  }
}

/** Reihenfolge für Fälliges: am längsten fällig zuerst, am selben Tag das am längsten nicht Geübte. */
export function compareReviewAge(a: SrsEntry, b: SrsEntry): number {
  return a.dueAt.localeCompare(b.dueAt) || a.lastSeenAt.localeCompare(b.lastSeenAt);
}

/** Zuerst Fälliges, dann Neues in der Reihenfolge der Sammlung, sonst das am längsten nicht Geübte. */
function pickCandidate(candidates: Candidate[], srs: Srs, today: string): PracticePick | null {
  const seen = (c: Candidate) => (srs[c.key]?.seen ?? 0) > 0;
  const oldestFirst = (a: Candidate, b: Candidate) =>
    srs[a.key].lastSeenAt.localeCompare(srs[b.key].lastSeenAt);
  const due = candidates
    .filter((c) => seen(c) && srs[c.key].dueAt <= today)
    .sort((a, b) => compareReviewAge(srs[a.key], srs[b.key]))[0];
  const chosen = due ?? candidates.find((c) => !seen(c)) ?? candidates.filter(seen).sort(oldestFirst)[0];
  return chosen ? { exercise: chosen.build(), due: Boolean(due) } : null;
}

/**
 * Aufgaben aus Praxis-Studio und Bestell-Simulator für den Tages-Mix. Jede Aufgabenart kommt
 * erst ab dem passenden Wortschatz dazu; dann ist die dran, die am längsten nicht vorkam.
 */
export function pickPracticeExercises(
  srs: Srs,
  focus: LevelFocus,
  menu: CafeMenuItem[],
  count: number,
  today: string,
): PracticePick[] {
  const learnedWords = Object.entries(srs).filter(
    ([key, entry]) => key.startsWith('vocab:') && entry.box >= 2,
  ).length;
  const level = getRecommendedItalianLevel(srs, focus);
  const lastSeen = (skill: PracticeSkill) =>
    Object.entries(srs).reduce(
      (latest, [key, entry]) =>
        key.startsWith(SKILL_KEYS[skill]) && entry.lastSeenAt > latest ? entry.lastSeenAt : latest,
      '',
    );
  const unlocked = (skills: PracticeSkill[]) => skills.filter((s) => learnedWords >= PRACTICE_UNLOCK[s]);
  const pickFrom = (skill: PracticeSkill) =>
    pickCandidate(getCandidates(skill, level, srs, learnedWords, menu), srs, today);

  const picks: PracticePick[] = [];
  const rotation = unlocked(['dialogue', 'order', 'listening', 'reading'])
    .map((skill) => ({ skill, last: lastSeen(skill) }))
    .sort((a, b) => a.last.localeCompare(b.last));

  // Der Wechsel nach Datum sorgt dafür, dass auch nach dem Überspringen beide Arten drankommen.
  const day = dayNumber(today);
  const production = unlocked(['writing', 'speaking']);
  const wantsProduction = count >= 2 && production.length > 0 && day % PRODUCTION_EVERY_DAYS === 0;

  for (const { skill } of rotation) {
    if (picks.length >= (wantsProduction ? count - 1 : count)) break;
    const pick = pickFrom(skill);
    if (pick) picks.push(pick);
  }
  if (wantsProduction) {
    const pick = pickFrom(production[(day / PRODUCTION_EVERY_DAYS) % production.length]);
    // Freies Schreiben und Sprechen bildet immer den Abschluss.
    if (pick) picks.push({ ...pick, due: false });
  }
  return picks;
}
