/** Eine Zeit beim Lesen eines bekannten Texts. Diese Datei ist im Bunpou- und Italiano-Trainer gleich. */
export interface ReadTime {
  at: string;
  sec: number;
}

const KEPT_TIMES = 5;

export function addReadTime(times: ReadTime[] | undefined, sec: number): ReadTime[] {
  return [...(times ?? []), { at: new Date().toISOString(), sec }].slice(-KEPT_TIMES);
}

/** Beim Abgleich zweier Geräte: alle Zeiten beider Seiten, die neuesten bleiben. */
export function mergeReadTimes(a: ReadTime[] | undefined, b: ReadTime[] | undefined): { readTimes?: ReadTime[] } {
  const all = new Map([...(a ?? []), ...(b ?? [])].map((t) => [t.at, t]));
  if (all.size === 0) return {};
  return { readTimes: [...all.values()].sort((x, y) => x.at.localeCompare(y.at)).slice(-KEPT_TIMES) };
}

export function perMinute(units: number, sec: number): number {
  return Math.round((units / Math.max(1, sec)) * 60);
}
