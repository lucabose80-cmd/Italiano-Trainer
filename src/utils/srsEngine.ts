import { DIALOGUE_BANK } from '../data/dialogueBank';
import { GRAMMAR_BANK } from '../data/grammarBank';
import { MODULES } from '../data/modules';
import { READING_BANK } from '../data/readingBank';
import { VOCAB_BANK } from '../data/vocabBank';
import {
  CefrLevel,
  GrammarCard,
  LevelFocus,
  ModuleMeta,
  SessionExercise,
  SrsEntry,
  UserState,
  VocabItem,
} from '../types/italian';
import { getMasteredInterval } from './masteredInterval';
import { getNewOwnSentenceCards, getOwnSentenceKey, makeOwnSentenceExercise } from './ownSentence/task';
import { isGeneratedKey } from './practiceGenerators';
import { normalizeItalian } from './italianEvaluator';
import { buildModulePractice, compareReviewAge, pickPracticeExercises } from './practiceMix';
import { getShiftedDate, loadDailyResetHour } from './resetHour';
import { scrambleChunks, shuffle } from './shuffle';
import {
  getNewVerbTasks,
  getVerbTasks,
  makeNewVerbExercises,
  makePresenteCard,
  makeVerbReviewExercises,
  NEW_VERB_SLOTS,
  REVIEW_VERB_SLOTS,
  VerbTask,
} from './verbPractice';
import { findMissing, getDrillRequirement, getRequirement, getUnitCard, Knowledge, Need } from './wordKnowledge';

function formatLocalIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayIso(
  date: Date = new Date(),
  resetHour: number = loadDailyResetHour(),
): string {
  return formatLocalIso(getShiftedDate(date, resetHour));
}

export function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + days);
  return formatLocalIso(dt);
}

export function matchesLevelFocus(level: CefrLevel, focus: LevelFocus): boolean {
  if (focus === 'ALL') return true;
  return level === focus;
}

const BOX_INTERVAL_DAYS = [0, 1, 3, 7, 14, 30];
/** Auf Stufe 5 wächst der Abstand mit jeder richtigen Wiederholung; ein Fehler beginnt wieder vorn. */
const MASTERED_INTERVAL_DAYS = [30, 60, 120];

/** Lernstufe 0 bis 5 für alles, was gezielt wiederholt wird: Vokabeln, Grammatik, eigene Sätze und Konjugationen. */
export function getItemStage(srs: Record<string, SrsEntry>, srsKey: string): number | null {
  if (!/^(vocab|grammar|verb|own):/.test(srsKey) || isGeneratedKey(srsKey)) return null;
  return srs[srsKey]?.box ?? 0;
}

function getCorrectIntervalDays(prev: SrsEntry | undefined, nextBox: number, today: string): number {
  if (nextBox < 5 || !prev || prev.box < 5) return BOX_INTERVAL_DAYS[nextBox] ?? 1;
  const practicedOn = getTodayIso(new Date(prev.lastSeenAt));
  const previousDays = (Date.parse(prev.dueAt) - Date.parse(practicedOn)) / 86_400_000;
  return getMasteredInterval(MASTERED_INTERVAL_DAYS, previousDays, prev.dueAt <= today);
}

/** Ab dieser Stufe (dreimal richtig, ohne Rückfall) gilt etwas als gekonnt. */
export const KNOWN_BOX = 3;

/** Gekonnt heißt mehrfach richtig beantwortet oder selbst abgehakt, nicht bloß einmal gesehen. */
export function isItemKnown(entry: SrsEntry | undefined): boolean {
  if (!entry) return false;
  // „Kann ich schon“ hat früher Stufe 2 mit nur einem Durchgang gespeichert.
  const checkedOffEarlier = entry.box === 2 && entry.seen === 1;
  return entry.box >= KNOWN_BOX || checkedOffEarlier;
}

/** Dialoge und Textfragen werden nicht wiederholt, hier zählt die richtige Lösung. */
function isItemSolved(entry: SrsEntry | undefined): boolean {
  return (entry?.box ?? 0) >= 1;
}

function countsAsLearned(srs: Record<string, SrsEntry>, key: string): boolean {
  const isRepeated = key.startsWith('vocab:') || key.startsWith('grammar:');
  return isRepeated ? isItemKnown(srs[key]) : isItemSolved(srs[key]);
}

export function updateSrsEntry(
  prev: SrsEntry | undefined,
  itemId: string,
  isCorrect: boolean,
  today = getTodayIso(),
): SrsEntry {
  const prevBox = prev?.box ?? 0;
  const nextBox = isCorrect ? Math.min(5, prevBox + 1) : Math.max(0, prevBox === 0 ? 0 : prevBox - 1);
  return {
    itemId,
    box: nextBox,
    dueAt: isCorrect ? addDaysIso(today, getCorrectIntervalDays(prev, nextBox, today)) : today,
    seen: (prev?.seen ?? 0) + 1,
    correct: (prev?.correct ?? 0) + (isCorrect ? 1 : 0),
    lastSeenAt: new Date().toISOString(),
  };
}

/**
 * Eine Lernkarte wurde angesehen, aber noch nicht abgefragt. Nach einem Abbruch fängt die nächste
 * Lektion dann gleich mit der Abfrage an, statt dieselben Karten noch einmal zu zeigen.
 */
export function markItemIntroduced(
  state: UserState,
  srsKey: string,
  today = getTodayIso(),
): UserState {
  if (state.srs[srsKey]) return state;
  const now = new Date().toISOString();
  return {
    ...state,
    srs: {
      ...state.srs,
      [srsKey]: { itemId: srsKey, box: 0, dueAt: today, seen: 0, correct: 0, lastSeenAt: now },
    },
    updatedAt: now,
  };
}

export function markItemKnown(
  state: UserState,
  srsKey: string,
  today = getTodayIso(),
): UserState {
  const prev = state.srs[srsKey];
  const entry: SrsEntry = {
    itemId: srsKey,
    box: Math.max(KNOWN_BOX, prev?.box ?? 0),
    dueAt: addDaysIso(today, 3),
    seen: Math.max(1, prev?.seen ?? 0),
    correct: Math.max(1, prev?.correct ?? 0),
    lastSeenAt: new Date().toISOString(),
  };
  return {
    ...state,
    srs: {
      ...state.srs,
      [srsKey]: entry,
    },
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Eine Konjugation wird mit mehreren Fragen hintereinander geübt. Sie steigt dabei höchstens
 * eine Stufe pro Tag, sonst käme sie nach einer Runde erst in einer Woche wieder.
 */
function updateVerbEntry(
  prev: SrsEntry | undefined,
  srsKey: string,
  isCorrect: boolean,
  today: string,
): SrsEntry {
  const next = updateSrsEntry(prev, srsKey, isCorrect, today);
  const promotedToday =
    prev && prev.box > 0 && prev.dueAt === addDaysIso(today, BOX_INTERVAL_DAYS[prev.box]);
  return isCorrect && promotedToday ? { ...next, box: prev.box, dueAt: prev.dueAt } : next;
}

export function recordAnswerResult(
  state: UserState,
  srsKey: string,
  isCorrect: boolean,
  today = getTodayIso(),
): UserState {
  const sameDay = state.todayStats.date === today;
  const nextAnswered = (sameDay ? state.todayStats.answered : 0) + 1;
  const nextCorrect = (sameDay ? state.todayStats.correct : 0) + (isCorrect ? 1 : 0);

  let nextStreak = state.streakDays;
  if (state.lastActiveDate !== today) {
    const yesterday = addDaysIso(today, -1);
    nextStreak = state.lastActiveDate === yesterday ? state.streakDays + 1 : 1;
  }

  const prevHist = state.history?.[today] ?? { answered: 0, correct: 0 };
  const nextHistory = {
    ...(state.history ?? {}),
    [today]: {
      answered: prevHist.answered + 1,
      correct: prevHist.correct + (isCorrect ? 1 : 0),
    },
  };

  return {
    ...state,
    todayStats: {
      date: today,
      answered: nextAnswered,
      correct: nextCorrect,
    },
    history: nextHistory,
    streakDays: nextStreak,
    lastActiveDate: today,
    srs: isGeneratedKey(srsKey)
      ? state.srs
      : {
          ...state.srs,
          [srsKey]: (srsKey.startsWith('verb:') ? updateVerbEntry : updateSrsEntry)(
            state.srs[srsKey],
            srsKey,
            isCorrect,
            today,
          ),
        },
    updatedAt: new Date().toISOString(),
  };
}

export function toggleVocabKnown(
  state: UserState,
  vocabId: string,
  known: boolean,
  today = getTodayIso(),
): UserState {
  const srsKey = `vocab:${vocabId}`;
  const prev = state.srs[srsKey];
  return {
    ...state,
    srs: {
      ...state.srs,
      [srsKey]: {
        itemId: srsKey,
        box: known ? 4 : 0,
        dueAt: known ? addDaysIso(today, 14) : today,
        seen: Math.max(1, prev?.seen ?? 0),
        correct: known ? Math.max(1, prev?.correct ?? 0) : prev?.correct ?? 0,
        lastSeenAt: new Date().toISOString(),
      },
    },
    updatedAt: new Date().toISOString(),
  };
}

/** Die gespeicherte Serie gilt nur, wenn heute oder gestern geübt wurde. */
export function getEffectiveStreak(
  streakDays: number,
  lastActiveDate: string | null,
  today = getTodayIso(),
): number {
  if (!lastActiveDate) return 0;
  return lastActiveDate >= addDaysIso(today, -1) ? streakDays : 0;
}

/** Schwach ist nur, was schon mindestens einmal falsch beantwortet wurde. */
function isWeakEntry(e: SrsEntry | undefined): boolean {
  if (!e || e.seen === 0 || e.seen <= e.correct) return false;
  const errRate = (e.seen - e.correct) / e.seen;
  return e.box <= 1 || errRate > 0.3;
}

export function getWeakSrsCount(
  srs: Record<string, SrsEntry>,
  levelFocus: LevelFocus,
): number {
  return VOCAB_BANK.filter(
    (v) => matchesLevelFocus(v.level, levelFocus) && isWeakEntry(srs[`vocab:${v.id}`]),
  ).length;
}

export function buildWeakDrillSession(
  srs: Record<string, SrsEntry>,
  levelFocus: LevelFocus,
  count = 10,
  today = getTodayIso(),
): SessionExercise[] {
  const pool = VOCAB_BANK.filter((v) => matchesLevelFocus(v.level, levelFocus));
  const weak = pool
    .filter((v) => isWeakEntry(srs[`vocab:${v.id}`]))
    .sort((a, b) =>
      srs[`vocab:${a.id}`].lastSeenAt.localeCompare(srs[`vocab:${b.id}`].lastSeenAt),
    );

  if (weak.length === 0) {
    return buildDailyMixSession(srs, count, { levelFocus }, today);
  }

  return weak.slice(0, count).map((v, idx) => {
    const box = srs[`vocab:${v.id}`]?.box ?? 0;
    return makeVocabQuizExercise(v, box, idx, getIntroducedVocab(srs));
  });
}

function isUnseen(srs: Record<string, SrsEntry>, key: string): boolean {
  const entry = srs[key];
  return !entry || entry.seen === 0;
}

/** So lange gilt eine Regelkarte als frisch genug, um sie vor ihren Aufgaben nicht zu wiederholen. */
const CARD_FRESH_DAYS = 7;

/**
 * Regelkarte kürzlich angesehen, aber noch keine ihrer Aufgaben beantwortet. Liegt sie länger zurück
 * (etwa weil sie nur vor einem Text gezeigt wurde), kommt sie zu ihren Aufgaben noch einmal.
 */
function isGrammarCardPending(srs: Record<string, SrsEntry>, g: GrammarCard, today: string): boolean {
  const shownAt = srs[`grammar_intro:${g.id}`]?.lastSeenAt ?? '';
  return shownAt >= addDaysIso(today, -CARD_FRESH_DAYS) && g.drills.every((d) => isUnseen(srs, `grammar:${d.id}`));
}

/** Neue Wörter; die schon vorgestellten zuerst, damit ihre Abfrage nachgeholt wird. */
function getUnseenVocab(srs: Record<string, SrsEntry>, pool: VocabItem[]): VocabItem[] {
  const waiting = (v: VocabItem) => (srs[`vocab:${v.id}`] ? 0 : 1);
  return pool.filter((v) => isUnseen(srs, `vocab:${v.id}`)).sort((a, b) => waiting(a) - waiting(b));
}

/** Schon vorgestellte Wörter samt denen, die in dieser Runde neu dazukommen. */
function getIntroducedVocab(srs: Record<string, SrsEntry>, added: VocabItem[] = []): VocabItem[] {
  return [...VOCAB_BANK.filter((v) => srs[`vocab:${v.id}`]), ...added];
}

/** Mehr unbekannte Wörter als diese soll eine neue Grammatikaufgabe nicht mitbringen. */
const MAX_DRILL_PREREQUISITES = 3;

function getDrillNeeds(g: GrammarCard, d: GrammarCard['drills'][number], known: Knowledge): Need[] {
  const requirement = getDrillRequirement(g, d);
  return requirement ? findMissing(requirement, known).needs : [];
}

/**
 * Stellt vor jede Aufgabe die Lernkarten für Wörter, Verb- und Zeitformen, die sie voraussetzt und die
 * noch nicht vorkamen. So wird nichts abgefragt, was nicht vorher eingeführt wurde.
 */
function withPrerequisites(
  exercises: SessionExercise[],
  srs: Record<string, SrsEntry>,
  focus: LevelFocus,
): SessionExercise[] {
  const known = new Knowledge(srs, focus);
  // Was später in der Runde ohnehin als Karte käme, wird vorgezogen statt doppelt gezeigt.
  const shown = new Set<string>();
  return exercises.flatMap((ex) => {
    if (shown.has(ex.srsKey) && (ex.kind === 'learn_vocab' || ex.kind === 'learn_grammar')) return [];
    if (ex.srsKey.startsWith('vocab:')) known.learnWord(ex.srsKey.slice(6));
    if (ex.kind === 'learn_grammar') known.learnKey(ex.srsKey);
    const table = ex.srsKey.match(/^verb_intro:(.+):presente$/);
    if (table) known.learnForms(table[1]);

    // Was zuletzt richtig gelöst wurde, braucht keine Einführung mehr.
    const requirement = (srs[ex.srsKey]?.box ?? 0) >= 1 ? null : getRequirement(ex);
    if (!requirement) return [ex];
    const cards = findMissing(requirement, known).needs.map((need) => {
      known.learn(need);
      const card =
        need.kind === 'vocab'
          ? makeLearnVocabCard(need.item)
          : need.kind === 'verb'
            ? makePresenteCard(need.verb)
            : makeLearnGrammarCard(getUnitCard(need.unit));
      shown.add(card.srsKey);
      return card;
    });
    return [...cards, ex];
  });
}

function vocabComplexityTier(item: VocabItem): number {
  if (item.isPhrase) return 2;
  const wordCount = item.it.trim().split(/\s+/).length;
  return wordCount <= 2 ? 0 : 1;
}

function makeLearnVocabCard(item: VocabItem): SessionExercise {
  return {
    id: `learn-v-${item.id}`,
    srsKey: `vocab:${item.id}`,
    targetSrsKey: `vocab:${item.id}`,
    moduleId: item.moduleId,
    level: item.level,
    kind: 'learn_vocab',
    register: item.register,
    promptDe: item.de,
    promptIt: item.it,
    speakText: item.it,
    answer: item.it,
    acceptedAnswers: [item.it],
    explanationDe: `${item.it} = ${item.de}`,
    tip: item.tip,
    exampleIt: item.exampleIt,
    exampleDe: item.exampleDe,
    breakdown: item.breakdown,
  };
}

function makeLearnGrammarCard(card: GrammarCard): SessionExercise {
  const firstEx = card.examples[0];
  return {
    id: `learn-g-${card.id}`,
    srsKey: `grammar_intro:${card.id}`,
    targetSrsKey: `grammar_intro:${card.id}`,
    moduleId: card.moduleId,
    level: card.level,
    kind: 'learn_grammar',
    register: 'neutral',
    promptDe: card.title,
    promptIt: card.summary,
    speakText: firstEx?.it,
    answer: card.formation,
    acceptedAnswers: [],
    explanationDe: card.ruleDe,
    formation: card.formation,
    ruleDe: card.ruleDe,
    exampleIt: firstEx?.it,
    exampleDe: firstEx?.de,
    grammarTable: card.table,
  };
}

/**
 * Alle gültigen Eingaben für eine Vokabel: ganzer Eintrag, einzelne „/“-Varianten,
 * jeweils auch ohne Klammerzusatz, sowie Synonyme mit exakt derselben Übersetzung.
 */
export function getVocabAcceptedAnswers(item: VocabItem): string[] {
  const variants = VOCAB_BANK.filter((v) => v.id === item.id || v.de === item.de)
    .sort((a, b) => Number(b.id === item.id) - Number(a.id === item.id))
    .flatMap((v) => [v.it, ...v.it.split('/')]);
  return Array.from(
    new Set(
      variants
        .flatMap((text) => [text, text.replace(/\s*\([^)]*\)/g, '')])
        .map((text) => text.trim())
        .filter(Boolean),
    ),
  );
}

/** Teilen sich zwei Einträge eine „/“-Variante, wären beide Antworten richtig. */
function sharesMeaning(a: VocabItem, b: VocabItem): boolean {
  const parts = (text: string) => text.split('/').map(normalizeItalian).filter(Boolean);
  return (['it', 'de'] as const).some((field) => {
    const other = new Set(parts(b[field]));
    return parts(a[field]).some((part) => other.has(part));
  });
}

/** Falsche Antworten sind möglichst schon vorgestellte Wörter, sonst welche aus demselben Modul. */
function pickDistractors(item: VocabItem, field: 'it' | 'de', introduced: VocabItem[]): string[] {
  const taken = new Set([normalizeItalian(item[field])]);
  const result: string[] = [];
  const sameKind = (v: VocabItem) => Boolean(v.isPhrase) === Boolean(item.isPhrase);
  const candidates = [
    ...shuffle(introduced.filter(sameKind)),
    ...shuffle(introduced.filter((v) => !sameKind(v))),
    ...shuffle(VOCAB_BANK.filter((v) => v.moduleId === item.moduleId)),
  ];
  for (const v of candidates) {
    if (result.length === 3) break;
    if (sharesMeaning(v, item)) continue;
    const key = normalizeItalian(v[field]);
    if (taken.has(key)) continue;
    taken.add(key);
    result.push(v[field]);
  }
  return result;
}

export function makeVocabQuizExercise(
  item: VocabItem,
  box: number,
  idx: number,
  introduced: VocabItem[] = [],
): SessionExercise {
  const accepted = getVocabAcceptedAnswers(item);
  const words = item.it.split(/\s+/);

  // Box >= 3: ALWAYS active free-text Italian typing (no multiple choice, no phrase chips)
  if (box >= 3) {
    return {
      id: `ex-type-${item.id}`,
      srsKey: `vocab:${item.id}`,
      moduleId: item.moduleId,
      level: item.level,
      kind: 'vocab_type',
      register: item.register,
      promptDe: `Schreibe auf Italienisch: „${item.de}“`,
      speakText: item.it,
      answer: item.it,
      acceptedAnswers: accepted,
      explanationDe: `Beispiel: ${item.exampleIt} — ${item.exampleDe}`,
      tip: item.tip,
    };
  }

  if (box === 2 && item.isPhrase && words.length >= 2 && !item.it.includes('/')) {
    return {
      id: `ex-p-${item.id}`,
      srsKey: `vocab:${item.id}`,
      moduleId: item.moduleId,
      level: item.level,
      kind: 'phrase_builder',
      register: item.register,
      promptDe: item.de,
      speakText: item.it,
      answer: item.it,
      acceptedAnswers: [item.it],
      chunks: scrambleChunks(words),
      explanationDe: `${item.it} = ${item.de}`,
      tip: item.tip,
    };
  }

  if (box === 2 && !item.it.includes('/')) {
    return {
      id: `ex-type-${item.id}`,
      srsKey: `vocab:${item.id}`,
      moduleId: item.moduleId,
      level: item.level,
      kind: 'vocab_type',
      register: item.register,
      promptDe: `Schreibe auf Italienisch: „${item.de}“`,
      speakText: item.it,
      answer: item.it,
      acceptedAnswers: accepted,
      explanationDe: `Beispiel: ${item.exampleIt} — ${item.exampleDe}`,
      tip: item.tip,
    };
  }

  if (box === 1 || idx % 2 === 1) {
    return {
      id: `ex-de-${item.id}`,
      srsKey: `vocab:${item.id}`,
      moduleId: item.moduleId,
      level: item.level,
      kind: 'vocab_de_it',
      register: item.register,
      promptDe: item.de,
      speakText: item.it,
      answer: item.it,
      acceptedAnswers: accepted,
      choices: shuffle([item.it, ...pickDistractors(item, 'it', introduced)]),
      explanationDe: `Beispiel: ${item.exampleIt} — ${item.exampleDe}`,
      tip: item.tip,
    };
  }

  return {
    id: `ex-it-${item.id}`,
    srsKey: `vocab:${item.id}`,
    moduleId: item.moduleId,
    level: item.level,
    kind: 'vocab_it_de',
    register: item.register,
    promptDe: 'Was bedeutet dieser Ausdruck?',
    promptIt: item.it,
    speakText: item.it,
    answer: item.de,
    acceptedAnswers: [item.de],
    choices: shuffle([item.de, ...pickDistractors(item, 'de', introduced)]),
    explanationDe: `Beispiel: ${item.exampleIt} — ${item.exampleDe}`,
    tip: item.tip,
  };
}

const REVIEW_LIMIT = 10;

/**
 * Fällige Wiederholungen aus Vokabeln, Grammatik und Konjugationen gemeinsam sortiert:
 * was am längsten fällig ist, kommt zuerst. So kommt jede Art an die Reihe, sobald sie dran ist.
 */
function buildDueReviews(
  srs: Record<string, SrsEntry>,
  vocabPool: VocabItem[],
  grammarPool: GrammarCard[],
  verbPool: VerbTask[],
  limit: number,
  today: string,
): SessionExercise[] {
  const introduced = getIntroducedVocab(srs);
  const reviews: { key: string; slots: number; build: (idx: number) => SessionExercise[] }[] = [
    ...vocabPool.map((v) => {
      const key = `vocab:${v.id}`;
      return { key, slots: 1, build: (idx: number) => [makeVocabQuizExercise(v, srs[key].box, idx, introduced)] };
    }),
    ...grammarPool.flatMap((g) =>
      g.drills.map((d) => {
        const key = `grammar:${d.id}`;
        return { key, slots: 1, build: () => [makeGrammarDrillExercise(g, d, srs[key].box, 'ex-g')] };
      }),
    ),
    ...grammarPool.map((g) => ({ key: getOwnSentenceKey(g), slots: 1, build: () => [makeOwnSentenceExercise(g, srs)] })),
    ...verbPool.map((t) => ({
      key: t.key,
      slots: REVIEW_VERB_SLOTS,
      build: () => makeVerbReviewExercises(t, srs[t.key]),
    })),
  ];

  const result: SessionExercise[] = [];
  let free = limit;
  reviews
    .filter(({ key }) => srs[key]?.seen > 0 && srs[key].dueAt <= today)
    .sort((a, b) => compareReviewAge(srs[a.key], srs[b.key]))
    .forEach(({ slots, build }, idx) => {
      if (slots > free) return;
      free -= slots;
      result.push(...build(idx));
    });
  return result;
}

/**
 * Teach-First guided lesson for a module:
 * Phase 1: Up to `REVIEW_LIMIT` due SRS reviews STRICTLY FIRST, from this module or,
 * with `reviewFocus` (lesson of the day), from the whole chosen level
 * Phase 2: Introduces up to `newLimit` unseen vocab items (+ 1 unseen grammar card)
 * Phase 3: Immediately quizzes those newly taught items
 * The lesson of the day ends with one practice task (dialogue, listening, …) that fits the level.
 */
export function buildGuidedLessonSession(
  moduleId: string,
  srs: Record<string, SrsEntry>,
  newLimit = 5,
  today = getTodayIso(),
  reviewFocus?: LevelFocus,
): SessionExercise[] {
  const modVocab = VOCAB_BANK.filter((v) => v.moduleId === moduleId);
  const modGrammar = GRAMMAR_BANK.filter((g) => g.moduleId === moduleId);
  // Wer ein Modul öffnet, bringt die Stufen darunter mit.
  const level: LevelFocus = MODULES.find((m) => m.id === moduleId)?.level ?? 'ALL';
  const known = new Knowledge(srs, level);

  const nextGrammar = modGrammar.find((g) => g.drills.some((d) => isUnseen(srs, `grammar:${d.id}`)));
  // Wörter für die nächste Regel kommen zuerst, dann einfache vor langen Ausdrücken.
  const neededNext = new Set(
    (nextGrammar?.drills ?? [])
      .flatMap((d) => getDrillNeeds(nextGrammar!, d, known))
      .flatMap((n) => (n.kind === 'tense' ? [] : [n.item.id])),
  );
  const vocabRank = (v: VocabItem) => (neededNext.has(v.id) ? -1 : vocabComplexityTier(v));
  const allUnseenVocab = getUnseenVocab(srs, [...modVocab].sort((a, b) => vocabRank(a) - vocabRank(b)));
  const unseenVocab = allUnseenVocab.slice(0, newLimit);
  unseenVocab.forEach((v) => known.learnWord(v.id));

  // Eine Regel, für die noch zu viele Wörter fehlen, wartet, solange das Modul neue Wörter hat.
  const openDrills = (g: GrammarCard) => g.drills.filter((d) => isUnseen(srs, `grammar:${d.id}`));
  const readyDrills = (g: GrammarCard) =>
    openDrills(g).filter((d) => getDrillNeeds(g, d, known).length <= MAX_DRILL_PREREQUISITES);
  const unseenGrammar =
    modGrammar.find((g) => readyDrills(g).length > 0) ??
    (allUnseenVocab.length <= newLimit ? nextGrammar : undefined);

  const teachingCards: SessionExercise[] = [];
  const practiceCards: SessionExercise[] = [];
  const dueReviewCards = buildDueReviews(
    srs,
    reviewFocus ? VOCAB_BANK.filter((v) => matchesLevelFocus(v.level, reviewFocus)) : modVocab,
    reviewFocus ? GRAMMAR_BANK.filter((g) => matchesLevelFocus(g.level, reviewFocus)) : modGrammar,
    reviewFocus ? getVerbTasks(reviewFocus) : getVerbTasks('ALL', moduleId),
    REVIEW_LIMIT,
    today,
  );

  for (const v of unseenVocab) {
    if (!srs[`vocab:${v.id}`]) teachingCards.push(makeLearnVocabCard(v));
  }
  if (unseenGrammar && !isGrammarCardPending(srs, unseenGrammar, today)) {
    teachingCards.push(makeLearnGrammarCard(unseenGrammar));
  }

  const introduced = getIntroducedVocab(srs, unseenVocab);
  // Practice newly taught vocab: gentle recognition first (box 0), never cold typing!
  unseenVocab.forEach((v, i) => {
    practiceCards.push(makeVocabQuizExercise(v, i % 2 === 0 ? 0 : 1, i, introduced));
  });

  if (unseenGrammar) {
    const ready = readyDrills(unseenGrammar);
    const candidateDrills = ready.length > 0 ? ready : openDrills(unseenGrammar);
    const orderedDrills = [
      ...candidateDrills.filter((d) => d.type === 'builder'),
      ...candidateDrills.filter((d) => d.type !== 'builder'),
    ].slice(0, 2);
    for (const drill of orderedDrills) {
      practiceCards.push(makeGrammarDrillExercise(unseenGrammar, drill, 0, 'gl-g'));
    }
  }

  // Verben aus früheren Lektionen dieses Moduls bekommen ihre Konjugation.
  const newVerb = getNewVerbTasks(srs, getVerbTasks('ALL', moduleId), level)[0];
  if (newVerb) practiceCards.push(...makeNewVerbExercises(newVerb, srs));

  // Sind Wörter und Regeln durch, schließen Dialoge und Texte das Modul ab.
  if (unseenVocab.length === 0 && !nextGrammar) {
    practiceCards.push(...buildModulePractice(moduleId, srs, 3));
  }

  // Fallback if everything in the module is already learned & not due
  if (dueReviewCards.length === 0 && teachingCards.length === 0 && practiceCards.length === 0) {
    return buildDailyMixSession(srs, 8, { moduleId }, today);
  }

  const applied = reviewFocus ? pickPracticeExercises(srs, reviewFocus, 1, today) : [];
  // Zu einer gut beherrschten Regel kommt am Ende der erste eigene Satz.
  const ownPool = reviewFocus ? GRAMMAR_BANK.filter((g) => matchesLevelFocus(g.level, reviewFocus)) : modGrammar;
  const ownSentence = getNewOwnSentenceCards(srs, ownPool).slice(0, 1).map((g) => makeOwnSentenceExercise(g, srs));
  const inModule = new Set(practiceCards.map((ex) => ex.srsKey));
  return withPrerequisites(
    [
      ...dueReviewCards,
      ...applied.filter((p) => p.due).map((p) => p.exercise),
      ...teachingCards,
      ...practiceCards,
      ...ownSentence,
      ...applied.filter((p) => !p.due && !inModule.has(p.exercise.srsKey)).map((p) => p.exercise),
    ],
    srs,
    level,
  );
}

export function makeGrammarDrillExercise(
  g: GrammarCard,
  d: GrammarCard['drills'][number],
  box: number,
  idPrefix: string,
): SessionExercise {
  // Ohne Lücke (z. B. Aussprache-Fragen) ist die Antwort nur als Auswahl sinnvoll.
  const dropChoices = box >= 2 && (!d.sentenceIt || d.sentenceIt.includes('___'));
  const dropChunks = box >= 3;
  const chunks = !dropChunks && d.chunks ? scrambleChunks(d.chunks) : undefined;
  const choices = !dropChoices && !chunks && d.choices ? shuffle(d.choices) : undefined;
  return {
    id: `${idPrefix}-${d.id}`,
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
    choices,
    chunks,
    explanationDe: d.explanationDe,
  };
}

export function getDueSrsCount(
  srs: Record<string, SrsEntry>,
  levelFocus: LevelFocus = 'ALL',
  today = getTodayIso(),
): number {
  const vocabDue = VOCAB_BANK.filter((v) => {
    if (!matchesLevelFocus(v.level, levelFocus)) return false;
    const e = srs[`vocab:${v.id}`];
    return Boolean(e && e.seen > 0 && e.dueAt <= today);
  }).length;
  const grammarDue = GRAMMAR_BANK.filter((g) => matchesLevelFocus(g.level, levelFocus)).reduce(
    (sum, g) =>
      sum +
      [...g.drills.map((d) => `grammar:${d.id}`), getOwnSentenceKey(g)].filter((key) => {
        const e = srs[key];
        return Boolean(e && e.seen > 0 && e.dueAt <= today);
      }).length,
    0,
  );
  const verbsDue = getVerbTasks(levelFocus).filter(({ key }) => {
    const e = srs[key];
    return Boolean(e && e.seen > 0 && e.dueAt <= today);
  }).length;
  return vocabDue + grammarDue + verbsDue;
}

export interface SessionBuildOptions {
  moduleId?: string;
  levelFocus?: LevelFocus;
}

/**
 * SRS-First & Teach-First Daily Mix:
 * Phase 1: All due SRS reviews (vocab + grammar + conjugations) come STRICTLY FIRST.
 * Phase 2: Only if slots remain, introduce new items with their learn card
 * placed immediately BEFORE their gentle quiz card.
 * A full round also holds one or two practice tasks: due ones right after the reviews, new ones last.
 */
export function buildDailyMixSession(
  srs: Record<string, SrsEntry>,
  count = 10,
  options?: string | SessionBuildOptions,
  today = getTodayIso(),
): SessionExercise[] {
  const opts: SessionBuildOptions =
    typeof options === 'string' ? { moduleId: options } : options ?? {};
  const levelFocus: LevelFocus = opts.levelFocus ?? 'ALL';
  const knownFocus = MODULES.find((m) => m.id === opts.moduleId)?.level ?? levelFocus;

  const vocabPool = opts.moduleId
    ? VOCAB_BANK.filter((v) => v.moduleId === opts.moduleId)
    : VOCAB_BANK.filter((v) => matchesLevelFocus(v.level, levelFocus));
  const grammarPool = opts.moduleId
    ? GRAMMAR_BANK.filter((g) => g.moduleId === opts.moduleId)
    : GRAMMAR_BANK.filter((g) => matchesLevelFocus(g.level, levelFocus));

  // Phase 1: SRS-due reviews STRICTLY FIRST
  const verbPool = getVerbTasks(levelFocus, opts.moduleId);
  const result = buildDueReviews(srs, vocabPool, grammarPool, verbPool, count, today);
  const openSlots = count - result.filter((ex) => ex.kind !== 'learn_grammar').length;

  // Wie das neue Verb kommt auch bei lauter Fälligem noch eine Praxis-Aufgabe dazu.
  const applied =
    count >= 10 && !opts.moduleId
      ? pickPracticeExercises(srs, levelFocus, openSlots >= 4 ? 2 : 1, today)
      : [];
  result.push(...applied.filter((p) => p.due).map((p) => p.exercise));
  // Höchstens ein neuer eigener Satz je Runde; in einer vollen Runde auch bei lauter Fälligem.
  const ownSentence = getNewOwnSentenceCards(srs, grammarPool)
    .slice(0, openSlots > applied.length || count >= 10 ? 1 : 0)
    .map((g) => makeOwnSentenceExercise(g, srs));
  const freeSlots = openSlots - applied.length - ownSentence.length;

  // Konjugationen gelernter Grundformen kommen vor neuen Wörtern. In einer vollen Runde hängt
  // auch bei lauter Fälligem noch ein Verb hinten an, sonst käme bei großem Rückstand nie eins.
  const waitingVerbs = getNewVerbTasks(srs, verbPool, levelFocus);
  const newVerbCount = Math.max(
    count >= 10 ? 1 : 0,
    Math.min(waitingVerbs.length >= 3 ? 2 : 1, Math.floor(freeSlots / NEW_VERB_SLOTS)),
  );
  const newVerbs = waitingVerbs.slice(0, newVerbCount);
  newVerbs.forEach((task) => result.push(...makeNewVerbExercises(task, srs)));

  // Phase 2: Only add NEW items if slots remain
  const remainingSlots = Math.max(0, freeSlots - newVerbs.length * NEW_VERB_SLOTS);
  if (remainingSlots > 0) {
    const unseenVocab = getUnseenVocab(srs, vocabPool);
    const known = new Knowledge(srs, knownFocus);
    unseenVocab.slice(0, Math.min(5, remainingSlots)).forEach((v) => known.learnWord(v.id));
    const openDrills = grammarPool
      .flatMap((g) => g.drills.map((d) => ({ g, d })))
      .filter(({ d }) => isUnseen(srs, `grammar:${d.id}`));
    const readyDrills = openDrills.filter(
      ({ g, d }) => getDrillNeeds(g, d, known).length <= MAX_DRILL_PREREQUISITES,
    );
    const unseenDrills = readyDrills.length > 0 || unseenVocab.length > 0 ? readyDrills : openDrills;

    const newGrammarTarget = unseenDrills.length > 0 ? Math.min(unseenDrills.length, Math.max(1, Math.round(remainingSlots * 0.2), remainingSlots - 5)) : 0;
    const newVocabTarget = Math.max(0, remainingSlots - newGrammarTarget);
    const chosenNewVocab = unseenVocab.slice(0, Math.min(5, newVocabTarget));
    const chosenNewDrills = unseenDrills.slice(0, newGrammarTarget);
    const introduced = getIntroducedVocab(srs, chosenNewVocab);

    for (const v of chosenNewVocab) {
      if (!srs[`vocab:${v.id}`]) result.push(makeLearnVocabCard(v));
    }
    chosenNewVocab.forEach((v, idx) => {
      result.push(makeVocabQuizExercise(v, 0, idx, introduced));
    });

    const introducedGrammarIds = new Set<string>();
    for (const { g, d } of chosenNewDrills) {
      if (!introducedGrammarIds.has(g.id)) {
        introducedGrammarIds.add(g.id);
        if (!isGrammarCardPending(srs, g, today)) result.push(makeLearnGrammarCard(g));
      }
      result.push(makeGrammarDrillExercise(g, d, 0, 'ex-g'));
    }
  }

  result.push(...ownSentence);
  result.push(...applied.filter((p) => !p.due).map((p) => p.exercise));
  return withPrerequisites(result, srs, knownFocus);
}

export function getNextRecommendedModule(
  focus: LevelFocus,
  srs: Record<string, SrsEntry>,
): ModuleMeta {
  const candidates = MODULES.filter((m) => matchesLevelFocus(m.level, focus));
  for (const mod of candidates) {
    // Weiter geht es, sobald alles einmal dran war, nicht erst, wenn alles gekonnt ist.
    if (getModuleItemKeys(mod.id).some((key) => !isItemSolved(srs[key]))) {
      return mod;
    }
  }
  return candidates[0] ?? MODULES[0];
}

function getModuleItemKeys(moduleId: string): string[] {
  const vocabIds = VOCAB_BANK.filter((v) => v.moduleId === moduleId).map((v) => `vocab:${v.id}`);
  const grammarIds = GRAMMAR_BANK.filter((g) => g.moduleId === moduleId).flatMap((g) =>
    g.drills.map((d) => `grammar:${d.id}`),
  );
  const dlgIds = DIALOGUE_BANK.filter((d) => d.moduleId === moduleId).map((d) => `dlg:${d.id}`);
  const readIds = READING_BANK.filter((r) => r.moduleId === moduleId && !r.examLength).flatMap((r) =>
    r.questions.map((q) => `read:${q.id}`),
  );
  return [...vocabIds, ...grammarIds, ...dlgIds, ...readIds];
}

export function getModuleProgress(
  moduleId: string,
  srs: Record<string, SrsEntry>,
): { total: number; learned: number; percent: number } {
  const all = getModuleItemKeys(moduleId);
  if (all.length === 0) return { total: 0, learned: 0, percent: 0 };
  const learned = all.filter((id) => countsAsLearned(srs, id)).length;
  return { total: all.length, learned, percent: Math.round((learned / all.length) * 100) };
}

export interface LevelReadiness {
  level: CefrLevel;
  vocabLearned: number;
  vocabTotal: number;
  grammarLearned: number;
  grammarTotal: number;
  dialoguesLearned: number;
  dialoguesTotal: number;
  readingsLearned: number;
  readingsTotal: number;
  percent: number;
}

export function getLevelReadiness(
  level: CefrLevel,
  srs: Record<string, SrsEntry>,
): LevelReadiness {
  const vIds = VOCAB_BANK.filter((v) => v.level === level).map((v) => `vocab:${v.id}`);
  const gIds = GRAMMAR_BANK.filter((g) => g.level === level).flatMap((g) =>
    g.drills.map((d) => `grammar:${d.id}`),
  );
  const dIds = DIALOGUE_BANK.filter((d) => d.level === level).map((d) => `dlg:${d.id}`);
  const rIds = READING_BANK.filter((r) => r.level === level).flatMap((r) =>
    r.questions.map((q) => `read:${q.id}`),
  );

  const vocabLearned = vIds.filter((id) => countsAsLearned(srs, id)).length;
  const grammarLearned = gIds.filter((id) => countsAsLearned(srs, id)).length;
  const dialoguesLearned = dIds.filter((id) => countsAsLearned(srs, id)).length;
  const readingsLearned = rIds.filter((id) => countsAsLearned(srs, id)).length;

  const total = vIds.length + gIds.length + dIds.length + rIds.length;
  const learned = vocabLearned + grammarLearned + dialoguesLearned + readingsLearned;

  return {
    level,
    vocabLearned,
    vocabTotal: vIds.length,
    grammarLearned,
    grammarTotal: gIds.length,
    dialoguesLearned,
    dialoguesTotal: dIds.length,
    readingsLearned,
    readingsTotal: rIds.length,
    percent: total > 0 ? Math.round((learned / total) * 100) : 0,
  };
}
