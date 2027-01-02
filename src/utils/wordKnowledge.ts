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

/**
 * Eine Zeitform mit den Regelkarten, die ihre Bildung erklären. Die erste Karte wird gezeigt,
 * wenn die Form noch fehlt; jede davon und jede geübte Verbtabelle der Zeitform macht sie bekannt.
 */
export interface TenseUnit {
  id: string;
  name: string;
  cards: string[];
  tense?: VerbTense;
  /** Beim Passato prossimo zählen avere und essere getrennt. */
  aux?: 'avere' | 'essere';
}

const UNITS = {
  ppAvere: { name: 'Passato prossimo mit avere', cards: ['g-passato-avere'], tense: 'passatoProssimo', aux: 'avere' },
  ppEssere: { name: 'Passato prossimo mit essere', cards: ['g-passato-essere'], tense: 'passatoProssimo', aux: 'essere' },
  imperfetto: { name: 'Imperfetto', cards: ['g-imperfetto'], tense: 'imperfetto' },
  futuro: { name: 'Futuro semplice', cards: ['g-futuro'], tense: 'futuro' },
  condizionale: { name: 'Condizionale', cards: ['g-condizionale'], tense: 'condizionale' },
  imperativo: { name: 'Imperativo', cards: ['g-imperativo-pronomen', 'g-imperativo'], tense: 'imperativo' },
  gerundio: { name: 'Gerundio', cards: ['g-stare-per', 'g-gerundio'] },
  trapassato: { name: 'Trapassato prossimo', cards: ['g-trapassato'], tense: 'trapassatoProssimo' },
  congPresente: { name: 'Congiuntivo presente', cards: ['g-congiuntivo-pres'], tense: 'congiuntivoPresente' },
  congPassato: { name: 'Congiuntivo passato', cards: ['g-congiuntivo-passato', 'g-cong-passato'] },
  condPassato: { name: 'Condizionale passato', cards: ['g-condizionale-passato'], tense: 'condizionalePassato' },
  congImperfetto: { name: 'Congiuntivo imperfetto', cards: ['g-periodo-1-2', 'g-cong-imperfetto'], tense: 'congiuntivoImperfetto' },
  congTrapassato: { name: 'Congiuntivo trapassato', cards: ['g-periodo-3'] },
  futuroAnteriore: { name: 'Futuro anteriore', cards: ['g-zeitenfolge-nebensatz', 'g-futuro-anteriore'] },
  passatoRemoto: { name: 'Passato remoto', cards: ['g-passato-remoto'], tense: 'passatoRemoto' },
} satisfies Record<string, Omit<TenseUnit, 'id'>>;
type UnitId = keyof typeof UNITS;

export const TENSE_UNITS = Object.fromEntries(
  Object.entries(UNITS).map(([id, unit]) => [id, { id, ...unit }]),
) as Record<UnitId, TenseUnit>;

const cardById = new Map(GRAMMAR_BANK.map((card) => [card.id, card]));
export const getUnitCard = (unit: TenseUnit): GrammarCard => cardById.get(unit.cards[0])!;

/** Etwas, das vor einer Aufgabe noch gelernt werden muss: ein Wort, die Präsensformen eines Verbs oder eine Zeitform. */
export type Need =
  | { kind: 'vocab'; item: VocabItem }
  | { kind: 'verb'; verb: VerbEntry; item: VocabItem }
  | { kind: 'tense'; unit: TenseUnit };

interface WordSource {
  item: VocabItem;
  /** Gesetzt, wenn die Form erst durch die Konjugationstabelle bekannt ist. */
  verb?: VerbEntry;
  /** Gesetzt, wenn die Form erst durch die Regel zu dieser Zeitform bekannt ist. */
  unit?: TenseUnit;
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
const TENSES: [VerbTense, UnitId][] = [
  ['imperfetto', 'imperfetto'],
  ['futuro', 'futuro'],
  ['condizionale', 'condizionale'],
  ['imperativo', 'imperativo'],
  ['congiuntivoPresente', 'congPresente'],
  ['congiuntivoImperfetto', 'congImperfetto'],
  ['passatoRemoto', 'passatoRemoto'],
];
const lastWord = (form: string) => form.split(' ').pop()!;
const participleForms = (verb: VerbEntry) =>
  PARTICIPLE_ENDINGS.map((end) => verb.passatoProssimo.participle.split('/')[0].slice(0, -1) + end);

/** Hilfsverb in einer dieser Zeitformen + Partizip ergibt eine eigene Zeitform. */
const COMPOUNDS: [VerbTense, UnitId][] = [
  ['imperfetto', 'trapassato'],
  ['condizionale', 'condPassato'],
  ['congiuntivoPresente', 'congPassato'],
  ['congiuntivoImperfetto', 'congTrapassato'],
  ['futuro', 'futuroAnteriore'],
];
const auxiliaries = new Map<string, { aux: 'avere' | 'essere'; unit: TenseUnit }>();
for (const verb of VERB_BANK.filter((v) => v.infinitive === 'avere' || v.infinitive === 'essere')) {
  const aux = verb.infinitive as 'avere' | 'essere';
  const present = getVerbPersons(verb, 'presente').map((p) => getVerbForm(verb, 'presente', p));
  present.forEach((form) => auxiliaries.set(form, { aux, unit: TENSE_UNITS[aux === 'avere' ? 'ppAvere' : 'ppEssere'] }));
  COMPOUNDS.forEach(([tense, id]) =>
    getVerbPersons(verb, tense)
      .map((p) => lastWord(getVerbForm(verb, tense, p)).toLowerCase())
      .filter((form) => !present.includes(form))
      .forEach((form) => auxiliaries.set(form, { aux, unit: TENSE_UNITS[id] })),
  );
}
const participles = new Set(VERB_BANK.flatMap(participleForms));
/** Nur Partizipien von Verben mit essere; „era chiuso“ ist dagegen ein Zustand oder Passiv. */
const essereParticiples = new Set(VERB_BANK.filter((v) => v.passatoProssimo.aux === 'essere').flatMap(participleForms));
const BETWEEN = new Set('non già mai ancora sempre appena anche più sicuramente veramente davvero'.split(' '));

function findCompounds(tokens: Token[]): TenseUnit[] {
  return tokens.flatMap(({ text }, i) => {
    const found = auxiliaries.get(text);
    if (!found) return [];
    let next = i + 1;
    while (BETWEEN.has(tokens[next]?.text)) next += 1;
    const pool = found.aux === 'avere' ? participles : essereParticiples;
    // „Sono nato a …“ lernt man in A1 als feste Wendung.
    if (tokens[next]?.text.startsWith('nat') && found.unit.id === 'ppEssere') return [];
    return pool.has(tokens[next]?.text) ? [found.unit] : [];
  });
}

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
      const present = new Set<string>();
      addSource(verb.infinitive.replace(/rsi$/, 'r'), { item, cost: base });
      getVerbPersons(verb, 'presente').forEach((p) => present.add(lastWord(getVerbForm(verb, 'presente', p)).toLowerCase()));
      present.forEach((form) => addSource(form, { item, verb, cost: base + 1 }));
      // Gleicht eine Form dem Präsens („mangiate!“), reicht das Präsens. Gehört sie zu mehreren
      // Zeitformen („abbia“), genügt eine davon.
      const seen = new Set<string>();
      let order = 0;
      const add = (form: string, id: UnitId) => {
        if (present.has(form) || seen.has(`${form}|${id}`)) return;
        seen.add(`${form}|${id}`);
        // „voglia“ kommt fast nur als Nomen vor („ho voglia di“).
        addSource(form, { item, unit: form === 'voglia' ? undefined : TENSE_UNITS[id], cost: base + 500 + (order += 0.01) });
      };
      participleForms(verb).forEach((form) => add(form, verb.passatoProssimo.aux === 'avere' ? 'ppAvere' : 'ppEssere'));
      add(verb.gerundio.replace(/si$/, ''), 'gerundio');
      TENSES.forEach(([tense, id]) =>
        getVerbPersons(verb, tense).forEach((p) => add(lastWord(getVerbForm(verb, tense, p)).toLowerCase(), id)),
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

export interface TextWord {
  /** So steht das Wort im Text, klein geschrieben. */
  word: string;
  item: VocabItem;
}

/** Wörter eines Satzes mit ihrer Vokabel, jede Vokabel einmal und ohne ganze Ausdrücke. */
export function findTextWords(text: string): TextWord[] {
  const seen = new Set<string>();
  return tokenize(text).flatMap(({ text: word }) => {
    if (FREE.has(word) || ARTICLES.has(word)) return [];
    const item = lookup(word).find((s) => !s.inPhrase)?.item;
    if (!item || seen.has(item.id)) return [];
    seen.add(item.id);
    return [{ word, item }];
  });
}

/** Kommt die Vokabel im Text vor, auch gebeugt? */
export function includesVocab(text: string, item: VocabItem): boolean {
  return tokenize(text).some(({ text: word }) => !FREE.has(word) && lookup(word).some((s) => s.item.id === item.id));
}

const verbById = new Map(VERB_BANK.map((v) => [v.id, v]));
/** Zeitformen je Regelkarte, auch über die Kennung ihrer Aufgaben erreichbar. */
const unitsByCard = new Map<string, TenseUnit[]>();
for (const unit of Object.values(TENSE_UNITS)) {
  for (const cardId of unit.cards) {
    for (const key of [cardId, ...cardById.get(cardId)!.drills.map((d) => d.id)]) {
      unitsByCard.set(key, [...(unitsByCard.get(key) ?? []), unit]);
    }
  }
}

export class Knowledge {
  private vocab: Set<string>;
  private verbs: Set<string>;
  private units: Set<string>;

  constructor(srs: Srs, private focus: LevelFocus) {
    this.vocab = new Set(Object.keys(srs).filter((k) => k.startsWith('vocab:')).map((k) => k.slice(6)));
    this.verbs = new Set(
      Object.keys(srs)
        .map((k) => k.match(/^verb(?:_intro)?:(.+):presente$/)?.[1])
        .filter((id): id is string => Boolean(id)),
    );
    this.units = new Set();
    Object.keys(srs).forEach((key) => this.learnKey(key));
  }

  /** Eine Regelkarte, eine Aufgabe dazu oder eine Verbtabelle macht ihre Zeitform bekannt. */
  learnKey(key: string): void {
    unitsByCard.get(key.match(/^grammar(?:_intro)?:(.+)$/)?.[1] ?? '')?.forEach((unit) => this.units.add(unit.id));
    const table = key.match(/^verb(?:_intro)?:(.+):(\w+)$/);
    if (!table) return;
    const aux = verbById.get(table[1])?.passatoProssimo.aux;
    Object.values(TENSE_UNITS)
      .filter((unit) => unit.tense === table[2] && (!unit.aux || unit.aux === aux))
      .forEach((unit) => this.units.add(unit.id));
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

  hasUnit(unit: TenseUnit): boolean {
    return this.assumed(getUnitCard(unit).level) || this.units.has(unit.id);
  }

  learn(need: Need): void {
    if (need.kind === 'vocab') this.vocab.add(need.item.id);
    else if (need.kind === 'verb') this.verbs.add(need.verb.id);
    else this.units.add(need.unit.id);
  }

  learnWord(id: string): void {
    this.vocab.add(id);
  }

  learnForms(verbId: string): void {
    this.verbs.add(verbId);
  }

  covers({ item, verb, unit }: WordSource): boolean {
    if (unit) return this.hasWord(item) && this.hasUnit(unit);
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
  /** Zeitformen, die die zugehörige Regelkarte selbst erklärt. */
  taughtUnits?: TenseUnit[];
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

/**
 * Was die Regelkarte selbst beibringt: Bildung und Tabelle. In der Regel zitierte Beispielsätze wie
 * „Io mangio il pane“ zählen nicht, ihre Wörter brauchen vorher eine eigene Lernkarte.
 */
function getTaughtForms(card: GrammarCard): string[] {
  return [card.formation, ...(card.table ?? []).flatMap((row) => [row.pronoun, row.form])];
}

export function getDrillRequirement(card: GrammarCard, drill: GrammarCard['drills'][number]): Requirement | null {
  if (card.id === SOUND_ONLY) return null;
  return {
    texts: drill.sentenceIt ? [drill.sentenceIt.replace(/_+/, ` ${drill.answer} `), drill.answer] : [drill.answer],
    choices: drill.choices,
    taught: getTaughtForms(card),
    taughtUnits: unitsByCard.get(card.id),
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
    case 'shadowing':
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
  const needUnit = (unit: TenseUnit) => {
    if (!known.hasUnit(unit) && !req.taughtUnits?.includes(unit)) needs.set(unit.id, { kind: 'tense', unit });
  };

  const check = ({ text, capital }: Token, isChoice: boolean) => {
    if (FREE.has(text) || taught.has(text)) return;
    const options = lookup(text);
    if (options.some((o) => known.covers(o))) return;
    const usable = isChoice
      ? options.filter((o) => !o.verb && !o.unit && rank(o.item.level) <= rank(req.level))
      : // Ein Ausdruck aus einer höheren Stufe wäre als Lernkarte für ein einzelnes Wort zu viel.
        options.filter((o) => !o.inPhrase || rank(o.item.level) <= rank(req.level));
    if (usable.length === 0) {
      if (!isChoice && !capital) unlisted.add(text);
      return;
    }
    if (isChoice && (options[0].verb || options[0].unit)) return;
    const { item, verb, unit } = usable.find((o) => o.unit && req.taughtUnits?.includes(o.unit)) ?? usable[0];
    if (!known.hasWord(item)) needs.set(item.id, { kind: 'vocab', item });
    if (verb) needs.set(`${verb.id}+`, { kind: 'verb', verb, item });
    if (unit) needUnit(unit);
  };

  for (const tokens of req.texts.map(tokenize)) {
    tokens.forEach((t) => check(t, false));
    findCompounds(tokens).forEach(needUnit);
  }
  (req.choices ?? []).flatMap(tokenize).forEach((t) => check(t, true));
  return { needs: [...needs.values()], unlisted: [...unlisted] };
}
