import { analyse, Analysis, isKnownWord } from './lexicon';

export interface Token {
  /** Klein geschrieben, gerader Apostroph. */
  word: string;
  /** So wie getippt. */
  text: string;
  start: number;
  end: number;
  analyses: Analysis[];
  known: boolean;
  /** Satzzeichen vor dem Wort trennen Satzteile. */
  breakBefore: boolean;
  isName: boolean;
}

export function tokenize(text: string): Token[] {
  const plain = text.replace(/[’`´‘]/g, "'");
  const tokens: Token[] = [];
  let lastEnd = 0;
  for (const match of plain.matchAll(/\d+(?:[.,:]\d+)*|\p{L}+(?:-\p{L}+)*'?/gu)) {
    const raw = match[0];
    const start = match.index ?? 0;
    const word = raw.toLowerCase();
    const between = plain.slice(lastEnd, start);
    const isStart = tokens.length === 0 || /[.!?]/.test(between);
    const known = isKnownWord(word);
    tokens.push({
      word,
      text: text.slice(start, start + raw.length),
      start,
      end: start + raw.length,
      analyses: analyse(word),
      known,
      breakBefore: tokens.length === 0 || /[.!?,;:–—]/.test(between),
      // Eigennamen stehen in keiner Liste, am Satzanfang wären es sonst alle Wörter.
      isName: /^\p{Lu}/u.test(raw) && !(isStart && known) && !/^(?:Lei|La|Le|Suo|Sua)$/.test(raw),
    });
    lastEnd = start + raw.length;
  }
  return tokens;
}

export const has = (t: Token | undefined, test: (a: Analysis) => boolean): boolean => !!t && t.analyses.some(test);
/** Nur diese eine Lesart: Dann ist ein Fehler sicher. */
export const only = (t: Token | undefined, test: (a: Analysis) => boolean): boolean =>
  !!t && t.analyses.length > 0 && t.analyses.every(test);
export const isFinite = (t: Token | undefined) => has(t, (a) => a.pos === 'V');
