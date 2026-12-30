import { DIALOGUE_BANK } from '../data/dialogueBank';
import { GRAMMAR_BANK } from '../data/grammarBank';
import { getVerbForm, getVerbPersons, VERB_BANK } from '../data/verbBank';
import { VOCAB_BANK } from '../data/vocabBank';
import { VerbTense } from '../types/italian';
import { evaluateItalianAnswer, normalizeItalian, stripAccents } from './italianEvaluator';

export interface TypedResult {
  correct: boolean;
  /** Hinweis auf die richtige Schreibweise, wenn ein kleiner Fehler verziehen wurde. */
  hint?: string;
  /** Unklar, ob vertippt oder nicht gewusst: Die Person entscheidet selbst. */
  ask?: TypoQuestion;
}

export interface TypoQuestion {
  /** Die Antwort, die wahrscheinlich gemeint war. */
  meant: string;
  /** Das getippte Wort, wenn es selbst ein anderes italienisches Wort ist. */
  otherWord?: string;
}

const TENSES: VerbTense[] = [
  'presente',
  'passatoProssimo',
  'imperfetto',
  'futuro',
  'condizionale',
  'imperativo',
  'trapassatoProssimo',
  'congiuntivoPresente',
  'condizionalePassato',
  'congiuntivoImperfetto',
  'passatoRemoto',
];

/** Häufige Wörter, die sich nur durch einen Doppelkonsonanten oder Akzent von einem anderen unterscheiden. */
const LOOKALIKES = `
  ala alla ano anno bela bella beve bevve cade cadde camino cammino capello cappello capelli cappelli
  caro carro casa cassa case casse copia coppia da dà dona donna dita ditta eco ecco fato fatto fata fatta
  fumo fummo la là lego leggo li lì mese messe meta metà moto motto ne né nono nonno nona nonna note notte
  pala palla pani panni papa papà pena penna pene penne pero però polo pollo pope poppe pesca pescò rosa rossa
  rose rosse sano sanno sera serra sete sette se sé si sì sono sonno te tè tono tonno tuta tutta tuto tutto
  vale valle vano vanno vene venne vile ville e è
`;

let lexicon: Set<string> | null = null;

/** Alle Wörter und Verbformen, die in der App vorkommen, auch die falschen Auswahlantworten der Übungen. */
function getLexicon(): Set<string> {
  if (lexicon) return lexicon;
  const texts = [
    LOOKALIKES,
    ...VOCAB_BANK.flatMap((v) => [v.it.replace(/[()]/g, ' '), v.exampleIt]),
    ...DIALOGUE_BANK.flatMap((d) => [d.speakerLineIt, ...d.acceptedReplies, ...d.distractors]),
    ...GRAMMAR_BANK.flatMap((g) => [
      ...g.examples.map((e) => e.it),
      ...g.drills.flatMap((d) => [d.answer, ...(d.choices ?? [])]),
    ]),
    ...VERB_BANK.flatMap((v) => [
      v.infinitive,
      v.gerundio,
      ...TENSES.flatMap((t) => getVerbPersons(v, t).map((p) => getVerbForm(v, t, p))),
    ]),
  ];
  lexicon = new Set(texts.flatMap((t) => normalizeItalian(t).split(' ')));
  return lexicon;
}

const isVowel = (ch: string | undefined) => ch !== undefined && 'aeiou'.includes(ch);

/** „cappuccino“ und „capucino“ werden gleich; doppelte Vokale (zii, idee) sind Formen und bleiben. */
export const collapseDoubles = (word: string) => word.replace(/([^aeiou\W\d_])\1+/g, '$1');

/** Genau ein Buchstabe falsch, zu viel, vergessen oder mit dem Nachbarn vertauscht. */
export function isOneSlip(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i += 1;
  const restA = a.slice(i);
  const restB = b.slice(i);
  if (a.length !== b.length) {
    return a.length > b.length ? restA.slice(1) === restB : restA === restB.slice(1);
  }
  return (
    restA.slice(1) === restB.slice(1) ||
    (restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2))
  );
}

/** Die Endung trägt Geschlecht, Zahl und Person. Ein Fehler dort ist kein Tippfehler. */
function changesEnding(typed: string, answer: string, formMatters: boolean): boolean {
  if (typed.at(-1) !== answer.at(-1)) return true;
  if (!formMatters || typed.length !== answer.length) return false;
  return [2, 3].some((n) => {
    const a = typed.at(-n);
    const b = answer.at(-n);
    return a !== b && isVowel(a) && isVowel(b);
  });
}

type WordMatch = 'same' | 'accent' | 'double' | 'slip' | 'wrong';

function compareWords(typed: string, answer: string, formMatters: boolean): WordMatch {
  if (typed === answer) return 'same';
  const a = stripAccents(typed);
  const b = stripAccents(answer);
  if (a === b) return 'accent';
  if (collapseDoubles(a) === collapseDoubles(b)) return 'double';
  if (b.length >= 4 && isOneSlip(a, b) && !changesEnding(a, b, formMatters) && !getLexicon().has(typed)) {
    return 'slip';
  }
  return 'wrong';
}

function compareAnswer(input: string, answer: string, formMatters: boolean): TypedResult {
  const typedWords = input.split(' ');
  const answerWords = normalizeItalian(answer).split(' ');

  if (typedWords.length !== answerWords.length) {
    // Nur Leerzeichen oder Apostroph verrutscht: „perfavore“, „l acqua“.
    const squash = (words: string[]) => stripAccents(words.join('')).replace(/'/g, '');
    const same = !formMatters && squash(typedWords) === squash(answerWords);
    return same ? { correct: false, ask: { meant: answer } } : { correct: false };
  }

  const matches = typedWords.map((w, i) => compareWords(w, answerWords[i], formMatters));
  const slips = matches.filter((m) => m === 'slip').length;
  if (matches.includes('wrong') || slips > (answerWords.length >= 5 ? 2 : 1)) return { correct: false };

  // „casa“ statt „cassa“ ist ein anderes Wort. Beim Akzent klärt das in Sätzen der Zusammenhang.
  const otherWord = typedWords.find(
    (w, i) =>
      (matches[i] === 'double' || (matches[i] === 'accent' && typedWords.length === 1)) &&
      getLexicon().has(w),
  );
  if (otherWord || slips > 0) return { correct: false, ask: { meant: answer, otherWord } };

  const what = [
    matches.includes('double') && 'die Doppelbuchstaben',
    matches.includes('accent') && 'den Akzent',
  ].filter(Boolean);
  return { correct: true, hint: `Fast perfekt! Achte auf ${what.join(' und ')}: „${answer}“` };
}

/**
 * Prüft eine getippte Antwort mit Spielraum. Akzente und Doppelkonsonanten werden verziehen;
 * bei anderen kleinen Abweichungen fragt die App nach. Antworten aus Auswahl oder Bausteinen
 * gehören weiter in evaluateItalianAnswer, dort kann man sich nicht vertippen.
 *
 * @param formMatters Grammatik und Konjugation: Auch Vokale kurz vor dem Wortende zählen zur Form.
 */
export function evaluateTypedAnswer(
  input: string,
  acceptedAnswers: string[],
  { formMatters = false }: { formMatters?: boolean } = {},
): TypedResult {
  const exact = evaluateItalianAnswer(input, acceptedAnswers);
  if (!exact.normalizedInput || (exact.correct && !exact.accentWarning)) {
    return { correct: exact.correct };
  }
  const results = acceptedAnswers.map((ans) => compareAnswer(exact.normalizedInput, ans, formMatters));
  return results.find((r) => r.correct) ?? results.find((r) => r.ask) ?? { correct: false };
}
