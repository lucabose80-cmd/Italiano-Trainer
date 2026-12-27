import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Snapshot = { exists: () => boolean; data: () => unknown };

const firestore = vi.hoisted(() => ({
  setDoc: vi.fn(async (..._args: unknown[]) => undefined),
  emit: undefined as ((snap: Snapshot) => void) | undefined,
}));

vi.mock('../../firebase', () => ({ db: {} }));
vi.mock('firebase/firestore', () => ({
  doc: vi.fn(() => ({})),
  setDoc: firestore.setDoc,
  onSnapshot: vi.fn((_ref: unknown, next: (snap: Snapshot) => void) => {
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

function emit(data: unknown) {
  firestore.emit?.({ exists: () => data !== null, data: () => data });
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
