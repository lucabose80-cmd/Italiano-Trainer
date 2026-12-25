import { DIALOGUE_BANK } from '../data/dialogueBank';
import { GRAMMAR_BANK } from '../data/grammarBank';
import { VOCAB_BANK } from '../data/vocabBank';
import { CoreCefrLevel, LevelFocus, SessionExercise, SrsEntry, UserState } from '../types/italian';

export function getTodayIso(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + days);
  return getTodayIso(dt);
}

export function matchesLevelFocus(level: CoreCefrLevel, focus: LevelFocus): boolean {
  if (focus === 'A1_A2') return true;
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

export interface SessionBuildOptions {
  moduleId?: string;
  levelFocus?: LevelFocus;
}

export function buildDailyMixSession(
  srs: Record<string, SrsEntry>,
  count = 10,
  options?: string | SessionBuildOptions,
  today = getTodayIso(),
): SessionExercise[] {
  const opts: SessionBuildOptions =
    typeof options === 'string' ? { moduleId: options } : options ?? {};
  const levelFocus: LevelFocus = opts.levelFocus ?? 'A1_A2';

  const vocabPool = opts.moduleId
    ? VOCAB_BANK.filter((v) => v.moduleId === opts.moduleId)
    : VOCAB_BANK.filter((v) => matchesLevelFocus(v.level, levelFocus));
  const grammarPool = opts.moduleId
    ? GRAMMAR_BANK.filter((g) => g.moduleId === opts.moduleId)
    : GRAMMAR_BANK.filter((g) => matchesLevelFocus(g.level, levelFocus));

  const vocabWithScore = vocabPool.map((item) => {
    const entry = srs[`vocab:${item.id}`];
    const isDue = !entry || entry.dueAt <= today;
    const priority = !entry ? 2 : isDue ? 3 : 0;
    return { item, box: entry?.box ?? 0, priority: priority + Math.random() };
  });
  vocabWithScore.sort((a, b) => b.priority - a.priority);

  const grammarTarget = Math.min(
    grammarPool.reduce((sum, g) => sum + g.drills.length, 0),
    Math.max(1, Math.round(count * 0.25)),
  );
  const vocabTarget = Math.max(1, count - grammarTarget);

  const selectedVocab = vocabWithScore.slice(0, vocabTarget);
  const exercises: SessionExercise[] = selectedVocab.map(({ item, box }, idx) => {
    const sameTrack = VOCAB_BANK.filter((v) => v.id !== item.id && v.track === item.track);
    const distractors = shuffle(sameTrack.map((v) => v.de)).slice(0, 3);
    const itDistractors = shuffle(sameTrack.map((v) => v.it)).slice(0, 3);
    const words = item.it.split(/\s+/);

    // Progressive SRS difficulty: Box 0 = recognition, Box 1 = recall/puzzle, Box 2+ = active typing/puzzle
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

    if (box === 1 || idx % 2 === 0) {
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
  });

  const allDrills = grammarPool.flatMap((g) => g.drills.map((d) => ({ g, d })));
  const drillCount = Math.min(allDrills.length, Math.max(0, count - exercises.length));
  const chosenDrills = shuffle(allDrills).slice(0, drillCount);
  for (const { g, d } of chosenDrills) {
    exercises.push({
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

  return shuffle(exercises).slice(0, count);
}

export function buildLevelCheckSession(
  level: CoreCefrLevel,
  srs: Record<string, SrsEntry>,
): SessionExercise[] {
  const vocabExercises = buildDailyMixSession(srs, 10, { levelFocus: level }).filter(
    (e) => e.kind !== 'grammar_drill',
  );
  const allDrills = GRAMMAR_BANK.filter((g) => g.level === level).flatMap((g) =>
    g.drills.map((d) => ({ g, d })),
  );
  const drillExercises: SessionExercise[] = shuffle(allDrills)
    .slice(0, 5)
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
    .slice(0, 4)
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

  return shuffle([...vocabExercises.slice(0, 6), ...drillExercises, ...dlgExercises]).slice(0, 15);
}

export function getModuleProgress(
  moduleId: string,
  srs: Record<string, SrsEntry>,
): { total: number; learned: number; percent: number } {
  const vocabIds = VOCAB_BANK.filter((v) => v.moduleId === moduleId).map((v) => `vocab:${v.id}`);
  const grammarIds = GRAMMAR_BANK.filter((g) => g.moduleId === moduleId).flatMap((g) =>
    g.drills.map((d) => `grammar:${d.id}`),
  );
  const all = [...vocabIds, ...grammarIds];
  if (all.length === 0) return { total: 0, learned: 0, percent: 0 };
  const learned = all.filter((id) => (srs[id]?.box ?? 0) >= 1).length;
  return { total: all.length, learned, percent: Math.round((learned / all.length) * 100) };
}

export interface LevelReadiness {
  level: CoreCefrLevel;
  vocabLearned: number;
  vocabTotal: number;
  grammarLearned: number;
  grammarTotal: number;
  dialoguesLearned: number;
  dialoguesTotal: number;
  percent: number;
}

export function getLevelReadiness(
  level: CoreCefrLevel,
  srs: Record<string, SrsEntry>,
): LevelReadiness {
  const vIds = VOCAB_BANK.filter((v) => v.level === level).map((v) => `vocab:${v.id}`);
  const gIds = GRAMMAR_BANK.filter((g) => g.level === level).flatMap((g) =>
    g.drills.map((d) => `grammar:${d.id}`),
  );
  const dIds = DIALOGUE_BANK.filter((d) => d.level === level).map((d) => `dlg:${d.id}`);

  const vocabLearned = vIds.filter((id) => (srs[id]?.box ?? 0) >= 1).length;
  const grammarLearned = gIds.filter((id) => (srs[id]?.box ?? 0) >= 1).length;
  const dialoguesLearned = dIds.filter((id) => (srs[id]?.box ?? 0) >= 1).length;

  const total = vIds.length + gIds.length + dIds.length;
  const learned = vocabLearned + grammarLearned + dialoguesLearned;

  return {
    level,
    vocabLearned,
    vocabTotal: vIds.length,
    grammarLearned,
    grammarTotal: gIds.length,
    dialoguesLearned,
    dialoguesTotal: dIds.length,
    percent: total > 0 ? Math.round((learned / total) * 100) : 0,
  };
}
