/** Kleiner FNV-1a-Hash: gleicher Text ergibt immer dieselbe, gut gestreute Zahl. */
export function hashString(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x45d9f3b);
  h ^= h >>> 16;
  return h >>> 0;
}

export function shuffle<T>(arr: readonly T[], random: () => number = Math.random): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Stabile Mischung: dieselbe Frage behält ihre Reihenfolge, solange sie sichtbar ist. */
export function seededShuffle<T>(arr: readonly T[], seed: string): T[] {
  let step = 0;
  return shuffle(arr, () => {
    step += 1;
    return hashString(`${seed}#${step}`) / 2 ** 32;
  });
}

/** Mischt Satz-Bausteine so, dass sie nie schon in der richtigen Reihenfolge liegen. */
export function scrambleChunks(chunks: readonly string[], seed?: string): string[] {
  const mixed = seed === undefined ? shuffle(chunks) : seededShuffle(chunks, seed);
  if (mixed.length > 1 && mixed.every((c, i) => c === chunks[i])) {
    return [...mixed.slice(1), mixed[0]];
  }
  return mixed;
}
