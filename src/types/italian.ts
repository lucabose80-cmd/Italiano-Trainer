import type { SpokenLine } from '../data/longListeningBank';
import type { SpeakingTask } from '../data/speakingBank';
import type { WritingTask } from '../data/writingBank';

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2';
export type CoreCefrLevel = CefrLevel;
export type LevelFocus = CefrLevel | 'ALL';
export type TrackId = 'fundament' | 'kaffeebar' | 'smalltalk' | 'grammatik';
export type RegisterType = 'lei' | 'tu' | 'neutral';
export type ColorSchemePreference = 'system' | 'light' | 'dark';
export type TtsSpeed = 'slow' | 'normal';
export type CafeCategory = 'kaffee' | 'getraenk' | 'gebaeck' | 'snack';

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
  track: 'kaffeebar' | 'smalltalk' | 'alltag';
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

export interface CafeMenuItem {
  id: string;
  nameDe: string;
  nameIt: string;
  priceEur: number;
  category: CafeCategory;
  active: boolean;
  allergens?: string;
  notes?: string;
}

export type OrderPlace = 'al_banco' | 'al_tavolo' | 'da_portare_via';

export interface OrderModifier {
  id: string;
  labelDe: string;
  labelIt: string;
  shortIt: string;
}

export interface OrderLine {
  item: CafeMenuItem;
  modifiers: OrderModifier[];
}

export interface OrderExercise {
  id: string;
  difficulty: CefrLevel;
  guestGreetingIt: string;
  spokenScriptIt: string;
  spokenScriptDe: string;
  place: OrderPlace;
  lines: OrderLine[];
  totalEur: number;
  register: RegisterType;
  comprehensionQuestionDe: string;
  comprehensionChoices: string[];
  comprehensionAnswer: string;
}

export interface SrsEntry {
  itemId: string;
  box: number; // 0..5 Leitner box
  dueAt: string; // ISO date YYYY-MM-DD
  seen: number;
  correct: number;
  lastSeenAt: string; // ISO timestamp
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
  cafeMenu: CafeMenuItem[];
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
  | 'dialogue_reply'
  | 'reading_comprehension'
  | 'listening'
  | 'order'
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
  /** Ersetzt die Bezeichnung der Aufgabenart, z. B. „Konjugation · Presente“. */
  badge?: string;
  /** Aufgaben mit eigener Oberfläche aus dem Praxis-Studio und dem Bestell-Simulator. */
  order?: OrderExercise;
  writingTask?: WritingTask;
  speakingTask?: SpeakingTask;
  /** Langer Hörtext mit mehreren Stimmen; kurze Hörtexte stehen in `speakText`. */
  spokenLines?: SpokenLine[];
}
