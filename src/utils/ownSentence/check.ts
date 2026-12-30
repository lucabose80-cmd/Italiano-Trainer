import { getVerbForm } from '../../data/verbBank';
import { VocabItem } from '../../types/italian';
import { stripAccents } from '../italianEvaluator';
import { collapseDoubles, isOneSlip } from '../typoCheck';
import { includesVocab } from '../wordKnowledge';
import { checkItalianWriting } from '../writingCheck';
import { adjectiveForms, Analysis, ESSERE_ONLY, Gender, GNumber, knownForms, Person, pluralOf, PRONOUN_OF } from './lexicon';
import { usesRule } from './rules';
import { has, isFinite, only, Token, tokenize } from './tokens';

export interface SentenceIssue {
  /** Die Stelle, so wie sie getippt wurde. */
  found: string;
  suggestion?: string;
  hintDe: string;
}

export interface SentenceCheck {
  /**
   * `correct`: Regel benutzt, kein Fehler gefunden. `wrong`: ein sicherer Fehler.
   * `unsure`: Regel benutzt, aber ein Wort ist der App unbekannt.
   * `typo`: ein Wort sieht vertippt aus, `corrected` enthält den Satz mit dem vermuteten Wort.
   * `incomplete`: noch nichts zu bewerten (Regel, Verb oder Hilfswort fehlt).
   */
  verdict: 'correct' | 'wrong' | 'unsure' | 'typo' | 'incomplete';
  messageDe?: string;
  missesRule?: boolean;
  issues: SentenceIssue[];
  corrected?: string;
  unknown: string[];
  /** Bei `typo`: diese Wörter gelten, wenn die Person bei ihrer Schreibweise bleibt. */
  trusted?: string[];
  /** Verziehene Schreibfehler (Akzent, Doppelkonsonant): Sie zählen nicht als Fehler. */
  spelling: SentenceIssue[];
}

interface Edit extends SentenceIssue {
  start: number;
  end: number;
}

// --- Artikel und Begleiter ---------------------------------------------------

type Determiner = { base: string; g?: Gender; n?: GNumber };
const ARTICLES: Record<string, Determiner> = {
  il: { base: '', g: 'm', n: 's' }, lo: { base: '', g: 'm', n: 's' }, la: { base: '', g: 'f', n: 's' }, "l'": { base: '', n: 's' },
  i: { base: '', g: 'm', n: 'p' }, gli: { base: '', g: 'm', n: 'p' }, le: { base: '', g: 'f', n: 'p' },
  un: { base: 'un', g: 'm', n: 's' }, uno: { base: 'un', g: 'm', n: 's' }, una: { base: 'un', g: 'f', n: 's' }, "un'": { base: 'un', g: 'f', n: 's' },
};
const PREPOSITION_STEMS: [string, string][] = [['a', 'a'], ['da', 'da'], ['di', 'de'], ['in', 'ne'], ['su', 'su']];
const DETERMINERS: Record<string, Determiner> = { ...ARTICLES };
for (const [prep, stem] of PREPOSITION_STEMS) {
  for (const [end, g, n] of [['l', 'm', 's'], ['llo', 'm', 's'], ['lla', 'f', 's'], ["ll'", undefined, 's'], ['i', 'm', 'p'], ['gli', 'm', 'p'], ['lle', 'f', 'p']] as const) {
    DETERMINERS[stem + end] = { base: prep, g, n };
  }
}
for (const stem of ['quest', 'quell']) {
  for (const [end, g, n] of [['o', 'm', 's'], ['a', 'f', 's'], ['i', 'm', 'p'], ['e', 'f', 'p']] as const) DETERMINERS[stem + end] = { base: stem, g, n };
}
Object.assign(DETERMINERS, { "quest'": { base: 'quest', n: 's' }, "quell'": { base: 'quell', n: 's' }, quel: { base: 'quell', g: 'm', n: 's' }, quei: { base: 'quell', g: 'm', n: 'p' }, quegli: { base: 'quell', g: 'm', n: 'p' } });

const startsWithVowel = (w: string) => /^[aeiouàèéìòùh]/.test(w) && !/^i[aeou]/.test(w);
const needsLo = (w: string) => /^(?:s[bcdfglmnpqrtvz]|z|gn|ps|pn|x|y|i[aeou])/.test(w);

/** Begleiter passend zu Genus, Zahl und Anfang des nächsten Wortes. */
function determinerFor(base: string, g: Gender, n: GNumber, next: string): string {
  const vowel = startsWithVowel(next);
  const lo = needsLo(next);
  if (base === 'un') {
    if (g === 'f') return vowel ? "un'" : 'una';
    return lo ? 'uno' : 'un';
  }
  if (base === 'quest') return `quest${g === 'm' ? (n === 's' ? 'o' : 'i') : n === 's' ? 'a' : 'e'}`;
  const article = n === 's' ? (vowel ? "l'" : g === 'f' ? 'la' : lo ? 'lo' : 'il') : g === 'f' ? 'le' : lo || vowel ? 'gli' : 'i';
  if (!base) return article;
  if (base === 'quell') return ({ il: 'quel', lo: 'quello', la: 'quella', "l'": "quell'", i: 'quei', gli: 'quegli', le: 'quelle' } as Record<string, string>)[article];
  const stem = PREPOSITION_STEMS.find(([p]) => p === base)![1];
  return stem + ({ il: 'l', lo: 'llo', la: 'lla', "l'": "ll'", i: 'i', gli: 'gli', le: 'lle' } as Record<string, string>)[article];
}

const POSSESSIVE = /^(?:(?:mi|tu|su)(?:o|a|e|ei|oi)|[nv]ostr[oaie])$/;
function possessiveInfo(word: string): { stem: string; g: Gender; n: GNumber } | null {
  if (!POSSESSIVE.test(word)) return null;
  const stem = word.startsWith('mi') ? 'mi' : word.startsWith('tu') ? 'tu' : word.startsWith('su') ? 'su' : word.slice(0, 5);
  const end = word.slice(stem.length);
  return { stem, g: end === 'a' || end === 'e' ? 'f' : 'm', n: end === 'a' || end === 'o' ? 's' : 'p' };
}
function possessiveFor(stem: string, g: Gender, n: GNumber): string {
  if (g === 'f') return stem + (n === 's' ? 'a' : 'e');
  if (n === 's') return `${stem}o`;
  return stem.length === 5 ? `${stem}i` : stem === 'mi' ? 'miei' : `${stem}oi`;
}

const GENDER_DE = { m: 'männlich', f: 'weiblich' } as const;
const NUMBER_DE = { s: 'Einzahl', p: 'Mehrzahl' } as const;

/** Genus und Zahl, falls alle Lesarten als Nomen darin übereinstimmen. */
function nounInfo(t: Token | undefined): { g?: Gender; n?: GNumber } | null {
  const nouns = t?.analyses.filter((a) => a.pos === 'N') ?? [];
  // „alle venti“ ist die Uhrzeit, nicht der Wind.
  if (!t || nouns.length === 0 || t.word === 'venti') return null;
  const same = <K extends 'g' | 'n'>(key: K) => (nouns.every((a) => a[key] && a[key] === nouns[0][key]) ? nouns[0][key] : undefined);
  return { g: same('g'), n: same('n') };
}

/** Beschreibt eher die Person als das Nomen davor: „Torno a casa stanco.“ */
const STATES = new Set(`stanco contento felice malato arrabbiato triste nervoso preoccupato solo sicuro tranquillo pronto sano allegro vivo morto libero occupato
  deluso sorpreso soddisfatto bagnato veloce forte sereno orgoglioso caldo freddo aperto chiuso pieno vuoto pulito sporco`.split(/\s+/));

function adjectiveOf(t: Token | undefined): Analysis[] | null {
  return only(t, (a) => a.pos === 'A') && !/issim[oaie]$/.test(t!.word) ? t!.analyses : null;
}

interface Phrase {
  start: number;
  end: number;
  g?: Gender;
  n?: GNumber;
}

const COMMON_PREPOSITION = /^(?:di|a|da|in|con|su|per|tra|fra|senza|come|e|o|ed|che|né|verso|contro|dopo|sotto|sopra)$/;

/** Begleiter + (Possessiv, Adjektiv) + Nomen + Adjektiv: alles muss in Genus und Zahl zusammenpassen. */
function findPhrases(tokens: Token[], edits: Edit[]): Phrase[] {
  const phrases: Phrase[] = [];
  const put = (t: Token, suggestion: string, hintDe: string) => edits.push({ start: t.start, end: t.end, found: t.text, suggestion, hintDe });

  for (let i = 0; i < tokens.length; i += 1) {
    const determiner = DETERMINERS[tokens[i].word];
    let at = i + (determiner ? 1 : 0);
    const before: Token[] = [];
    while (tokens[at] && (at === i || !tokens[at].breakBefore) && (POSSESSIVE.test(tokens[at].word) || adjectiveOf(tokens[at])) && before.length < 3) {
      before.push(tokens[at]);
      at += 1;
    }
    if (!determiner && before.length === 0) continue;
    const noun = tokens[at];
    if (!noun || (noun.breakBefore && at !== i) || noun.isName) continue;
    const info = nounInfo(noun);
    if (!info) continue;
    const { g } = info;
    // „caffè“ und „città“ verraten die Zahl nicht, dann zählt der Begleiter.
    const n = info.n ?? (g ? determiner?.n : undefined);
    // „la porta“ kann auch „er bringt sie“ heißen; bei solchen Wörtern bleibt nur der eindeutige Fall übrig.
    const isPronoun = /^(?:lo|la|l'|le|gli)$/.test(tokens[i].word);
    const isAmbiguous = has(noun, (a) => a.pos !== 'N' && a.pos !== 'W') || (tokens[i].word === "l'" && !g);
    if (isAmbiguous && (isPronoun || !determiner)) {
      phrases.push({ start: i, end: at });
      i = at;
      continue;
    }
    const what = g && n ? `„${noun.text}“ ist ${GENDER_DE[g]} und steht in der ${NUMBER_DE[n]}.` : '';
    // Nennen Begleiter und Nomen verschiedene Zahlen, ist oft das Nomen falsch: „due pizza“ kommt weiter unten.
    if (determiner && g && n) {
      const next = tokens[i + 1].word;
      const right = determinerFor(determiner.base, g, n, next);
      const isFixed = tokens[i].word === right;
      const isElision = ["l'", "un'", "quest'", "quell'"].includes(right) || /ll'$/.test(right);
      const agrees = (!determiner.g || determiner.g === g) && (!determiner.n || determiner.n === n);
      // „quello“ allein und ausgelassene Apostrophe bei „questo, dello“ sind kein Fehler.
      const isOptional = agrees && (determiner.base === 'quest' || (isElision && determiner.base !== '' && determiner.base !== 'un'));
      if (!isFixed && !isOptional) {
        put(tokens[i], right, agrees ? `Vor „${tokens[i + 1].text}“ heißt es ${right.replace("'", '’')}.` : what);
      }
    }
    for (const t of before) {
      const own = possessiveInfo(t.word);
      if (own && g && n && (own.g !== g || own.n !== n)) put(t, possessiveFor(own.stem, g, n), what);
      fixAdjective(t, { g, n }, put, what);
    }
    if (!determiner && before.length === 1 && g && n && needsArticle(tokens, i, noun, n)) {
      const article = determinerFor('', g, n, tokens[i].word);
      put(tokens[i], `${article} ${tokens[i].word}`, `Vor „${tokens[i].text} ${noun.text}“ steht der Artikel. Er fehlt nur bei einzelnen Verwandten.`);
    }
    let end = at;
    const isJoined = tokens[i - 1]?.word === 'e' || tokens[i - 1]?.word === 'ed';
    const after = tokens[at + 1];
    if (after && !after.breakBefore && adjectiveOf(after)) {
      end = at + 1;
      if (!isJoined && !adjectiveOf(after)!.some((a) => STATES.has(a.lemma))) fixAdjective(after, { g, n }, put, what);
    }
    phrases.push({ start: i, end, g, n });
    i = end;
  }
  return phrases;
}

const RELATIVES = new Set(`madre padre fratello sorella figlio figlia marito moglie nonno nonna zio zia cugino cugina nipote suocero suocera cognato cognata genero nuora
  mamma papà fratellino sorellina`.split(/\s+/));

/** „con mio amico“ → „con il mio amico“; feste Wendungen wie „a mio parere“ bleiben unberührt. */
function needsArticle(tokens: Token[], at: number, noun: Token, n: GNumber): boolean {
  if (!POSSESSIVE.test(tokens[at].word) || (n === 's' && RELATIVES.has(noun.analyses[0].lemma)) || noun.word === 'casa') return false;
  const prev = tokens[at - 1];
  if (!prev || tokens[at].breakBefore) return has(tokens[at + 2], (a) => a.pos === 'V');
  return /^(?:con|per)$/.test(prev.word);
}

function fixAdjective(t: Token, { g, n }: { g?: Gender; n?: GNumber }, put: (t: Token, suggestion: string, hintDe: string) => void, what: string) {
  const readings = adjectiveOf(t);
  if (!readings || !n) return;
  const fits = readings.some((a) => (!a.g || !g || a.g === g) && (!a.n || a.n === n));
  if (fits || (!g && readings.some((a) => a.g))) return;
  const right = adjectiveForms(readings[0].lemma)[g ?? 'm'][n];
  if (right !== t.word) put(t, right, what || `Das Adjektiv steht hier in der ${NUMBER_DE[n]}.`);
}

/** Vornamen, deren Geschlecht feststeht. */
const NAMES: Record<string, Gender> = {};
for (const name of 'Marco Luca Paolo Giovanni Matteo Francesco Antonio Giuseppe Roberto Stefano Davide Alessandro Lorenzo Carlo Mario Pietro Dante Tommaso Giorgio'.split(' ')) NAMES[name] = 'm';
for (const name of 'Maria Anna Lucia Giulia Laura Sara Marta Chiara Francesca Elena Sofia Paola Valentina Martina Silvia Federica Alessia Giorgia Carla Roberta'.split(' ')) NAMES[name] = 'f';

// --- Verben ------------------------------------------------------------------

const SUBJECTS: Record<string, Person> = { io: '1s', tu: '2s', lui: '3s', lei: '3s', noi: '1p', voi: '2p', loro: '3p' };
const CLITIC = /^(?:mi|ti|si|ci|vi|lo|la|li|le|gli|ne|me|te|se|ce|ve|glielo|gliela|glieli|gliele|gliene|[lmtscv]'|non)$/;
const SUBJUNCTIVE_TRIGGER = /^(?:che|se|chi|dove|cui|quale|magari|prima|purché|benché|sebbene|affinché|perché|nonostante|qualora|malgrado|qualunque|chiunque|ovunque|come|quanto|cosa|quando|senza|finché)$/;
const PERSON_DE: Record<Person, string> = { '1s': 'io', '2s': 'tu', '3s': 'lui/lei', '1p': 'noi', '2p': 'voi', '3p': 'loro' };
const ADVERB = /^(?:già|appena|mai|sempre|ancora|anche|più|proprio|subito|quasi|davvero|molto|troppo|così|tanto|poco|abbastanza|un|po'|tutti|tutte|davvero|veramente|spesso|oggi|ieri)$/;
/** Bilden die Vergangenheit je nach Bedeutung mit avere oder essere. */
const BOTH_AUX = new Set('salire scendere correre passare cambiare finire cominciare iniziare vivere volare crescere saltare piovere nevicare costare durare servire seguire mancare continuare terminare'.split(' '));

const finite = (t: Token | undefined) => t?.analyses.filter((a) => a.pos === 'V') ?? [];

/** Dieselbe Zeit in einer anderen Person. */
function inPerson(t: Token, person: Person): string | undefined {
  const a = finite(t).find((x) => x.tense !== 'imperativo' && x.verb) ?? finite(t)[0];
  if (!a?.verb || !a.tense || a.tense === 'imperativo') return undefined;
  return getVerbForm(a.verb, a.tense, PRONOUN_OF[person]).split(' ').pop()!.replace(/’/g, "'");
}

const isOnlyFinite = (t: Token | undefined) => only(t, (a) => a.pos === 'V') && !t!.isName;

function findVerbMistakes(tokens: Token[], phrases: Phrase[], edits: Edit[]) {
  const put = (t: Token, suggestion: string | undefined, hintDe: string) => {
    if (suggestion !== t.word) edits.push({ start: t.start, end: t.end, found: t.text, suggestion, hintDe });
  };
  const skip = (from: number) => {
    let at = from;
    while (tokens[at] && !tokens[at].breakBefore && CLITIC.test(tokens[at].word)) at += 1;
    return tokens[at]?.breakBefore ? -1 : at;
  };
  const agree = (at: number, person: Person, subject: string) => {
    const verb = tokens[at];
    if (!isOnlyFinite(verb)) return;
    // „io mangi“ gibt es nur im Congiuntivo, also nach che, se und ähnlichen Wörtern.
    const mayBeSubjunctive = tokens.slice(0, at).some((t) => SUBJUNCTIVE_TRIGGER.test(t.word));
    const fits = (a: Analysis) => a.person === person && a.tense !== 'imperativo' && (mayBeSubjunctive || !a.tense?.startsWith('congiuntivo'));
    if (finite(verb).some(fits)) return;
    const right = inPerson(verb, person);
    put(verb, right, `Zu „${subject}“ gehört die Form für ${PERSON_DE[person]}${right ? `: ${right}` : ''}.`);
  };

  tokens.forEach((t, i) => {
    const prev = tokens[i - 1];
    const isAfterPreposition = prev && !t.breakBefore && COMMON_PREPOSITION.test(prev.word) && prev.word !== 'che';
    const person = SUBJECTS[t.word];
    if (person && !isAfterPreposition && tokens[i + 1] && !/^(?:e|o|ed)$/.test(tokens[i + 1].word)) {
      const at = skip(i + 1);
      if (at > 0) agree(at, person, t.text);
    }

    const next = tokens[i + 1];
    const isJoinedNext = next && !next.breakBefore;
    const modal = finite(t).find((a) => ['volere', 'potere', 'dovere'].includes(a.lemma));
    if (modal && isJoinedNext && isOnlyFinite(next) && !finite(next).some((a) => ['volere', 'potere', 'dovere', 'essere', 'avere'].includes(a.lemma))) {
      const infinitive = finite(next)[0].lemma;
      put(next, infinitive, `Nach ${modal.lemma} steht der Infinitiv: ${infinitive}.`);
    }
    if (/^(?:per|di|a|senza)$/.test(t.word) && isJoinedNext && isOnlyFinite(next) && !finite(next).some((a) => a.lemma === 'essere')) {
      const infinitive = finite(next)[0].lemma;
      put(next, infinitive, `Nach „${t.text}“ steht der Infinitiv: ${infinitive}.`);
    }
    const helper = finite(t).filter((a) => a.lemma === 'essere' || a.lemma === 'avere');
    if (helper.length > 0) {
      // Nur dieselbe Person: „sono mangio“, aber nicht „è duro“ (Adjektiv, zufällig auch „ich dauere“).
      if (isJoinedNext && isOnlyFinite(next) && finite(next).some((a) => a.lemma !== 'essere' && a.lemma !== 'avere' && helper.some((h) => h.person === a.person))) {
        put(t, '', `Hier stehen zwei gebeugte Verben hintereinander. In der Gegenwart reicht „${next.text}“.`);
      }
      let at = i + 1;
      while (tokens[at] && !tokens[at].breakBefore && ADVERB.test(tokens[at].word)) at += 1;
      const part = tokens[at];
      const participles = part?.breakBefore ? [] : (part?.analyses.filter((a) => a.pos === 'P') ?? []);
      const isParticiple = participles.length > 0 && participles.length === part.analyses.length;
      const aux = helper[0];
      if (isParticiple && aux.lemma === 'avere' && participles.every((p) => ESSERE_ONLY.has(p.lemma) && !BOTH_AUX.has(p.lemma)) && aux.person && aux.tense) {
        const essere = finite({ ...t, analyses: ESSERE_FORMS }).find((a) => a.tense === aux.tense && a.person === aux.person)?.verb;
        const right = essere && getVerbForm(essere, aux.tense, PRONOUN_OF[aux.person]);
        put(t, right, `${participles[0].lemma} bildet die Vergangenheit mit essere.`);
      }
      if (aux.lemma === 'essere' && isParticiple && ['1p', '2p'].includes(aux.person ?? '') && participles.every((p) => p.n === 's')) {
        const g = participles[0].g ?? 'm';
        put(part, part.word.replace(/.$/, g === 'f' ? 'e' : 'i'), `Mit essere richtet sich das Partizip nach dem Subjekt, hier ${PERSON_DE[aux.person!]}: Mehrzahl.`);
      }
    }
    if (t.word === 'li' && isJoinedNext && finite(next).some((a) => a.lemma === 'avere')) {
      const part = tokens[i + 2];
      if (part && !part.breakBefore && only(part, (a) => a.pos === 'P') && !part.analyses.some((a) => a.n === 'p' && a.g === 'm')) {
        put(part, part.word.replace(/.$/, 'i'), 'Nach li richtet sich das Partizip danach: Endung -i.');
      }
    }
    // Subjektpronomen + essere + Adjektiv
    if (t.word === 'lui' && !isAfterPreposition) {
      const at = skip(i + 1);
      if (at > 0 && finite(tokens[at]).some((a) => a.lemma === 'essere')) agreePredicate(tokens, at, { g: 'm', n: 's' }, put);
    }
    const name = NAMES[t.text];
    if (name && t.breakBefore && isJoinedNext) {
      const at = skip(i + 1);
      const direct = at === i + 1 || (at === i + 2 && next.word === 'non');
      if (direct) agree(at, '3s', t.text);
      if (at > 0 && finite(tokens[at]).some((a) => a.lemma === 'essere' && a.person === '3s')) agreePredicate(tokens, at, { g: name, n: 's' }, put);
    }
    // „molto acqua“ → „molta acqua“, aber „mi piace molto la musica“
    const amount = t.word.match(/^(molt|tant|tropp|poc)[oaie]$|^(poch)[ie]$/);
    if (amount && isJoinedNext && only(next, (a) => a.pos === 'N') && !next.isName) {
      const { g, n } = nounInfo(next) ?? {};
      const stem = amount[1] ?? 'poc';
      if (g && n) {
        const right = n === 's' ? stem + (g === 'm' ? 'o' : 'a') : (stem === 'poc' ? 'poch' : stem) + (g === 'm' ? 'i' : 'e');
        if (right !== t.word && !finite(prev).some((a) => a.lemma === 'piacere')) put(t, right, `„${next.text}“ ist ${GENDER_DE[g]} und steht in der ${NUMBER_DE[n]}.`);
      }
    }
    if ((t.word === 'noi' || t.word === 'voi' || t.word === 'loro') && !isAfterPreposition) {
      const at = skip(i + 1);
      if (at > 0 && finite(tokens[at]).some((a) => a.lemma === 'essere')) agreePredicate(tokens, at, { n: 'p' }, put);
    }
  });

  // „Mi piacciono la pizza“: Das Subjekt steht hinter piacere.
  for (const { start, end, n } of phrases) {
    const verb = tokens[start - 1];
    if (n !== 's' || tokens[start].breakBefore || !verb || /^(?:e|ed)$/.test(tokens[end + 1]?.word ?? '')) continue;
    if (['piacciono', 'mancano', 'servono'].includes(verb.word)) agree(start - 1, '3s', tokens.slice(start, end + 1).map((t) => t.text).join(' '));
  }

  // Nomen am Satzanfang als Subjekt: „I bambini mangia“, „La casa è bello“
  for (const { start, end, g, n } of phrases) {
    const first = tokens[start];
    const isStart = first.breakBefore || /^(?:perché|che|se|quando|mentre|ma|però|quindi)$/.test(tokens[start - 1]?.word ?? '');
    if (!isStart || !n || !ARTICLES[first.word] && !POSSESSIVE.test(first.word) && !/^que/.test(first.word)) continue;
    if (tokens.slice(start, end + 1).some((t) => has(t, (a) => !!a.tags?.includes('time')))) continue;
    const at = skip(end + 1);
    const verb = tokens[at];
    if (!verb || at < 0) continue;
    const other: Person = n === 's' ? '3p' : '3s';
    const direct = at === end + 1 || tokens[end + 1].word === 'non';
    if (direct && isOnlyFinite(verb) && finite(verb).every((a) => a.person === other || a.tense === 'imperativo')) {
      agree(at, n === 's' ? '3s' : '3p', tokens.slice(start, end + 1).map((t) => t.text).join(' '));
    } else if (finite(verb).some((a) => a.lemma === 'essere')) {
      agreePredicate(tokens, at, { g, n }, put);
    }
  }
}

const ESSERE_FORMS = tokenize('sono sei è siamo siete ero eri era eravamo eravate erano sarò sarai sarà saremo sarete saranno sarei saresti sarebbe saremmo sareste sarebbero sia siate siano fossi fosse fossimo foste fossero')
  .flatMap((t) => t.analyses)
  .filter((a) => a.lemma === 'essere');

/** Prädikat nach essere: „Le mele sono fresco“ → fresche. */
function agreePredicate(tokens: Token[], verbAt: number, info: { g?: Gender; n?: GNumber }, put: (t: Token, s: string | undefined, h: string) => void) {
  let at = verbAt + 1;
  while (tokens[at] && !tokens[at].breakBefore && ADVERB.test(tokens[at].word)) at += 1;
  const t = tokens[at];
  if (!t || t.breakBefore || t.isName) return;
  const readings = t.analyses;
  const isAdjective = only(t, (a) => a.pos === 'A' || a.pos === 'P') && !/issim[oaie]$/.test(t.word);
  // „La casa è piena“ ja, aber „Il problema è grande casa“ gibt es nicht: Folgt ein Nomen, gehört das Adjektiv dorthin.
  if (!isAdjective || !info.n || has(tokens[at + 1], (a) => a.pos === 'N')) return;
  if (readings.some((a) => (!a.g || !info.g || a.g === info.g) && (!a.n || a.n === info.n))) return;
  const g = info.g ?? readings[0].g ?? 'm';
  const adjective = readings.find((a) => a.pos === 'A');
  const right = adjective ? adjectiveForms(adjective.lemma)[g][info.n] : t.word.replace(/.$/, info.n === 's' ? (g === 'm' ? 'o' : 'a') : g === 'm' ? 'i' : 'e');
  put(t, right, `Das Wort richtet sich nach dem Subjekt: ${info.g ? `${GENDER_DE[g]}, ` : ''}${NUMBER_DE[info.n]}.`);
}

// --- Zahl + Nomen --------------------------------------------------------------

function findNumberMistakes(tokens: Token[], edits: Edit[]) {
  tokens.forEach((t, i) => {
    const next = tokens[i + 1];
    if (!next || next.breakBefore) return;
    const isMany = /^(?:due|tre|quattro|cinque|sei|sette|otto|nove|dieci|molti|molte|alcuni|alcune|tanti|tante|pochi|poche|[2-9]|[1-9]\d+)$/.test(t.word);
    const isOne = /^(?:ogni|qualche)$/.test(t.word);
    if ((!isMany && !isOne) || !only(next, (a) => a.pos === 'N')) return;
    const { n } = nounInfo(next)!;
    // „sei“ heißt auch „du bist“, „alle due“ ist eine Uhrzeit.
    if (isMany && n === 's' && !(t.word === 'sei' && i === 0) && !/^all[e']$|^sono$/.test(tokens[i - 1]?.word ?? '')) {
      const plural = knownPlural(next);
      edits.push({ start: next.start, end: next.end, found: next.text, suggestion: plural, hintDe: `Nach „${t.text}“ steht die Mehrzahl${plural ? `: ${plural}` : ''}.` });
    }
    if (isOne && n === 'p') {
      edits.push({ start: next.start, end: next.end, found: next.text, suggestion: next.analyses[0].lemma, hintDe: `Nach „${t.text}“ steht immer die Einzahl.` });
    }
  });
}

function knownPlural(t: Token): string | undefined {
  const { lemma, g } = t.analyses[0];
  return pluralOf(lemma, g) ?? undefined;
}

// --- Schreibweise ---------------------------------------------------------------

const spellingIndex: { bare: Map<string, string[]>; single: Map<string, string[]> } = { bare: new Map(), single: new Map() };
function buildSpellingIndex() {
  if (spellingIndex.bare.size > 0) return;
  for (const form of knownForms()) {
    const bare = stripAccents(form);
    const single = collapseDoubles(bare);
    spellingIndex.bare.set(bare, [...(spellingIndex.bare.get(bare) ?? []), form]);
    spellingIndex.single.set(single, [...(spellingIndex.single.get(single) ?? []), form]);
  }
}

/** Akzent oder Doppelkonsonant vergessen: Das gemeinte Wort steht fest und zählt. */
function forgiveSpelling(word: string): string | undefined {
  buildSpellingIndex();
  const bare = stripAccents(word);
  return (spellingIndex.bare.get(bare) ?? spellingIndex.single.get(collapseDoubles(bare)))?.[0];
}

/** Genau ein Buchstabe daneben: Vermutung, die die Person bestätigen soll. */
function guessTypo(word: string): string | undefined {
  if (word.length < 4) return undefined;
  buildSpellingIndex();
  const candidates = [...spellingIndex.bare.keys()].filter((form) => form.length >= 4 && isOneSlip(stripAccents(word), form));
  // Die Endung trägt die Form, dort ist es kein Tippfehler. Häufiges, also Kurzes und in Vokabeln Stehendes zuerst.
  const best = candidates.filter((form) => form.at(-1) === word.at(-1)).sort((a, b) => a.length - b.length)[0];
  return best && spellingIndex.bare.get(best)![0];
}

// --- Prüfung ----------------------------------------------------------------------

function replaceAll(text: string, edits: Edit[]): string | undefined {
  if (edits.length === 0 || edits.some((e) => e.suggestion === undefined)) return undefined;
  let result = '';
  let at = 0;
  for (const e of [...edits].sort((a, b) => a.start - b.start)) {
    if (e.start < at) continue;
    const isCapital = /^\p{Lu}/u.test(text.slice(e.start, e.end));
    const right = isCapital ? e.suggestion!.replace(/^\p{Ll}/u, (c) => c.toUpperCase()) : e.suggestion!;
    result += text.slice(at, e.start) + right;
    at = e.end;
    // „la amica“ → „l’amica“: das Leerzeichen fällt weg.
    if (/'$/.test(right) && text[at] === ' ') at += 1;
    if (right === '' && text[at] === ' ') at += 1;
    if (!/'$/.test(right) && /['’]$/.test(text.slice(e.start, e.end)) && text[at] !== ' ') result += ' ';
  }
  const done = (result + text.slice(at)).replace(/'/g, '’').trim();
  return /^\p{Lu}/u.test(text) ? done.replace(/^\p{Ll}/u, (c) => c.toUpperCase()) : done;
}

/** „Penso che tu hai“ → „Penso che tu abbia“ */
function withSubjunctive(tokens: Token[], start: number, end: number, text: string): string | undefined {
  const verb = tokens.filter((t) => t.start >= start && t.end <= end).at(-1);
  const form = verb?.analyses.find((a) => a.pos === 'V' && a.tense === 'presente' && a.verb && a.person);
  if (!verb || !form || !/\bche\b/.test(text.slice(start, end))) return undefined;
  const right = getVerbForm(form.verb!, 'congiuntivoPresente', PRONOUN_OF[form.person!]);
  return right ? text.slice(start, verb.start) + right : undefined;
}

const curly = (text: string) => text.replace(/'/g, '’');

/** Prüft einen frei gebildeten Satz ohne Musterlösung: Formen, Übereinstimmung und ob die Regel vorkommt. */
export function checkOwnSentence(input: string, cardId: string, helpers: VocabItem[], trusted: string[] = []): SentenceCheck {
  let text = input.replace(/\s+/g, ' ').trim();
  const result = (verdict: SentenceCheck['verdict'], more: Partial<SentenceCheck> = {}): SentenceCheck => ({ verdict, issues: [], unknown: [], spelling, ...more });
  const spelling: SentenceIssue[] = [];
  if (!/\p{L}/u.test(text)) return result('incomplete', { messageDe: 'Schreib erst einen Satz.' });

  // Vergessene Akzente und Doppelkonsonanten werden verbessert und genannt, aber nicht als Fehler gewertet.
  const slips: Edit[] = [];
  for (const t of tokenize(text)) {
    if (t.known || (t.isName && t.start > 0) || trusted.includes(t.word)) continue;
    const meant = forgiveSpelling(t.word);
    if (meant) slips.push({ start: t.start, end: t.end, found: t.text, suggestion: meant, hintDe: 'Achte auf Akzent und Doppelbuchstaben.' });
  }
  if (slips.length > 0) {
    text = replaceAll(text, slips) ?? text;
    spelling.push(...slips.map(({ found, suggestion, hintDe }) => ({ found, suggestion: curly(suggestion!), hintDe })));
  }

  // „La città e bella“: Ohne anderes Verb ist mit „e“ das Verb è gemeint.
  let tokens = tokenize(text);
  const ands = tokens.filter((t) => t.word === 'e');
  if (ands.length === 1 && !tokens.some(isFinite) && tokens.indexOf(ands[0]) > 0) {
    const [e] = ands;
    text = `${text.slice(0, e.start)}è${text.slice(e.end)}`;
    tokens = tokenize(text);
    spelling.push({ found: 'e', suggestion: 'è', hintDe: '„è“ mit Akzent heißt „ist“, „e“ heißt „und“.' });
  }
  const unknownTokens = tokens.filter((t) => !t.known && !t.isName);
  for (const t of unknownTokens) {
    const meant = trusted.includes(t.word) ? undefined : guessTypo(t.word);
    if (!meant) continue;
    return result('typo', {
      messageDe: `„${t.text}“ kenne ich nicht. Meintest du „${curly(meant)}“?`,
      corrected: replaceAll(text, [{ start: t.start, end: t.end, found: t.text, suggestion: meant, hintDe: '' }]),
      unknown: [t.text],
      trusted: [...trusted, t.word],
    });
  }

  const edits: Edit[] = [];
  const phrases = findPhrases(tokens, edits);
  findNumberMistakes(tokens, edits);
  findVerbMistakes(tokens, phrases, edits);
  // Die bekannten typischen Fehler aus dem Schreib-Studio, wo die Formprüfung noch nichts gefunden hat.
  const plain = text.replace(/[’`´‘]/g, "'");
  let from = 0;
  for (const hint of checkItalianWriting(text)) {
    const found = hint.found.replace(/’/g, "'");
    const at = plain.indexOf(found, from) >= 0 ? plain.indexOf(found, from) : plain.indexOf(found);
    if (at < 0) continue;
    from = at;
    const end = at + found.length;
    if (hint.hintDe === 'Hier fehlt der Akzent.') {
      spelling.push(hint);
      continue;
    }
    if (edits.some((e) => e.start < end && at < e.end)) continue;
    edits.push({ ...hint, start: at, end, suggestion: hint.suggestion ?? withSubjunctive(tokens, at, end, text) });
  }

  if (edits.length > 0) {
    edits.sort((a, b) => a.start - b.start);
    const issues = edits.map(({ found, suggestion, hintDe }) => ({ found: curly(found), suggestion: suggestion ? curly(suggestion) : undefined, hintDe: curly(hintDe) }));
    return result('wrong', { issues, corrected: replaceAll(text, edits), unknown: unknownTokens.map((t) => t.text) });
  }
  const hasUnknown = unknownTokens.length > 0;
  if (!tokens.some(isFinite) && !hasUnknown) return result('incomplete', { messageDe: 'Dem Satz fehlt noch ein gebeugtes Verb.' });
  if (!usesRule(cardId, tokens)) {
    return result('incomplete', { missesRule: true, messageDe: 'Ich finde die Regel in deinem Satz nicht. Vergleiche ihn mit dem Muster unten.' });
  }
  if (tokens.length < 3) return result('incomplete', { messageDe: 'Das ist noch sehr kurz. Bau einen ganzen Satz.' });
  if (helpers.length > 0 && !helpers.some((item) => includesVocab(text, item))) {
    return result('incomplete', { messageDe: 'Benutze mindestens eins der angegebenen Wörter.' });
  }
  return result(hasUnknown ? 'unsure' : 'correct', { unknown: unknownTokens.map((t) => t.text) });
}
