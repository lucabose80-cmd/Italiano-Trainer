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
import { isGeneratedKey } from './practiceGenerators';
import { normalizeItalian } from './italianEvaluator';
import { getShiftedDate, loadDailyResetHour } from './resetHour';
import { scrambleChunks, shuffle } from './shuffle';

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

export function updateSrsEntry(
  prev: SrsEntry | undefined,
  itemId: string,
  isCorrect: boolean,
  today = getTodayIso(),
): SrsEntry {
  const prevBox = prev?.box ?? 0;
  const nextBox = isCorrect ? Math.min(5, prevBox + 1) : Math.max(0, prevBox === 0 ? 0 : prevBox - 1);
  const days = BOX_INTERVAL_DAYS[nextBox] ?? 1;
  return {
    itemId,
    box: nextBox,
    dueAt: isCorrect ? addDaysIso(today, days) : today,
    seen: (prev?.seen ?? 0) + 1,
    correct: (prev?.correct ?? 0) + (isCorrect ? 1 : 0),
    lastSeenAt: new Date().toISOString(),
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
    box: Math.max(2, prev?.box ?? 2),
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
          [srsKey]: updateSrsEntry(state.srs[srsKey], srsKey, isCorrect, today),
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
    .sort((a, b) => {
      const ea = srs[`vocab:${a.id}`];
      const eb = srs[`vocab:${b.id}`];
      return (ea?.box ?? 0) - (eb?.box ?? 0);
    });

  if (weak.length === 0) {
    return buildDailyMixSession(srs, count, { levelFocus }, today);
  }

  return weak.slice(0, count).map((v, idx) => {
    const box = srs[`vocab:${v.id}`]?.box ?? 0;
    return makeVocabQuizExercise(v, box, idx);
  });
}

function isUnseen(srs: Record<string, SrsEntry>, key: string): boolean {
  const entry = srs[key];
  return !entry || entry.seen === 0;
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

function pickDistractors(item: VocabItem, field: 'it' | 'de'): string[] {
  const taken = new Set([normalizeItalian(item[field])]);
  const result: string[] = [];
  for (const v of shuffle(VOCAB_BANK)) {
    if (result.length === 3) break;
    if (v.track !== item.track || sharesMeaning(v, item)) continue;
    const key = normalizeItalian(v[field]);
    if (taken.has(key)) continue;
    taken.add(key);
    result.push(v[field]);
  }
  return result;
}

function makeVocabQuizExercise(item: VocabItem, box: number, idx: number): SessionExercise {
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
      choices: shuffle([item.it, ...pickDistractors(item, 'it')]),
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
    choices: shuffle([item.de, ...pickDistractors(item, 'de')]),
    explanationDe: `Beispiel: ${item.exampleIt} — ${item.exampleDe}`,
    tip: item.tip,
  };
}

/**
 * Teach-First guided lesson for a module:
 * Phase 1: Introduces up to `newLimit` unseen vocab items (+ 1 unseen grammar card)
 * Phase 2: Immediately quizzes those newly taught items + up to 3 due SRS reviews
 */
export function buildGuidedLessonSession(
  moduleId: string,
  srs: Record<string, SrsEntry>,
  newLimit = 5,
  today = getTodayIso(),
): SessionExercise[] {
  const modVocab = VOCAB_BANK.filter((v) => v.moduleId === moduleId);
  const modGrammar = GRAMMAR_BANK.filter((g) => g.moduleId === moduleId);

  const unseenVocab = modVocab
    .filter((v) => isUnseen(srs, `vocab:${v.id}`))
    .sort((a, b) => vocabComplexityTier(a) - vocabComplexityTier(b))
    .slice(0, newLimit);
  const seenDueVocab = modVocab
    .filter((v) => !isUnseen(srs, `vocab:${v.id}`))
    .filter((v) => (srs[`vocab:${v.id}`]?.dueAt ?? today) <= today)
    .slice(0, 3);

  const unseenGrammar = modGrammar.find((g) =>
    g.drills.some((d) => isUnseen(srs, `grammar:${d.id}`)),
  );

  const teachingCards: SessionExercise[] = [];
  const practiceCards: SessionExercise[] = [];
  const dueReviewCards: SessionExercise[] = [];

  // Put due SRS reviews of this module FIRST
  seenDueVocab.forEach((v, i) => {
    const box = srs[`vocab:${v.id}`]?.box ?? 1;
    dueReviewCards.push(makeVocabQuizExercise(v, box, i));
  });

  for (const v of unseenVocab) {
    teachingCards.push(makeLearnVocabCard(v));
  }
  if (unseenGrammar) {
    teachingCards.push(makeLearnGrammarCard(unseenGrammar));
  }

  // Practice newly taught vocab: gentle recognition first (box 0), never cold typing!
  unseenVocab.forEach((v, i) => {
    practiceCards.push(makeVocabQuizExercise(v, i % 2 === 0 ? 0 : 1, i));
  });

  if (unseenGrammar) {
    const candidateDrills = unseenGrammar.drills.filter((d) =>
      isUnseen(srs, `grammar:${d.id}`),
    );
    const orderedDrills = [
      ...candidateDrills.filter((d) => d.type === 'builder'),
      ...candidateDrills.filter((d) => d.type !== 'builder'),
    ].slice(0, 2);
    const drillsToUse =
      orderedDrills.length > 0 ? orderedDrills : unseenGrammar.drills.slice(0, 1);
    for (const drill of drillsToUse) {
      practiceCards.push(makeGrammarDrillExercise(unseenGrammar, drill, 0, 'gl-g'));
    }
  }

  // Fallback if everything in the module is already learned & not due
  if (dueReviewCards.length === 0 && teachingCards.length === 0 && practiceCards.length === 0) {
    return buildDailyMixSession(srs, 8, { moduleId }, today);
  }

  return [...dueReviewCards, ...teachingCards, ...practiceCards];
}

function makeGrammarDrillExercise(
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
      g.drills.filter((d) => {
        const e = srs[`grammar:${d.id}`];
        return Boolean(e && e.seen > 0 && e.dueAt <= today);
      }).length,
    0,
  );
  return vocabDue + grammarDue;
}

export interface SessionBuildOptions {
  moduleId?: string;
  levelFocus?: LevelFocus;
}

/**
 * SRS-First & Teach-First Daily Mix:
 * Phase 1: All due SRS reviews (vocab + grammar) come STRICTLY FIRST.
 * Phase 2: Only if slots remain, introduce new items with their learn card
 * placed immediately BEFORE their gentle quiz card.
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

  const vocabPool = opts.moduleId
    ? VOCAB_BANK.filter((v) => v.moduleId === opts.moduleId)
    : VOCAB_BANK.filter((v) => matchesLevelFocus(v.level, levelFocus));
  const grammarPool = opts.moduleId
    ? GRAMMAR_BANK.filter((g) => g.moduleId === opts.moduleId)
    : GRAMMAR_BANK.filter((g) => matchesLevelFocus(g.level, levelFocus));

  const dueVocab = vocabPool
    .filter((v) => {
      const e = srs[`vocab:${v.id}`];
      return e && e.seen > 0 && e.dueAt <= today;
    })
    .sort((a, b) => {
      const ea = srs[`vocab:${a.id}`];
      const eb = srs[`vocab:${b.id}`];
      if ((ea?.box ?? 0) !== (eb?.box ?? 0)) return (ea?.box ?? 0) - (eb?.box ?? 0);
      return (ea?.dueAt ?? '').localeCompare(eb?.dueAt ?? '');
    });

  const dueDrills = grammarPool
    .flatMap((g) => g.drills.map((d) => ({ g, d })))
    .filter(({ d }) => {
      const e = srs[`grammar:${d.id}`];
      return e && e.seen > 0 && e.dueAt <= today;
    })
    .sort((a, b) => {
      const ea = srs[`grammar:${a.d.id}`];
      const eb = srs[`grammar:${b.d.id}`];
      if ((ea?.box ?? 0) !== (eb?.box ?? 0)) return (ea?.box ?? 0) - (eb?.box ?? 0);
      return (ea?.dueAt ?? '').localeCompare(eb?.dueAt ?? '');
    });

  const result: SessionExercise[] = [];

  // Phase 1: SRS-due reviews STRICTLY FIRST
  const chosenDueDrills = dueDrills.slice(0, Math.max(0, Math.min(dueDrills.length, Math.round(count * 0.25))));
  const chosenDueVocab = dueVocab.slice(0, Math.max(0, count - chosenDueDrills.length));

  chosenDueVocab.forEach((v, idx) => {
    const box = srs[`vocab:${v.id}`]?.box ?? 0;
    result.push(makeVocabQuizExercise(v, box, idx));
  });
  chosenDueDrills.forEach(({ g, d }) => {
    const box = srs[`grammar:${d.id}`]?.box ?? 0;
    result.push(makeGrammarDrillExercise(g, d, box, 'ex-g'));
  });

  // Phase 2: Only add NEW items if slots remain
  const remainingSlots = Math.max(0, count - result.length);
  if (remainingSlots > 0) {
    const unseenVocab = vocabPool.filter((v) => isUnseen(srs, `vocab:${v.id}`));
    const unseenDrills = grammarPool
      .flatMap((g) => g.drills.map((d) => ({ g, d })))
      .filter(({ d }) => isUnseen(srs, `grammar:${d.id}`));

    const newGrammarTarget = unseenDrills.length > 0 ? Math.min(unseenDrills.length, Math.max(1, Math.round(remainingSlots * 0.2))) : 0;
    const newVocabTarget = Math.max(0, remainingSlots - newGrammarTarget);
    const chosenNewVocab = unseenVocab.slice(0, Math.min(5, newVocabTarget));
    const chosenNewDrills = unseenDrills.slice(0, newGrammarTarget);

    for (const v of chosenNewVocab) {
      result.push(makeLearnVocabCard(v));
    }
    chosenNewVocab.forEach((v, idx) => {
      result.push(makeVocabQuizExercise(v, 0, idx));
    });

    const introducedGrammarIds = new Set<string>();
    for (const { g, d } of chosenNewDrills) {
      if (!introducedGrammarIds.has(g.id)) {
        introducedGrammarIds.add(g.id);
        result.push(makeLearnGrammarCard(g));
      }
      result.push(makeGrammarDrillExercise(g, d, 0, 'ex-g'));
    }
  }

  return result;
}

export function buildLevelCheckSession(
  level: CefrLevel,
  srs: Record<string, SrsEntry>,
): SessionExercise[] {
  const vocabPool = shuffle(VOCAB_BANK.filter((v) => v.level === level)).slice(0, 8);
  const vocabExercises = vocabPool.map((v, i) =>
    makeVocabQuizExercise(v, Math.max(1, srs[`vocab:${v.id}`]?.box ?? 1), i),
  );

  const allDrills = GRAMMAR_BANK.filter((g) => g.level === level).flatMap((g) =>
    g.drills.map((d) => ({ g, d })),
  );
  const drillExercises: SessionExercise[] = shuffle(allDrills)
    .slice(0, 6)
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

  const dlgExercises: SessionExercise[] = shuffle(DIALOGUE_BANK.filter((d) => d.level === level))
    .slice(0, 3)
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
  const readExercises: SessionExercise[] = shuffle(allReadQs)
    .slice(0, 3)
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

  return shuffle([...vocabExercises, ...drillExercises, ...dlgExercises, ...readExercises]).slice(0, 20);
}

export function getNextRecommendedModule(
  focus: LevelFocus,
  srs: Record<string, SrsEntry>,
): ModuleMeta {
  const candidates = MODULES.filter((m) => matchesLevelFocus(m.level, focus));
  for (const mod of candidates) {
    if (getModuleProgress(mod.id, srs).percent < 100) {
      return mod;
    }
  }
  return candidates[0] ?? MODULES[0];
}

export function getModuleProgress(
  moduleId: string,
  srs: Record<string, SrsEntry>,
): { total: number; learned: number; percent: number } {
  const vocabIds = VOCAB_BANK.filter((v) => v.moduleId === moduleId).map((v) => `vocab:${v.id}`);
  const grammarIds = GRAMMAR_BANK.filter((g) => g.moduleId === moduleId).flatMap((g) =>
    g.drills.map((d) => `grammar:${d.id}`),
  );
  const dlgIds = DIALOGUE_BANK.filter((d) => d.moduleId === moduleId).map((d) => `dlg:${d.id}`);
  const readIds = READING_BANK.filter((r) => r.moduleId === moduleId && !r.examLength).flatMap((r) =>
    r.questions.map((q) => `read:${q.id}`),
  );
  const all = [...vocabIds, ...grammarIds, ...dlgIds, ...readIds];
  if (all.length === 0) return { total: 0, learned: 0, percent: 0 };
  const learned = all.filter((id) => (srs[id]?.box ?? 0) >= 1).length;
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

  const vocabLearned = vIds.filter((id) => (srs[id]?.box ?? 0) >= 1).length;
  const grammarLearned = gIds.filter((id) => (srs[id]?.box ?? 0) >= 1).length;
  const dialoguesLearned = dIds.filter((id) => (srs[id]?.box ?? 0) >= 1).length;
  const readingsLearned = rIds.filter((id) => (srs[id]?.box ?? 0) >= 1).length;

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
