export type CefrLevel = 'A1' | 'A2' | 'B1';
export type CoreCefrLevel = 'A1' | 'A2';
export type LevelFocus = 'A1' | 'A1_A2' | 'A2';
export type TrackId = 'fundament' | 'kaffeebar' | 'smalltalk' | 'grammatik';
export type RegisterType = 'lei' | 'tu' | 'neutral';
export type ColorSchemePreference = 'system' | 'light' | 'dark';
export type TtsSpeed = 'slow' | 'normal';
export type CafeCategory = 'kaffee' | 'getraenk' | 'gebaeck' | 'snack';

export interface ModuleMeta {
  id: string;
  title: string;
  subtitle: string;
  level: CoreCefrLevel;
  track: TrackId;
  description: string;
}

export interface VocabItem {
  id: string;
  moduleId: string;
  level: CoreCefrLevel;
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
  level: CoreCefrLevel;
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

export interface VerbEntry {
  id: string;
  infinitive: string;
  meaningDe: string;
  level: CoreCefrLevel;
  irregular?: boolean;
  presente: Record<VerbPronoun, string>;
  passatoProssimo?: { aux: 'avere' | 'essere'; participle: string };
  imperfettoIo?: string;
  futuroIo?: string;
  condizionaleIo?: string;
  exampleIt: string;
  exampleDe: string;
}

export interface DialogueScenario {
  id: string;
  moduleId: string;
  level: CoreCefrLevel;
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
  difficulty: CoreCefrLevel;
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

export interface AppSettings {
  colorScheme: ColorSchemePreference;
  dailyGoal: number;
  ttsSpeed: TtsSpeed;
  autoSpeak: boolean;
  showTranscriptInAudio: boolean;
  targetLevel: LevelFocus;
}

export interface UserState {
  version: number;
  todayStats: DailyStats;
  streakDays: number;
  lastActiveDate: string | null;
  srs: Record<string, SrsEntry>;
  cafeMenu: CafeMenuItem[];
  settings: AppSettings;
  passedChecks: CoreCefrLevel[];
  updatedAt: string;
}

export type SessionExerciseKind =
  | 'vocab_de_it'
  | 'vocab_it_de'
  | 'vocab_type'
  | 'phrase_builder'
  | 'grammar_drill'
  | 'dialogue_reply';

export interface SessionExercise {
  id: string;
  srsKey: string;
  moduleId: string;
  level: CoreCefrLevel;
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
}
