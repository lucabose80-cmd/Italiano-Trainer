import type { LongListeningExercise, LongListeningQuestion } from '../data/longListeningBank';
import type { SpeakingTask } from '../data/speakingBank';
import type { WritingTask } from '../data/writingBank';
import type { CefrLevel, ReadingPassage } from '../types/italian';
import { shuffle } from './shuffle';

/**
 * Prüfungstexte mit austauschbaren Bausteinen.
 *
 * Ein Baustein hat die Form „italienisch | deutsch | name=Zusatz | …“. Zusätze halten zusammen,
 * was inhaltlich zusammengehört (etwa Problem und passende Lösung).
 *
 * Platzhalter in Texten:
 * - `{ort}`      gewählter Baustein (italienisch), `{^ort}` mit großem Anfangsbuchstaben
 * - `{ort.de}`   deutsche Fassung, `{ort.name}` Zusatz
 * - `{ort!}`     ein anderer Baustein, der im Text verworfen wird und als falsche Antwort erscheint
 * - `{F}`, `{F2}`, `{M}`, `{M2}`, `{C}`  weibliche und männliche Vornamen, Nachname
 */
export interface FrameQuestion {
  slot: string;
  q: string;
}

interface FrameBase {
  id: string;
  level: CefrLevel;
  slots: Record<string, string[]>;
}

export interface ListeningFrame extends FrameBase {
  titleDe: string;
  situationDe: string;
  /** „A|Sprecher|Text“; A und B sind die beiden Stimmen. */
  lines: string[];
  questions: FrameQuestion[];
}

export interface ReadingFrame extends FrameBase {
  moduleId: string;
  title: string;
  genreDe: string;
  summaryDe: string;
  text: string;
  glossary: string[];
  questions: FrameQuestion[];
}

export interface WritingFrame extends FrameBase {
  titleDe: string;
  promptDe: string;
  words: [number, number];
  checklistDe: [string, string, string];
  phrases: string[];
  keywords: string[];
  sampleIt: string;
  sampleDe: string;
}

export interface SpeakingFrame extends FrameBase {
  kind: 'monologue' | 'roleplay';
  titleDe: string;
  promptDe: string;
  seconds: number;
  guideDe: string[];
  phrases: string[];
  checklistDe: [string, string, string];
  /** Frei sprechen: Musterantwort. */
  sampleIt?: string;
  sampleDe?: string;
  /**
   * Sechs Nachfragen zum Vortrag, davon kommen je zwei dran:
   * „Frage | Übersetzung | a=Musterantwort | d=Übersetzung“.
   */
  followUps?: string[];
  /** Rollenspiel: „Partner | Übersetzung | deine Aufgabe | Musterantwort“. */
  turns?: string[];
}

/** Zuordnungsaufgabe: Jede Anzeige passt zu genau einer Person im selben Vorrat. */
export interface MatchingAd {
  id: string;
  it: string;
  personDe: string;
}

/** Zuletzt gewählte Bausteine je Text, damit sich beim nächsten Mal alles ändert. */
export type FramePicks = Record<string, number>;
type Random = () => number;

const NAMES = {
  F: ['Anna', 'Giulia', 'Marta', 'Chiara', 'Elena', 'Paola', 'Silvia', 'Laura'],
  M: ['Luca', 'Marco', 'Davide', 'Paolo', 'Matteo', 'Stefano', 'Fabio', 'Pietro'],
  C: ['Rossi', 'Bianchi', 'Ferri', 'Conti', 'Galli', 'Moretti'],
};

interface Piece {
  it: string;
  de: string;
  extra: Record<string, string>;
}

function split(text: string): string[] {
  return text.split('|').map((p) => p.trim());
}

function parsePiece(raw: string): Piece {
  const [it, de = '', ...rest] = split(raw);
  const extra: Record<string, string> = {};
  for (const part of rest) {
    const eq = part.indexOf('=');
    extra[part.slice(0, eq).trim()] = part.slice(eq + 1).trim();
  }
  return { it, de, extra };
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export interface FilledFrame {
  picks: FramePicks;
  fill: (template: string) => string;
  ask: (questions: FrameQuestion[]) => LongListeningQuestion[];
}

/** Wählt die Bausteine; `previous` schließt je Stelle den zuletzt benutzten aus. */
export function fillFrame(frame: FrameBase, previous: FramePicks | undefined, random: Random): FilledFrame {
  const picks: FramePicks = {};
  const pieces: Record<string, Piece[]> = {};
  const chosen: Record<string, Piece> = {};
  const decoys: Record<string, Piece> = {};
  for (const [slot, raws] of Object.entries(frame.slots)) {
    pieces[slot] = raws.map(parsePiece);
    const candidates = raws.map((_, i) => i).filter((i) => raws.length === 1 || i !== previous?.[slot]);
    const index = candidates[Math.floor(random() * candidates.length)];
    picks[slot] = index;
    chosen[slot] = pieces[slot][index];
    decoys[slot] = shuffle(pieces[slot].filter((_, i) => i !== index), random)[0];
  }
  const women = shuffle(NAMES.F, random);
  const men = shuffle(NAMES.M, random);
  const fixed: Record<string, string> = {
    F: women[0],
    F2: women[1],
    M: men[0],
    M2: men[1],
    C: shuffle(NAMES.C, random)[0],
  };
  const usedDecoys = new Set<string>();

  const fill = (template: string): string =>
    template.replace(/\{(\^?)(\w+)(!?)(?:\.(\w+))?\}/g, (whole, upper: string, name: string, decoy: string, field?: string) => {
      if (fixed[name] && !chosen[name]) return fixed[name];
      const piece = decoy ? decoys[name] : chosen[name];
      const value = !piece ? undefined : !field || field === 'it' ? piece.it : field === 'de' ? piece.de : piece.extra[field];
      if (value === undefined) throw new Error(`${frame.id}: ${whole} fehlt`);
      if (decoy) usedDecoys.add(name);
      const text = fill(value);
      return upper ? capitalize(text) : text;
    });

  const ask = (questions: FrameQuestion[]): LongListeningQuestion[] =>
    questions.map(({ slot, q }) => {
      const answer = chosen[slot];
      const others = shuffle(pieces[slot].filter((p) => p !== answer && p !== decoys[slot]), random);
      const wrong = usedDecoys.has(slot) ? [decoys[slot], ...others] : shuffle([decoys[slot], ...others], random);
      return {
        questionDe: fill(q),
        choices: shuffle([answer, ...wrong.slice(0, 2)].map((p) => fill(p.de)), random),
        answer: fill(answer.de),
        explanationDe: `„${fill(answer.it)}“`,
      };
    });

  return { picks, fill, ask };
}

export interface Generated<T> {
  item: T;
  picks: FramePicks;
}

/** Kennung für einmalige Aufgaben; `gen-` hält sie aus dem dauerhaften Lernstand heraus. */
function freshId(kind: string, frameId: string, random: Random): string {
  return `gen-${kind}-${frameId}-${Math.floor(random() * 2 ** 32).toString(36)}`;
}

export function buildListening(
  frame: ListeningFrame,
  previous?: FramePicks,
  random: Random = Math.random,
): Generated<LongListeningExercise> {
  const { picks, fill, ask } = fillFrame(frame, previous, random);
  const lines = frame.lines.map((line) => {
    const [voice, speaker, it] = split(fill(line));
    return { voice: voice as 'A' | 'B', speaker, it };
  });
  return {
    picks,
    item: {
      id: freshId('ll', frame.id, random),
      level: frame.level,
      titleDe: fill(frame.titleDe),
      situationDe: fill(frame.situationDe),
      lines,
      questions: ask(frame.questions),
    },
  };
}

export function buildReading(
  frame: ReadingFrame,
  previous?: FramePicks,
  random: Random = Math.random,
): Generated<ReadingPassage> {
  const { picks, fill, ask } = fillFrame(frame, previous, random);
  const id = freshId('rx', frame.id, random);
  const textIt = fill(frame.text);
  return {
    picks,
    item: {
      id,
      moduleId: frame.moduleId,
      level: frame.level,
      title: fill(frame.title),
      genreDe: frame.genreDe,
      textIt,
      summaryDe: fill(frame.summaryDe),
      glossary: frame.glossary.map(split).map(([it, de]) => ({ it, de })),
      questions: ask(frame.questions).map((q, i) => ({ id: `${id}-${i + 1}`, ...q })),
      examLength: true,
    },
  };
}

export function buildWriting(
  frame: WritingFrame,
  previous?: FramePicks,
  random: Random = Math.random,
): Generated<WritingTask> {
  const { picks, fill } = fillFrame(frame, previous, random);
  return {
    picks,
    item: {
      id: freshId('wx', frame.id, random),
      level: frame.level,
      examLength: true,
      titleDe: fill(frame.titleDe),
      promptDe: `${fill(frame.promptDe)} (${frame.words[0]} bis ${frame.words[1]} Wörter)`,
      minWords: frame.words[0],
      maxWords: frame.words[1],
      checklistDe: frame.checklistDe.map(fill) as [string, string, string],
      helpfulPhrases: frame.phrases.map((p) => split(fill(p))).map(([it, de]) => ({ it, de })),
      expectedKeywords: frame.keywords.map(fill),
      sampleIt: fill(frame.sampleIt),
      sampleDe: fill(frame.sampleDe),
    },
  };
}

export function buildSpeaking(
  frame: SpeakingFrame,
  previous?: FramePicks,
  random: Random = Math.random,
): Generated<SpeakingTask> {
  const { followUps } = frame;
  const slots = followUps ? { ...frame.slots, n1: followUps.slice(0, 3), n2: followUps.slice(3) } : frame.slots;
  const { picks, fill } = fillFrame({ ...frame, slots }, previous, random);
  const extraGuide = followUps ? ['Nachfrage: {n1} ({n1.de})', 'Nachfrage: {n2} ({n2.de})'] : [];
  const withAnswers = (sample: string | undefined, field: string) =>
    sample && fill(followUps ? `${sample} {n1.${field}} {n2.${field}}` : sample);
  return {
    picks,
    item: {
      id: freshId('sp', frame.id, random),
      level: frame.level,
      kind: frame.kind,
      titleDe: fill(frame.titleDe),
      promptDe: fill(frame.promptDe),
      seconds: frame.seconds,
      guideDe: [...frame.guideDe, ...extraGuide].map(fill),
      helpfulPhrases: frame.phrases.map((p) => split(fill(p))).map(([it, de]) => ({ it, de })),
      checklistDe: frame.checklistDe,
      sampleIt: withAnswers(frame.sampleIt, 'a'),
      sampleDe: withAnswers(frame.sampleDe, 'd'),
      turns: frame.turns?.map((t) => {
        const [partnerIt, partnerDe, yourTaskDe, sampleIt] = split(fill(t));
        return { partnerIt, partnerDe, yourTaskDe, sampleIt };
      }),
    },
  };
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

/** Baut aus dem Anzeigenvorrat eine Zuordnung mit zwei überzähligen Anzeigen. */
export function buildMatching(
  level: CefrLevel,
  ads: MatchingAd[],
  random: Random = Math.random,
): ReadingPassage {
  const shown = shuffle(ads, random);
  const persons = shuffle(shown, random).slice(0, Math.max(1, shown.length - 2));
  const letters = LETTERS.slice(0, shown.length);
  const id = freshId('rx', `zuordnung-${level}`, random);
  return {
    id,
    moduleId: level === 'A1' ? 'a1-begrussung' : level === 'A2' ? 'a2-vergangenheit' : 'b1-arbeit-gastronomie',
    level,
    title: 'Annunci e avvisi',
    genreDe: 'Zuordnung',
    textIt: shown.map((ad, i) => `${letters[i]} – ${ad.it}`).join('\n\n'),
    summaryDe: 'Lies die Anzeigen und ordne jeder Person die passende zu. Zwei Anzeigen bleiben übrig.',
    glossary: [],
    questions: persons.map((ad, i) => ({
      id: `${id}-${i + 1}`,
      questionDe: ad.personDe,
      choices: letters,
      answer: letters[shown.indexOf(ad)],
      explanationDe: `„${ad.it.split(/[.:!?]/)[0]}“`,
    })),
    examLength: true,
    task: 'matching',
  };
}
