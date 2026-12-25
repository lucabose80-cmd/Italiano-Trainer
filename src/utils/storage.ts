import { DEFAULT_CAFE_MENU } from '../data/defaultCafeMenu';
import { AppSettings, CafeMenuItem, CoreCefrLevel, UserState } from '../types/italian';
import { getTodayIso } from './srsEngine';

export const STORAGE_KEY = 'italiano_trainer_state_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  colorScheme: 'system',
  dailyGoal: 15,
  ttsSpeed: 'normal',
  autoSpeak: false,
  showTranscriptInAudio: false,
  targetLevel: 'A1',
};

export function createDefaultState(today = getTodayIso()): UserState {
  return {
    version: 1,
    todayStats: {
      date: today,
      answered: 0,
      correct: 0,
    },
    streakDays: 0,
    lastActiveDate: null,
    srs: {},
    cafeMenu: DEFAULT_CAFE_MENU.map((item) => ({ ...item })),
    settings: { ...DEFAULT_SETTINGS },
    passedChecks: [],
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

  const passedChecks: CoreCefrLevel[] = Array.isArray(raw.passedChecks)
    ? raw.passedChecks.filter((l): l is CoreCefrLevel => l === 'A1' || l === 'A2')
    : [];

  return {
    version: 1,
    todayStats,
    streakDays: typeof raw.streakDays === 'number' ? raw.streakDays : 0,
    lastActiveDate: typeof raw.lastActiveDate === 'string' ? raw.lastActiveDate : null,
    srs: raw.srs && typeof raw.srs === 'object' ? raw.srs : {},
    cafeMenu,
    settings: {
      ...DEFAULT_SETTINGS,
      ...(raw.settings ?? {}),
    },
    passedChecks,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : defaults.updatedAt,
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

export function resetUserState(): UserState {
  const fresh = createDefaultState();
  saveUserState(fresh);
  return fresh;
}
