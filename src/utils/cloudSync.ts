import { doc, onSnapshot, setDoc, Unsubscribe } from 'firebase/firestore';
import { db } from '../firebase';
import {
  CoreCefrLevel,
  HistoryDayStats,
  ReadingPassageProgress,
  SrsEntry,
  UserState,
} from '../types/italian';
import { isGeneratedKey } from './practiceGenerators';

export type CloudSyncStatus = 'local' | 'syncing' | 'synced' | 'offline';

let cloudTimer: ReturnType<typeof setTimeout> | null = null;
let pendingPayload: { uid: string; state: UserState } | null = null;
/** Letzter bekannter Cloud-Stand; undefined = noch nichts empfangen. */
let lastCloudJson: string | undefined;
let lastCloudResetAt: string | undefined;
/**
 * Nur beschreiben, solange der Stand vom Server aktuell ist. Sonst bringt ein lange nicht geöffnetes Gerät
 * gelöschten Fortschritt zurück.
 */
let readyUid: string | null = null;

/** JSON mit sortierten Schlüsseln, weil Firestore die Reihenfolge nicht erhält. */
export function stableStringify(value: unknown): string {
  return JSON.stringify(value, (_key, v: unknown) => {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      return Object.fromEntries(
        Object.entries(v as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
      );
    }
    return v;
  });
}

function rememberCloudState(data: { resetAt?: string | null } | null): void {
  const { resetAt, ...rest } = data ?? {};
  lastCloudJson = data ? stableStringify(resetAt ? data : rest) : undefined;
  lastCloudResetAt = data?.resetAt ?? '';
}

function trimHistory(
  history: Record<string, HistoryDayStats>,
  maxDays = 30,
): Record<string, HistoryDayStats> {
  const keys = Object.keys(history).sort();
  if (keys.length <= maxDays) return history;
  const trimmed: Record<string, HistoryDayStats> = {};
  for (const k of keys.slice(-maxDays)) {
    trimmed[k] = history[k];
  }
  return trimmed;
}

export function buildItalianoCloudPayload(state: UserState) {
  return {
    version: state.version,
    todayStats: state.todayStats,
    history: trimHistory(state.history ?? {}),
    streakDays: state.streakDays,
    lastActiveDate: state.lastActiveDate ?? null,
    srs: state.srs,
    passedChecks: state.passedChecks,
    readingProgress: state.readingProgress ?? {},
    cafeMenu: state.cafeMenu,
    settings: state.settings,
    updatedAt: state.updatedAt,
    // Nur mitschicken, wenn gesetzt: Ein Gerät, das nichts vom Zurücksetzen weiß, soll es nicht aufheben.
    ...(state.resetAt ? { resetAt: state.resetAt } : {}),
  };
}

/** Entfernt Fortschritt, der vor einem Zurücksetzen auf einem anderen Gerät entstanden ist. */
function dropProgressBefore<T extends Partial<UserState>>(state: T, resetAt: string): T {
  const keepNewer = <E>(entries: Record<string, E> | undefined, getTime: (e: E) => string) =>
    Object.fromEntries(Object.entries(entries ?? {}).filter(([, e]) => getTime(e) > resetAt));
  return {
    ...state,
    srs: keepNewer(state.srs, (e) => e.lastSeenAt ?? ''),
    readingProgress: keepNewer(state.readingProgress, (e) => e.completedAt ?? ''),
    history: {},
    passedChecks: [],
    streakDays: 0,
    lastActiveDate: null,
    todayStats: state.todayStats ? { ...state.todayStats, answered: 0, correct: 0 } : undefined,
    resetAt,
  };
}

export function mergeUserStateWithRemote(
  localState: UserState,
  remoteState: Partial<UserState>,
): UserState {
  const localReset = localState.resetAt ?? '';
  const remoteReset = remoteState.resetAt ?? '';
  const local = remoteReset > localReset ? dropProgressBefore(localState, remoteReset) : localState;
  const remote = localReset > remoteReset ? dropProgressBefore(remoteState, localReset) : remoteState;

  const mergedSrs: Record<string, SrsEntry> = { ...local.srs };
  if (remote.srs && typeof remote.srs === 'object') {
    for (const [key, rEntry] of Object.entries(remote.srs)) {
      if (isGeneratedKey(key)) continue;
      const lEntry = mergedSrs[key];
      // Nur angesehen (seen 0) darf einen beantworteten Stand nie ersetzen.
      if (lEntry && lEntry.seen > 0 && rEntry.seen === 0) continue;
      if (!lEntry || rEntry.lastSeenAt > lEntry.lastSeenAt || rEntry.seen > lEntry.seen) {
        mergedSrs[key] = rEntry;
      }
    }
  }

  const mergedHistory: Record<string, HistoryDayStats> = { ...(local.history ?? {}) };
  if (remote.history && typeof remote.history === 'object') {
    for (const [date, r] of Object.entries(remote.history)) {
      const l = mergedHistory[date];
      mergedHistory[date] = {
        answered: Math.max(l?.answered ?? 0, r?.answered ?? 0),
        correct: Math.max(l?.correct ?? 0, r?.correct ?? 0),
      };
    }
  }

  const mergedReading: Record<string, ReadingPassageProgress> = {
    ...(local.readingProgress ?? {}),
  };
  if (remote.readingProgress && typeof remote.readingProgress === 'object') {
    for (const [id, r] of Object.entries(remote.readingProgress)) {
      if (isGeneratedKey(id)) continue;
      const l = mergedReading[id];
      if (!l || (r.bestScore ?? 0) > (l.bestScore ?? 0)) {
        mergedReading[id] = {
          bestScore: Math.max(l?.bestScore ?? 0, r.bestScore ?? 0),
          total: Math.max(l?.total ?? 0, r.total ?? 0),
          passed: Boolean(l?.passed || r.passed),
          completedAt:
            (r.completedAt ?? '') > (l?.completedAt ?? '')
              ? r.completedAt
              : l?.completedAt ?? r.completedAt,
        };
      } else {
        mergedReading[id] = {
          ...l,
          passed: Boolean(l.passed || r.passed),
        };
      }
    }
  }

  const sameToday = remote.todayStats?.date === local.todayStats.date;
  const mergedToday = sameToday
    ? {
        date: local.todayStats.date,
        answered: Math.max(local.todayStats.answered, remote.todayStats?.answered ?? 0),
        correct: Math.max(local.todayStats.correct, remote.todayStats?.correct ?? 0),
      }
    : local.todayStats;

  const passedSet = new Set<CoreCefrLevel>([
    ...(local.passedChecks ?? []),
    ...(Array.isArray(remote.passedChecks)
      ? remote.passedChecks.filter(
          (l): l is CoreCefrLevel => l === 'A1' || l === 'A2' || l === 'B1' || l === 'B2',
        )
      : []),
  ]);

  const remoteIsNewer =
    typeof remote.updatedAt === 'string' && remote.updatedAt > local.updatedAt;

  // Die jüngere Aktivität bestimmt die Serie, sonst lebt eine gerissene Serie wieder auf.
  const localActive = local.lastActiveDate ?? '';
  const remoteActive = remote.lastActiveDate ?? '';
  const mergedStreak =
    localActive === remoteActive
      ? Math.max(local.streakDays, remote.streakDays ?? 0)
      : localActive > remoteActive
        ? local.streakDays
        : remote.streakDays ?? 0;

  const merged: UserState = {
    ...local,
    todayStats: mergedToday,
    history: trimHistory(mergedHistory),
    streakDays: mergedStreak,
    lastActiveDate: (localActive > remoteActive ? localActive : remoteActive) || null,
    srs: mergedSrs,
    passedChecks: Array.from(passedSet),
    readingProgress: mergedReading,
    cafeMenu:
      remoteIsNewer && Array.isArray(remote.cafeMenu) && remote.cafeMenu.length > 0
        ? remote.cafeMenu
        : local.cafeMenu,
    settings: remoteIsNewer && remote.settings ? { ...local.settings, ...remote.settings } : local.settings,
    updatedAt: remoteIsNewer && remote.updatedAt ? remote.updatedAt : local.updatedAt,
  };
  // Unverändert: dasselbe Objekt zurückgeben, sonst löst jeder Abgleich einen neuen Upload aus.
  return stableStringify(merged) === stableStringify(localState) ? localState : merged;
}

export function subscribeCloudState(
  uid: string,
  onRemote: (remote: Partial<UserState>) => void,
  onStatus?: (status: CloudSyncStatus) => void,
): Unsubscribe {
  const ref = doc(db, 'users', uid, 'apps', 'italiano-trainer');
  lastCloudJson = undefined;
  lastCloudResetAt = undefined;
  readyUid = null;
  return onSnapshot(
    ref,
    { includeMetadataChanges: true },
    (snap) => {
      const data = snap.exists() ? (snap.data() as Partial<UserState>) : null;
      if (snap.metadata.fromCache) {
        readyUid = null;
        onStatus?.(navigator.onLine === false ? 'offline' : 'syncing');
        if (data) onRemote(data);
        return;
      }
      if (!snap.metadata.hasPendingWrites) onStatus?.('synced');
      rememberCloudState(data);
      if (data) onRemote(data);
      if (readyUid !== uid) {
        readyUid = uid;
        if (pendingPayload?.uid === uid) scheduleCloudStatePush(uid, pendingPayload.state, onStatus);
      }
    },
    (err) => {
      console.warn('Cloud sync listener paused/offline:', err);
      onStatus?.('offline');
    },
  );
}

async function pushNow(
  uid: string,
  state: UserState,
  onStatus?: (status: CloudSyncStatus) => void,
): Promise<void> {
  try {
    onStatus?.('syncing');
    const ref = doc(db, 'users', uid, 'apps', 'italiano-trainer');
    const payload = buildItalianoCloudPayload(state);
    // Nach dem Zurücksetzen muss der alte Cloud-Stand ersetzt statt ergänzt werden.
    const replacesOldProgress =
      payload.resetAt !== undefined &&
      lastCloudResetAt !== undefined &&
      lastCloudResetAt < payload.resetAt;
    if (replacesOldProgress) {
      await setDoc(ref, payload);
    } else {
      await setDoc(ref, payload, { merge: true });
    }
    rememberCloudState(payload);
    onStatus?.('synced');
  } catch (err) {
    console.warn('Cloud sync push deferred/offline:', err);
    onStatus?.('offline');
  }
}

export function scheduleCloudStatePush(
  uid: string | null,
  state: UserState,
  onStatus?: (status: CloudSyncStatus) => void,
): void {
  if (!uid) {
    onStatus?.('local');
    return;
  }
  if (cloudTimer) {
    clearTimeout(cloudTimer);
    cloudTimer = null;
  }
  pendingPayload = null;
  if (stableStringify(buildItalianoCloudPayload(state)) === lastCloudJson) {
    onStatus?.('synced');
    return;
  }
  pendingPayload = { uid, state };
  onStatus?.('syncing');
  if (readyUid !== uid) return;
  cloudTimer = setTimeout(() => {
    cloudTimer = null;
    // Inzwischen offline: bleibt vorgemerkt, bis der Server wieder antwortet.
    if (readyUid !== uid) return;
    const job = pendingPayload;
    pendingPayload = null;
    if (job) {
      void pushNow(job.uid, job.state, onStatus);
    }
  }, 900);
}

export function flushCloudStatePush(
  uid: string | null,
  state: UserState,
  onStatus?: (status: CloudSyncStatus) => void,
): void {
  if (!uid || readyUid !== uid) return;
  if (cloudTimer) {
    clearTimeout(cloudTimer);
    cloudTimer = null;
  }
  pendingPayload = null;
  if (stableStringify(buildItalianoCloudPayload(state)) === lastCloudJson) return;
  void pushNow(uid, state, onStatus);
}
