import { doc, onSnapshot, setDoc, Unsubscribe } from 'firebase/firestore';
import { db } from '../firebase';
import { SrsEntry, UserState } from '../types/italian';

let cloudTimer: ReturnType<typeof setTimeout> | null = null;

export function mergeUserStateWithRemote(
  local: UserState,
  remote: Partial<UserState>,
): UserState {
  const mergedSrs: Record<string, SrsEntry> = { ...local.srs };
  if (remote.srs && typeof remote.srs === 'object') {
    for (const [key, rEntry] of Object.entries(remote.srs)) {
      const lEntry = mergedSrs[key];
      if (!lEntry || rEntry.lastSeenAt > lEntry.lastSeenAt || rEntry.seen > lEntry.seen) {
        mergedSrs[key] = rEntry;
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

  const remoteIsNewer =
    typeof remote.updatedAt === 'string' && remote.updatedAt > local.updatedAt;

  return {
    ...local,
    todayStats: mergedToday,
    streakDays: Math.max(local.streakDays, remote.streakDays ?? 0),
    lastActiveDate: local.lastActiveDate ?? remote.lastActiveDate ?? null,
    srs: mergedSrs,
    cafeMenu:
      remoteIsNewer && Array.isArray(remote.cafeMenu) && remote.cafeMenu.length > 0
        ? remote.cafeMenu
        : local.cafeMenu,
    settings: remoteIsNewer && remote.settings ? { ...local.settings, ...remote.settings } : local.settings,
    updatedAt: remoteIsNewer && remote.updatedAt ? remote.updatedAt : local.updatedAt,
  };
}

export function subscribeCloudState(
  uid: string,
  onRemote: (remote: Partial<UserState>) => void,
): Unsubscribe {
  const ref = doc(db, 'users', uid, 'apps', 'italiano-trainer');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        onRemote(snap.data() as Partial<UserState>);
      }
    },
    (err) => console.warn('Cloud sync listener paused/offline:', err),
  );
}

export function scheduleCloudStatePush(uid: string | null, state: UserState): void {
  if (!uid) return;
  if (cloudTimer) clearTimeout(cloudTimer);
  cloudTimer = setTimeout(() => {
    void setDoc(
      doc(db, 'users', uid, 'apps', 'italiano-trainer'),
      {
        version: state.version,
        todayStats: state.todayStats,
        streakDays: state.streakDays,
        lastActiveDate: state.lastActiveDate,
        srs: state.srs,
        cafeMenu: state.cafeMenu,
        settings: state.settings,
        updatedAt: state.updatedAt,
      },
      { merge: true },
    ).catch((err) => console.warn('Cloud sync push deferred/offline:', err));
  }, 900);
}
