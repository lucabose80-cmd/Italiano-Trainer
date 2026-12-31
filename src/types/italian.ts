import type { DayStart } from '../utils/dailyStage';
import type { ReadTime } from '../utils/readSpeed';
import type { SpokenLine } from '../data/longListeningBank';
import type { SpeakingTask } from '../data/speakingBank';
import type { WritingTask } from '../data/writingBank';

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2';
export type CoreCefrLevel = CefrLevel;
export type LevelFocus = CefrLevel | 'ALL';
export type TrackId = 'fundament' | 'smalltalk' | 'grammatik';
export type RegisterType = 'lei' | 'tu' | 'neutral';
export type ColorSchemePreference = 'system' | 'light' | 'dark';
export type TtsSpeed = 'slow' | 'normal';

export interface ModuleMeta {
  id: string;
  title: string;
  subtitle: string;
  level: CefrLevel;
  track: TrackId;
  description: string;
}

export interface VocabItem {
  id: string;
  moduleId: string;
  level: CefrLevel;
  track: TrackId;
  category: string;
  it: string;
  de: string;
  pronunciation?: string;
  register: RegisterType;
  exampleIt: string;
  exampleDe: string;
  tip?: string;
  isPhrase?: boolean;
  breakdown?: string;
}

export interface ConjugationRow {
  pronoun: string;
  form: string;
  note?: string;
}

/** Eine Ausnahme oder Besonderheit: italienische Form und kurze Erklärung. */
export interface GrammarException {
  it: string;
  de: string;
}

export interface GrammarDrill {
  id: string;
  grammarId: string;
  type: 'cloze' | 'conjugation' | 'builder';
  promptDe: string;
  sentenceIt?: string;
  answer: string;
  acceptedAnswers?: string[];
  choices?: string[];
  chunks?: string[];
  explanationDe: string;
}

export interface GrammarCard {
  id: string;
  moduleId: string;
  level: CefrLevel;
  title: string;
  summary: string;
  formation: string;
  ruleDe: string;
  registerNote?: string;
  table?: ConjugationRow[];
  exceptions?: GrammarException[];
  examples: { it: string; de: string }[];
  drills: GrammarDrill[];
}

export type VerbPronoun = 'io' | 'tu' | 'lui_lei' | 'noi' | 'voi' | 'loro';
export type VerbTense =
  | 'presente'
  | 'passatoProssimo'
  | 'imperfetto'
  | 'futuro'
  | 'condizionale'
  | 'trapassatoProssimo'
  | 'condizionalePassato'
  | 'congiuntivoPresente'
  | 'imperativo'
  | 'congiuntivoImperfetto'
  | 'passatoRemoto';

export type VerbForms = Record<VerbPronoun, string>;

export interface VerbEntry {
  id: string;
  infinitive: string;
  meaningDe: string;
  level: CefrLevel;
  irregular?: boolean;
  reflexive?: boolean;
  presente: VerbForms;
  passatoProssimo: { aux: 'avere' | 'essere'; participle: string; ioForm: string };
  imperfetto: VerbForms;
  futuro: VerbForms;
  condizionale: VerbForms;
  /** null: Das Verb hat keinen gebräuchlichen Imperativ (z. B. potere). */
  imperativo: { tu: string; lei: string; noi: string; voi: string } | null;
  gerundio: string;
  congiuntivoPresente: VerbForms;
  congiuntivoImperfetto: VerbForms;
  passatoRemoto: VerbForms;
  exampleIt: string;
  exampleDe: string;
}

export interface DialogueScenario {
  id: string;
  moduleId: string;
  level: CefrLevel;
  track: 'smalltalk' | 'alltag';
  title: string;
  contextDe: string;
  speakerLineIt: string;
  speakerLineDe: string;
  register: RegisterType;
  bestReplyIt: string;
  bestReplyDe: string;
  acceptedReplies: string[];
  distractors: string[];
  chunks: string[];
  tipDe: string;
}

export interface ReadingQuestion {
  id: string;
  questionDe: string;
  choices: string[];
  answer: string;
  explanationDe: string;
}

export interface ReadingPassage {
  id: string;
  moduleId: string;
  level: CefrLevel;
  title: string;
  genreDe: string;
  textIt: string;
  summaryDe: string;
  glossary: { it: string; de: string }[];
  questions: ReadingQuestion[];
  /** Text in Prüfungslänge; er bleibt beim Beantworten sichtbar. */
  examLength?: boolean;
  /** Lückentext oder Zuordnung statt Verständnisfragen. */
  task?: 'cloze' | 'matching';
}

export interface SrsEntry {
  itemId: string;
  box: number; // 0..5 Leitner box
  dueAt: string; // ISO date YYYY-MM-DD
  seen: number;
  correct: number;
  lastSeenAt: string; // ISO timestamp
  /** Stufe zu Beginn des letzten Übungstags: Pro Tag ändert sie sich höchstens um eins. */
  dayStart?: DayStart;
}

export interface DailyStats {
  date: string; // YYYY-MM-DD
  answered: number;
  correct: number;
}

export interface HistoryDayStats {
  answered: number;
  correct: number;
}

export interface ReadingPassageProgress {
  bestScore: number;
  total: number;
  passed: boolean;
  completedAt: string;
  /** Zeiten beim erneuten Lesen, nachdem der Text verstanden war. */
  readTimes?: ReadTime[];
}

export interface AppSettings {
  colorScheme: ColorSchemePreference;
  dailyGoal: number;
  ttsSpeed: TtsSpeed;
  autoSpeak: boolean;
  showTranscriptInAudio: boolean;
  targetLevel: LevelFocus;
  hapticsEnabled: boolean;
}

export interface UserState {
  version: number;
  todayStats: DailyStats;
  history: Record<string, HistoryDayStats>;
  streakDays: number;
  lastActiveDate: string | null;
  srs: Record<string, SrsEntry>;
  settings: AppSettings;
  passedChecks: CefrLevel[];
  readingProgress: Record<string, ReadingPassageProgress>;
  updatedAt: string;
  /** Zeitpunkt des letzten Zurücksetzens; ältere Fortschritte aus der Cloud gelten nicht mehr. */
  resetAt?: string | null;
}

export type SessionExerciseKind =
  | 'learn_vocab'
  | 'learn_grammar'
  | 'vocab_de_it'
  | 'vocab_it_de'
  | 'vocab_type'
  | 'phrase_builder'
  | 'grammar_drill'
  | 'own_sentence'
  | 'dialogue_reply'
  | 'reading_comprehension'
  | 'listening'
  | 'shadowing'
  | 'writing'
  | 'speaking';

export interface SessionExercise {
  id: string;
  srsKey: string;
  moduleId: string;
  level: CefrLevel;
  kind: SessionExerciseKind;
  register: RegisterType;
  promptDe: string;
  promptIt?: string;
  speakText?: string;
  answer: string;
  acceptedAnswers: string[];
  choices?: string[];
  chunks?: string[];
  explanationDe: string;
  tip?: string;
  exampleIt?: string;
  exampleDe?: string;
  formation?: string;
  ruleDe?: string;
  targetSrsKey?: string;
  breakdown?: string;
  grammarTable?: ConjugationRow[];
  exceptions?: GrammarException[];
  /** Ersetzt die Bezeichnung der Aufgabenart, z. B. „Konjugation · Presente“. */
  badge?: string;
  /** Eigener Satz zu einer Regel, mit Wörtern als Starthilfe. */
  ownSentence?: { cardId: string; helpers: VocabItem[] };
  /** Aufgaben mit eigener Oberfläche aus dem Praxis-Studio. */
  writingTask?: WritingTask;
  speakingTask?: SpeakingTask;
  /** Langer Hörtext mit mehreren Stimmen; kurze Hörtexte stehen in `speakText`. */
  spokenLines?: SpokenLine[];
}
