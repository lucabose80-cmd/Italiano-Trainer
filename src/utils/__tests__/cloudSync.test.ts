import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Snapshot = { exists: () => boolean; data: () => unknown; metadata: { fromCache: boolean; hasPendingWrites: boolean } };

const firestore = vi.hoisted(() => ({
  setDoc: vi.fn(async (..._args: unknown[]) => undefined),
  emit: undefined as ((snap: Snapshot) => void) | undefined,
}));

vi.mock('../../firebase', () => ({ db: {} }));
vi.mock('firebase/firestore', () => ({
  doc: vi.fn(() => ({})),
  setDoc: firestore.setDoc,
  onSnapshot: vi.fn((_ref: unknown, _options: unknown, next: (snap: Snapshot) => void) => {
    firestore.emit = next;
    return () => undefined;
  }),
}));

import { UserState } from '../../types/italian';
import {
  buildItalianoCloudPayload,
  mergeUserStateWithRemote,
  scheduleCloudStatePush,
  subscribeCloudState,
} from '../cloudSync';
import { createDefaultState } from '../storage';

/** Bildet App.tsx nach: jeder neue State plant einen Upload. */
function connect(initial: UserState) {
  let state = initial;
  const statuses: string[] = [];
  const onStatus = (s: string) => statuses.push(s);
  subscribeCloudState(
    'u1',
    (remote) => {
      const next = mergeUserStateWithRemote(state, remote);
      if (next === state) return;
      state = next;
      scheduleCloudStatePush('u1', state, onStatus);
    },
    onStatus,
  );
  scheduleCloudStatePush('u1', state, onStatus);
  return { statuses, get: () => state };
}

function emit(data: unknown, fromCache = false) {
  firestore.emit?.({ exists: () => data !== null, data: () => data, metadata: { fromCache, hasPendingWrites: false } });
}

describe('Cloud-Sync', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    firestore.setDoc.mockClear();
  });
  afterEach(() => vi.useRealTimers());

  it('comes to rest after one upload even if every upload echoes back', async () => {
    firestore.setDoc.mockImplementation(async (...args: unknown[]) => {
      emit(args[1]);
      return undefined;
    });
    const app = connect(createDefaultState());
    emit(null);
    await vi.advanceTimersByTimeAsync(20_000);
    expect(firestore.setDoc).toHaveBeenCalledTimes(1);
    expect(app.statuses.at(-1)).toBe('synced');
  });

  it('does not upload a state the cloud already has', async () => {
    const state = createDefaultState();
    subscribeCloudState('u1', () => undefined);
    emit(buildItalianoCloudPayload(state));
    scheduleCloudStatePush('u1', state);
    await vi.advanceTimersByTimeAsync(2_000);
    expect(firestore.setDoc).not.toHaveBeenCalled();
  });

  it('writes nothing from an old device before the server has answered', async () => {
    const old = { ...createDefaultState(), streakDays: 9, lastActiveDate: '2026-01-01' };
    const app = connect(old);
    emit(buildItalianoCloudPayload(old), true);
    await vi.advanceTimersByTimeAsync(5_000);
    expect(firestore.setDoc).not.toHaveBeenCalled();

    const resetAt = '2026-01-02T00:00:00.000Z';
    emit(buildItalianoCloudPayload({ ...createDefaultState(), resetAt }));
    await vi.advanceTimersByTimeAsync(5_000);
    expect(app.get()).toMatchObject({ streakDays: 0, resetAt });
    for (const [, payload] of firestore.setDoc.mock.calls) expect(payload).toMatchObject({ streakDays: 0, resetAt });
  });

  it('replaces the cloud copy after a reset instead of merging into it', async () => {
    subscribeCloudState('u1', () => undefined);
    emit(buildItalianoCloudPayload(createDefaultState()));
    const reset = { ...createDefaultState(), resetAt: '2026-01-02T00:00:00.000Z' };
    scheduleCloudStatePush('u1', reset);
    await vi.advanceTimersByTimeAsync(2_000);
    expect(firestore.setDoc).toHaveBeenCalledTimes(1);
    expect(firestore.setDoc.mock.calls[0]).toHaveLength(2);
  });
});
