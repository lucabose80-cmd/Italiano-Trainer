import { CefrLevel, RegisterType, TrackId, VocabItem } from '../types/italian';

export type VocabTuple = [
  id: string,
  it: string,
  de: string,
  exampleIt: string,
  exampleDe: string,
  register?: RegisterType,
  tip?: string,
  isPhrase?: boolean,
  breakdown?: string,
];

export function mkVocab(
  level: CefrLevel,
  moduleId: string,
  track: TrackId,
  category: string,
  rows: VocabTuple[],
): VocabItem[] {
  return rows.map(([id, it, de, exampleIt, exampleDe, register = 'neutral', tip, isPhrase, breakdown]) => ({
    id,
    moduleId,
    level,
    track,
    category,
    it,
    de,
    register,
    exampleIt,
    exampleDe,
    ...(tip ? { tip } : {}),
    ...(isPhrase ? { isPhrase } : {}),
    ...(breakdown ? { breakdown } : {}),
  }));
}
