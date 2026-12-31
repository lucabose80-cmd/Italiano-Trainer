import { GRAMMAR_BANK } from '../../data/grammarBank';
import { VOCAB_BANK } from '../../data/vocabBank';
import { GrammarCard, SessionExercise, SrsEntry, VocabItem } from '../../types/italian';
import { shuffle } from '../shuffle';
import { isItemKnown } from '../srsEngine';
import { findVocabItems } from '../wordKnowledge';

const PREFIX = 'own:';
const HELPER_COUNT = 3;
/** Eine Ausspracheregel lässt sich nicht mit einem geschriebenen Satz zeigen. */
const NOT_WRITABLE = new Set(['g-aussprache']);

export const getOwnSentenceKey = (card: GrammarCard) => `${PREFIX}${card.id}`;

/** Titel der Regel zu einem Schlüssel, für Listen und Anzeigen. */
export function getOwnSentenceTitle(srsKey: string): string | undefined {
  return srsKey.startsWith(PREFIX) ? GRAMMAR_BANK.find((g) => getOwnSentenceKey(g) === srsKey)?.title : undefined;
}

/** Gut beherrscht: jede Aufgabe der Regel war dran und mindestens zwei Drittel sitzen. */
export function isRuleMastered(card: GrammarCard, srs: Record<string, SrsEntry>): boolean {
  if (NOT_WRITABLE.has(card.id) || card.drills.length === 0) return false;
  const entries = card.drills.map((d) => srs[`grammar:${d.id}`]);
  return entries.every((e) => e?.seen > 0) && entries.filter(isItemKnown).length * 3 >= entries.length * 2;
}

/** Beherrschte Regeln ohne eigenen Satz; was am längsten nicht geübt wurde, zuerst. */
export function getNewOwnSentenceCards(srs: Record<string, SrsEntry>, pool: GrammarCard[]): GrammarCard[] {
  const lastSeen = (g: GrammarCard) => g.drills.map((d) => srs[`grammar:${d.id}`].lastSeenAt).sort().at(-1)!;
  return pool
    .filter((g) => !srs[getOwnSentenceKey(g)] && isRuleMastered(g, srs))
    .sort((a, b) => lastSeen(a).localeCompare(lastSeen(b)));
}

/** Zwei bis drei Wörter als Starthilfe: gelernte aus den Beispielen der Regel, sonst andere gelernte aus dem Modul. */
function pickHelpers(card: GrammarCard, srs: Record<string, SrsEntry>): { helpers: VocabItem[]; example: GrammarCard['examples'][number] } {
  const isLearned = (v: VocabItem) => srs[`vocab:${v.id}`]?.seen > 0;
  const isShort = (v: VocabItem) => !v.isPhrase && v.it.split(/\s+/).length <= 2;
  const options = shuffle(card.examples).map((example) => {
    const words = findVocabItems(example.it).filter(isShort);
    return { example, words, learned: words.filter(isLearned) };
  });
  const best = options.sort((a, b) => b.learned.length - a.learned.length || b.words.length - a.words.length)[0];
  const spare = shuffle(VOCAB_BANK.filter((v) => v.moduleId === card.moduleId && isShort(v) && isLearned(v)));
  const learned = [...new Set([...shuffle(best.learned), ...options.flatMap((o) => o.learned), ...spare])];
  const helpers = learned.length > 0 ? learned : best.words;
  return { helpers: helpers.slice(0, HELPER_COUNT), example: best.example };
}

export function makeOwnSentenceExercise(card: GrammarCard, srs: Record<string, SrsEntry>): SessionExercise {
  const { helpers, example } = pickHelpers(card, srs);
  return {
    id: `own-${card.id}`,
    srsKey: getOwnSentenceKey(card),
    moduleId: card.moduleId,
    level: card.level,
    kind: 'own_sentence',
    register: 'neutral',
    promptDe: `Bau einen eigenen Satz: ${card.title}`,
    answer: example.it,
    acceptedAnswers: [example.it],
    explanationDe: card.summary,
    formation: card.formation,
    exampleIt: example.it,
    exampleDe: example.de,
    ownSentence: { cardId: card.id, helpers },
  };
}
