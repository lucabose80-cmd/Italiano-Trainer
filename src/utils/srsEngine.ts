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
import { getShiftedDate, loadDailyResetHour } from './resetHour';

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

  return {
    ...state,
    todayStats: {
      date: today,
      answered: nextAnswered,
      correct: nextCorrect,
    },
    streakDays: nextStreak,
    lastActiveDate: today,
    srs: {
      ...state.srs,
      [srsKey]: updateSrsEntry(state.srs[srsKey], srsKey, isCorrect, today),
    },
    updatedAt: new Date().toISOString(),
  };
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function isUnseen(srs: Record<string, SrsEntry>, key: string): boolean {
  const entry = srs[key];
  return !entry || entry.seen === 0;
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
  };
}

function makeVocabQuizExercise(item: VocabItem, box: number, idx: number): SessionExercise {
  const sameTrack = VOCAB_BANK.filter((v) => v.id !== item.id && v.track === item.track);
  const distractors = shuffle(sameTrack.map((v) => v.de)).slice(0, 3);
  const itDistractors = shuffle(sameTrack.map((v) => v.it)).slice(0, 3);
  const words = item.it.split(/\s+/);

  if (box >= 2 && item.isPhrase && words.length >= 2) {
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
      chunks: shuffle(words),
      explanationDe: `${item.it} = ${item.de}`,
      tip: item.tip,
    };
  }

  if (box >= 2 && !item.it.includes('/')) {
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
      acceptedAnswers: item.it.split('/').map((s) => s.trim()),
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
      acceptedAnswers: item.it.split('/').map((s) => s.trim()),
      choices: shuffle([item.it, ...itDistractors]),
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
    choices: shuffle([item.de, ...distractors]),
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

  const unseenVocab = modVocab.filter((v) => isUnseen(srs, `vocab:${v.id}`)).slice(0, newLimit);
  const seenDueVocab = modVocab
    .filter((v) => !isUnseen(srs, `vocab:${v.id}`))
    .filter((v) => (srs[`vocab:${v.id}`]?.dueAt ?? today) <= today)
    .slice(0, 3);

  const unseenGrammar = modGrammar.find((g) =>
    g.drills.some((d) => isUnseen(srs, `grammar:${d.id}`)),
  );

  const teachingCards: SessionExercise[] = [];
  const practiceCards: SessionExercise[] = [];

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
    const drill =
      unseenGrammar.drills.find((d) => isUnseen(srs, `grammar:${d.id}`)) ??
      unseenGrammar.drills[0];
    if (drill) {
      practiceCards.push({
        id: `gl-g-${drill.id}`,
        srsKey: `grammar:${drill.id}`,
        moduleId: unseenGrammar.moduleId,
        level: unseenGrammar.level,
        kind: 'grammar_drill',
        register: 'neutral',
        promptDe: drill.promptDe,
        promptIt: drill.sentenceIt,
        speakText: drill.sentenceIt ? drill.sentenceIt.replace('___', drill.answer) : drill.answer,
        answer: drill.answer,
        acceptedAnswers: drill.acceptedAnswers ?? [drill.answer],
        choices: drill.choices,
        chunks: drill.chunks ? shuffle(drill.chunks) : undefined,
        explanationDe: drill.explanationDe,
      });
    }
  }

  // Add up to 3 reviews of already-seen vocab
  seenDueVocab.forEach((v, i) => {
    const box = srs[`vocab:${v.id}`]?.box ?? 1;
    practiceCards.push(makeVocabQuizExercise(v, box, i));
  });

  // Fallback if everything in the module is already learned & not due
  if (teachingCards.length === 0 && practiceCards.length === 0) {
    return buildDailyMixSession(srs, 8, { moduleId }, today);
  }

  return [...teachingCards, ...practiceCards];
}

export interface SessionBuildOptions {
  moduleId?: string;
  levelFocus?: LevelFocus;
}

/**
 * Teach-First Daily Mix:
 * Never cold-quizzes unseen vocab! Any unseen vocab item included in the mix
 * gets a `learn_vocab` card inserted BEFORE its quiz card.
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

  const dueSeen = vocabPool.filter((v) => {
    const e = srs[`vocab:${v.id}`];
    return e && e.seen > 0 && e.dueAt <= today;
  });
  const unseen = vocabPool.filter((v) => isUnseen(srs, `vocab:${v.id}`));

  const grammarTarget = Math.min(
    grammarPool.reduce((sum, g) => sum + g.drills.length, 0),
    Math.max(1, Math.round(count * 0.2)),
  );
  const vocabTarget = Math.max(1, count - grammarTarget);

  const chosenSeen = shuffle(dueSeen).slice(0, vocabTarget);
  const remainingSlots = Math.max(0, vocabTarget - chosenSeen.length);
  const chosenNew = unseen.slice(0, Math.min(4, remainingSlots));

  const result: SessionExercise[] = [];

  // Teaching cards FIRST for all unseen items
  for (const v of chosenNew) {
    result.push(makeLearnVocabCard(v));
  }

  // Review cards for seen items
  chosenSeen.forEach((v, idx) => {
    const box = srs[`vocab:${v.id}`]?.box ?? 0;
    result.push(makeVocabQuizExercise(v, box, idx));
  });

  // Gentle quiz cards for the newly taught items (always AFTER their learn_vocab card!)
  chosenNew.forEach((v, idx) => {
    result.push(makeVocabQuizExercise(v, 0, idx));
  });

  // Grammar drills (seen first; if unseen, prepend learn_grammar card)
  const allDrills = grammarPool.flatMap((g) => g.drills.map((d) => ({ g, d })));
  const seenDrills = allDrills.filter(({ d }) => !isUnseen(srs, `grammar:${d.id}`));
  const unseenDrills = allDrills.filter(({ d }) => isUnseen(srs, `grammar:${d.id}`));
  const chosenDrills = shuffle(seenDrills.length >= grammarTarget ? seenDrills : [...seenDrills, ...unseenDrills]).slice(0, grammarTarget);

  const introducedGrammarIds = new Set<string>();
  for (const { g, d } of chosenDrills) {
    if (isUnseen(srs, `grammar:${d.id}`) && !introducedGrammarIds.has(g.id)) {
      introducedGrammarIds.add(g.id);
      result.unshift(makeLearnGrammarCard(g));
    }
    result.push({
      id: `ex-g-${d.id}`,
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
      choices: d.choices,
      chunks: d.chunks ? shuffle(d.chunks) : undefined,
      explanationDe: d.explanationDe,
    });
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
      choices: d.choices,
      chunks: d.chunks ? shuffle(d.chunks) : undefined,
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

  const allReadQs = READING_BANK.filter((r) => r.level === level).flatMap((r) =>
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
  const readIds = READING_BANK.filter((r) => r.moduleId === moduleId).flatMap((r) =>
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
