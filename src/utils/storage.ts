import { DEFAULT_CAFE_MENU } from '../data/defaultCafeMenu';
import { AppSettings, CafeMenuItem, CefrLevel, LevelFocus, UserState } from '../types/italian';
import { isGeneratedKey } from './practiceGenerators';
import { getTodayIso } from './srsEngine';

export const STORAGE_KEY = 'italiano_trainer_state_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  colorScheme: 'system',
  dailyGoal: 15,
  ttsSpeed: 'normal',
  autoSpeak: true,
  showTranscriptInAudio: false,
  targetLevel: 'A1',
  hapticsEnabled: true,
};

const VALID_LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2'];

function normalizeLevelFocus(value: unknown): LevelFocus {
  if (value === 'A1' || value === 'A2' || value === 'B1' || value === 'B2' || value === 'ALL') {
    return value;
  }
  if (value === 'A1_A2') return 'ALL';
  return 'A1';
}

/** Altlasten einmaliger Übungen entfernen, sie würden Speicher und Cloud nur füllen. */
export function withoutGenerated<T>(entries: Record<string, T>): Record<string, T> {
  return Object.fromEntries(Object.entries(entries).filter(([key]) => !isGeneratedKey(key)));
}

export function createDefaultState(today = getTodayIso()): UserState {
  return {
    version: 3,
    todayStats: {
      date: today,
      answered: 0,
      correct: 0,
    },
    history: {},
    streakDays: 0,
    lastActiveDate: null,
    srs: {},
    cafeMenu: DEFAULT_CAFE_MENU.map((item) => ({ ...item })),
    settings: { ...DEFAULT_SETTINGS },
    passedChecks: [],
    readingProgress: {},
    updatedAt: new Date().toISOString(),
  };
}

export function normalizeLoadedState(raw: Partial<UserState> | null | undefined): UserState {
  const defaults = createDefaultState();
  if (!raw || typeof raw !== 'object') return defaults;

  const today = getTodayIso();
  const todayStats =
    raw.todayStats && raw.todayStats.date === today
      ? {
          date: today,
          answered: Number(raw.todayStats.answered) || 0,
          correct: Number(raw.todayStats.correct) || 0,
        }
      : { date: today, answered: 0, correct: 0 };

  const cafeMenu: CafeMenuItem[] =
    Array.isArray(raw.cafeMenu) && raw.cafeMenu.length > 0
      ? raw.cafeMenu
      : defaults.cafeMenu;

  const passedChecks: CefrLevel[] = Array.isArray(raw.passedChecks)
    ? raw.passedChecks.filter((l): l is CefrLevel => VALID_LEVELS.includes(l as CefrLevel))
    : [];

  const migratedAutoSpeak =
    (raw.version ?? 1) < 3
      ? true
      : typeof raw.settings?.autoSpeak === 'boolean'
        ? raw.settings.autoSpeak
        : DEFAULT_SETTINGS.autoSpeak;

  return {
    version: 3,
    todayStats,
    history: raw.history && typeof raw.history === 'object' ? raw.history : {},
    streakDays: typeof raw.streakDays === 'number' ? raw.streakDays : 0,
    lastActiveDate: typeof raw.lastActiveDate === 'string' ? raw.lastActiveDate : null,
    srs: raw.srs && typeof raw.srs === 'object' ? withoutGenerated(raw.srs) : {},
    cafeMenu,
    settings: {
      ...DEFAULT_SETTINGS,
      ...(raw.settings ?? {}),
      autoSpeak: migratedAutoSpeak,
      hapticsEnabled:
        typeof raw.settings?.hapticsEnabled === 'boolean'
          ? raw.settings.hapticsEnabled
          : DEFAULT_SETTINGS.hapticsEnabled,
      targetLevel: normalizeLevelFocus(raw.settings?.targetLevel),
    },
    passedChecks,
    readingProgress:
      raw.readingProgress && typeof raw.readingProgress === 'object'
        ? withoutGenerated(raw.readingProgress)
        : {},
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : defaults.updatedAt,
    resetAt: typeof raw.resetAt === 'string' ? raw.resetAt : null,
  };
}

export function loadUserState(): UserState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    return normalizeLoadedState(JSON.parse(raw) as Partial<UserState>);
  } catch {
    return createDefaultState();
  }
}

export function saveUserState(state: UserState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function exportUserStateJson(state: UserState): string {
  return JSON.stringify(state, null, 2);
}

export function importUserStateJson(json: string): UserState {
  const parsed = JSON.parse(json) as Partial<UserState>;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Ungültige Backup-Datei.');
  }
  return normalizeLoadedState(parsed);
}

/** Fängt von vorne an, behält aber die Einstellungen. */
export function resetUserState(prev: UserState): UserState {
  const now = new Date().toISOString();
  const fresh: UserState = {
    ...createDefaultState(),
    settings: prev.settings,
    cafeMenu: prev.cafeMenu,
    resetAt: now,
    updatedAt: now,
  };
  saveUserState(fresh);
  return fresh;
}
