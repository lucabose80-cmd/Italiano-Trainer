import { GRAMMAR_BANK } from '../data/grammarBank';
import { MODULES } from '../data/modules';
import { getVerbForm, getVerbPersons, VERB_BANK } from '../data/verbBank';
import { VOCAB_BANK } from '../data/vocabBank';
import { CefrLevel, GrammarCard, LevelFocus, SessionExercise, SrsEntry, VerbEntry, VerbTense, VocabItem } from '../types/italian';

/**
 * Welche Wörter und Verbformen schon eingeführt sind. Daran entscheidet sich, ob eine Aufgabe
 * drankommen darf oder welche Lernkarten ihr vorausgehen müssen.
 */

type Srs = Record<string, SrsEntry>;

const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2'];
const rank = (level: CefrLevel) => LEVELS.indexOf(level);

/** Etwas, das vor einer Aufgabe noch gelernt werden muss: ein Wort oder die Präsensformen eines Verbs. */
export type Need = { kind: 'vocab'; item: VocabItem } | { kind: 'verb'; verb: VerbEntry; item: VocabItem };

interface WordSource {
  item: VocabItem;
  /** Gesetzt, wenn die Form erst durch die Konjugationstabelle bekannt ist. */
  verb?: VerbEntry;
  /** Das Wort steht nur in einem längeren Ausdruck. */
  inPhrase?: boolean;
  /** Je kleiner, desto eher wird diese Quelle zum Einführen gewählt. */
  cost: number;
}

const ELISIONS: Record<string, string> = {
  c: 'ci', dov: 'dove', com: 'come', quell: 'quello', quest: 'questo', bell: 'bello', buon: 'buono',
  anch: 'anche', mezz: 'mezzo', cos: 'cosa', quant: 'quanto', d: 'di', l: 'il', un: 'una', po: 'po’',
};
/** Verschmolzene Präpositionen und Artikelformen, die auf ein gelerntes Grundwort zurückgehen. */
const BASE_FORMS: Record<string, string> = {
  lo: 'il', i: 'il', gli: 'il', le: 'la', uno: 'un', ed: 'e', ad: 'a',
  ...Object.fromEntries(
    Object.entries({
      a: 'al allo all alla ai agli alle',
      di: 'del dello dell della dei degli delle',
      da: 'dal dallo dall dalla dai dagli dalle',
      in: 'nel nello nell nella nei negli nelle',
      su: 'sul sullo sull sulla sui sugli sulle',
    }).flatMap(([base, forms]) => forms.split(' ').map((form) => [form, base])),
  ),
  quel: 'quello', quei: 'quello', quegli: 'quello', quelle: 'quello', quella: 'quello',
  bel: 'bello', bei: 'bello', begli: 'bello', buon: 'buono', gran: 'grande', san: 'santo',
  miei: 'mio', tuoi: 'tuo', suoi: 'suo', uomini: 'uomo', uova: 'uovo', dita: 'dito', braccia: 'braccio', paia: 'paio', centinaia: 'centinaio', miglior: 'migliore', peggior: 'peggiore', dottor: 'dottore',
};
/** Artikel und kurze Objektpronomen stehen bei jedem Wort dabei und erklären sich dort. */
const FREE = new Set(
  'il lo la l i gli le un uno una mi ti si ci vi li ne me te se ce ve glielo gliela glieli gliele gliene'.split(' '),
);

interface Token {
  text: string;
  /** Großgeschrieben: Eigennamen brauchen keine Lernkarte. */
  capital: boolean;
}

function tokenize(text: string): Token[] {
  return (text.replace(/['’]/g, '’ ').match(/[a-zà-ùA-ZÀ-Ù]+’?/g) ?? []).map((raw) => {
    const lower = raw.toLowerCase();
    const stem = lower.replace(/’$/, '');
    return {
      text: raw.endsWith('’') ? (ELISIONS[stem] ?? stem) : lower,
      capital: /^[A-ZÀ-Ù]/.test(raw),
    };
  });
}

function pluralForms(word: string): string[] {
  if (/[àèéìòù]$/.test(word)) return [];
  const stem = word.slice(0, -1);
  if (/[cg]a$/.test(word)) return [`${stem}he`, `${stem}hi`];
  if (/[cg]o$/.test(word)) return [`${stem}hi`, `${stem}i`];
  if (/[cg]ia$/.test(word)) return [`${stem.slice(0, -1)}e`, `${stem}e`];
  if (/io$/.test(word)) return [stem];
  if (word.endsWith('o')) return [`${stem}i`];
  if (word.endsWith('a')) return [`${stem}e`, `${stem}i`];
  if (word.endsWith('e')) return [`${stem}i`];
  if (word.endsWith('i')) return [`${stem}o`, `${stem}e`, `${stem}a`];
  return [];
}

function adjectiveForms(word: string): string[] {
  if (!word.endsWith('o')) {
    const superlative = word.endsWith('e') ? [`${word.slice(0, -1)}issimo`, `${word.slice(0, -1)}issima`] : [];
    return [...pluralForms(word), ...superlative];
  }
  const feminine = `${word.slice(0, -1)}a`;
  return [...pluralForms(word), feminine, ...pluralForms(feminine), `${word.slice(0, -1)}issimo`, `${word.slice(0, -1)}issima`];
}

const ARTICLES = new Set(['il', 'lo', 'la', 'l', 'i', 'gli', 'le', 'un', 'una', 'uno']);

const moduleOrder = new Map(MODULES.map((m, i) => [m.id, i]));
const sources = new Map<string, WordSource[]>();
const verbByInfinitive = new Map(VERB_BANK.map((v) => [v.infinitive, v]));

function addSource(form: string, source: WordSource) {
  sources.set(form, [...(sources.get(form) ?? []), source]);
}

const PARTICIPLE_ENDINGS = ['o', 'a', 'i', 'e'];
const TENSES: VerbTense[] = [
  'imperfetto', 'futuro', 'condizionale', 'imperativo', 'congiuntivoPresente', 'congiuntivoImperfetto', 'passatoRemoto',
];
const lastWord = (form: string) => form.split(' ').pop()!;

VOCAB_BANK.forEach((item, order) => {
  const base = rank(item.level) * 1000 + (moduleOrder.get(item.moduleId) ?? 99) * 10 + order / 10_000;
  const parts = item.it.replace(/\s*\([^)]*\)/g, '').split(/[/,]/);
  for (const part of parts) {
    const words = tokenize(part);
    // Ganze Sätze führen ihre Wörter zwar mit ein, ein eigener Eintrag geht aber vor.
    const hasArticle = ARTICLES.has(words[0]?.text);
    const inPhrase = words.length > (hasArticle ? 2 : 1) || Boolean(item.isPhrase);
    const cost = base + (inPhrase ? 5 : 0);
    words.forEach(({ text }) => addSource(text, { item, cost, inPhrase }));
    if (item.isPhrase || words.length === 0 || words.length > 3) continue;
    const isNoun = words.length > 1 && hasArticle;
    const forms = isNoun || words.length === 1 ? words.slice(isNoun ? 1 : 0) : [];
    const verb = verbByInfinitive.get(part.trim().toLowerCase().replace(/ (a|di)$/, ''));
    if (verb) {
      const seen = new Set<string>();
      const add = (form: string, needsTable: boolean) => {
        if (seen.has(form)) return;
        seen.add(form);
        addSource(form, needsTable ? { item, verb, cost: base + 1 } : { item, cost: base + 500 });
      };
      addSource(verb.infinitive.replace(/rsi$/, 'r'), { item, cost: base });
      getVerbPersons(verb, 'presente').forEach((p) => add(lastWord(getVerbForm(verb, 'presente', p)).toLowerCase(), true));
      const { participle } = verb.passatoProssimo;
      PARTICIPLE_ENDINGS.forEach((end) => add(participle.split('/')[0].slice(0, -1) + end, false));
      add(verb.gerundio.replace(/si$/, ''), false);
      TENSES.forEach((tense) =>
        getVerbPersons(verb, tense).forEach((p) => add(lastWord(getVerbForm(verb, tense, p)).toLowerCase(), false)),
      );
      continue;
    }
    for (const { text } of forms) {
      for (const form of (isNoun ? pluralForms : adjectiveForms)(text)) {
        if (form !== text) addSource(form, { item, cost: base + 2 });
      }
    }
  }
});
for (const list of sources.values()) list.sort((a, b) => a.cost - b.cost);

/** Mögliche Grundformen, von der genauesten zur allgemeinsten. */
function lookup(word: string): WordSource[] {
  const direct = sources.get(word) ?? [];
  const base = BASE_FORMS[word] ? (sources.get(BASE_FORMS[word]) ?? []) : [];
  if (direct.length + base.length > 0) return [...direct, ...base].sort((a, b) => a.cost - b.cost);
  // „aspettatemi“, „dimmi“: Aufforderung mit angehängtem Pronomen.
  const command = word.match(/^(.+(?:[aei]te|iamo|[aei]))(?:mi|ti|ci|vi|lo|la|li|le|ne|gli)$/);
  if (command && sources.has(command[1]) && word.length > 6) return sources.get(command[1])!;
  const infinitive = word.match(/^(.+[aei]r)(?:mi|ti|si|ci|vi|lo|la|li|le|ne|gli|glie(?:lo|la|li|le|ne)|[mtcv]e(?:lo|la|li|le|ne))$/);
  if (infinitive) return sources.get(`${infinitive[1]}e`) ?? sources.get(infinitive[1]) ?? [];
  // Zusammengesetzte Zahlen wie „ventitré“ bestehen aus gelernten Zahlen.
  const number = word.match(/^(vent|trent|quarant|cinquant|sessant|settant|ottant|novant|cent|duecent|mille|due|tre|quattro|cinque|sei|sette|otto|nove)/);
  if (number && /(uno|due|tr[eé]|quattro|cinque|sei|sette|otto|nove|cento|mila|anta|enta)$/.test(word)) {
    return sources.get('cento') ?? [];
  }
  return [];
}

/** Einzelne Vokabeln eines Satzes, für jedes Wort die passendste; ganze Ausdrücke bleiben außen vor. */
export function findVocabItems(text: string): VocabItem[] {
  const items = tokenize(text).flatMap(({ text: word }) => {
    if (FREE.has(word)) return [];
    const source = lookup(word).find((s) => !s.inPhrase);
    return source ? [source.item] : [];
  });
  return [...new Set(items)];
}

/** Kommt die Vokabel im Text vor, auch gebeugt? */
export function includesVocab(text: string, item: VocabItem): boolean {
  return tokenize(text).some(({ text: word }) => !FREE.has(word) && lookup(word).some((s) => s.item.id === item.id));
}

export class Knowledge {
  private vocab: Set<string>;
  private verbs: Set<string>;

  constructor(srs: Srs, private focus: LevelFocus) {
    this.vocab = new Set(Object.keys(srs).filter((k) => k.startsWith('vocab:')).map((k) => k.slice(6)));
    this.verbs = new Set(
      Object.keys(srs)
        .map((k) => k.match(/^verb(?:_intro)?:(.+):presente$/)?.[1])
        .filter((id): id is string => Boolean(id)),
    );
  }

  /** Wer eine höhere Stufe wählt, bringt die Stufen darunter mit. */
  private assumed(level: CefrLevel): boolean {
    return this.focus !== 'ALL' && rank(level) < rank(this.focus);
  }

  hasWord(item: VocabItem): boolean {
    return this.assumed(item.level) || this.vocab.has(item.id);
  }

  hasForms(verb: VerbEntry, item: VocabItem): boolean {
    return this.assumed(item.level) || this.verbs.has(verb.id);
  }

  learn(need: Need): void {
    if (need.kind === 'vocab') this.vocab.add(need.item.id);
    else this.verbs.add(need.verb.id);
  }

  learnWord(id: string): void {
    this.vocab.add(id);
  }

  learnForms(verbId: string): void {
    this.verbs.add(verbId);
  }

  covers({ item, verb }: WordSource): boolean {
    return verb ? this.hasForms(verb, item) : this.hasWord(item);
  }
}

export interface Requirement {
  /** Wörter, die zum Verstehen und Lösen nötig sind. */
  texts: string[];
  /** Antwortmöglichkeiten; hier zählen nur echte Wörter bis zur eigenen Stufe. */
  choices?: string[];
  /** Was die zugehörige Regelkarte selbst zeigt. */
  taught?: string[];
  level: CefrLevel;
}

export interface Missing {
  needs: Need[];
  /** Wörter, die in keiner Vokabelliste stehen. */
  unlisted: string[];
}

/** Hier geht es nur um den Klang; die Beispielwörter müssen dafür nicht bekannt sein. */
const SOUND_ONLY = 'g-aussprache';

const drillIndex = new Map(GRAMMAR_BANK.flatMap((card) => card.drills.map((drill) => [drill.id, { card, drill }])));

/** Was die Regelkarte selbst zeigt: Tabelle, Bildung und die italienischen Zitate in der Regel. */
function getTaughtForms(card: GrammarCard): string[] {
  return [
    card.formation,
    ...(card.table ?? []).flatMap((row) => [row.pronoun, row.form]),
    ...(card.ruleDe.match(/„[^“]*“/g) ?? []),
  ];
}

export function getDrillRequirement(card: GrammarCard, drill: GrammarCard['drills'][number]): Requirement | null {
  if (card.id === SOUND_ONLY) return null;
  return {
    texts: [drill.sentenceIt ?? '', drill.answer],
    choices: drill.choices,
    taught: getTaughtForms(card),
    level: card.level,
  };
}

/** Welche Wörter eine Aufgabe voraussetzt; null, wenn sie nichts voraussetzt. */
export function getRequirement(ex: SessionExercise): Requirement | null {
  if (ex.srsKey.startsWith('grammar:')) {
    const found = drillIndex.get(ex.srsKey.slice(8));
    return found ? getDrillRequirement(found.card, found.drill) : null;
  }
  switch (ex.kind) {
    case 'dialogue_reply':
      return { texts: [ex.promptIt ?? '', ex.answer], choices: ex.choices, level: ex.level };
    case 'reading_comprehension':
      return { texts: [ex.promptIt ?? ''], level: ex.level };
    case 'listening':
      return { texts: [ex.speakText ?? '', ...(ex.spokenLines ?? []).map((l) => l.it)], level: ex.level };
    default:
      return null;
  }
}

export function findMissing(req: Requirement, known: Knowledge): Missing {
  const taught = new Set((req.taught ?? []).flatMap((t) => tokenize(t).map((x) => x.text)));
  const needs = new Map<string, Need>();
  const unlisted = new Set<string>();

  const check = ({ text, capital }: Token, isChoice: boolean) => {
    if (FREE.has(text) || taught.has(text)) return;
    const options = lookup(text);
    if (options.some((o) => known.covers(o))) return;
    const usable = isChoice
      ? options.filter((o) => !o.verb && rank(o.item.level) <= rank(req.level))
      : // Ein Ausdruck aus einer höheren Stufe wäre als Lernkarte für ein einzelnes Wort zu viel.
        options.filter((o) => !o.inPhrase || rank(o.item.level) <= rank(req.level));
    if (usable.length === 0) {
      if (!isChoice && !capital) unlisted.add(text);
      return;
    }
    if (isChoice && options[0].verb) return;
    const { item, verb } = usable[0];
    if (!known.hasWord(item)) needs.set(item.id, { kind: 'vocab', item });
    if (verb) needs.set(`${verb.id}+`, { kind: 'verb', verb, item });
  };

  req.texts.flatMap(tokenize).forEach((t) => check(t, false));
  (req.choices ?? []).flatMap(tokenize).forEach((t) => check(t, true));
  return { needs: [...needs.values()], unlisted: [...unlisted] };
}
