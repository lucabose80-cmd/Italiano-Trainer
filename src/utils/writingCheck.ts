export interface WritingHint {
  /** Die Stelle im Text, so wie sie geschrieben wurde. */
  found: string;
  suggestion?: string;
  hintDe: string;
}

interface Rule {
  pattern: RegExp;
  hintDe: string;
  suggest?: (m: RegExpExecArray) => string;
}

/** Wortgrenze, die auch Buchstaben mit Akzent kennt. Der Fund steht danach in Gruppe 2. */
function word(source: string, flags = 'giu'): RegExp {
  return new RegExp(`(^|[^\\p{L}'])(${source})(?![\\p{L}])`, flags);
}

const MISSING_ACCENTS: Record<string, string> = {
  perche: 'perché',
  poiche: 'poiché',
  benche: 'benché',
  finche: 'finché',
  affinche: 'affinché',
  citta: 'città',
  universita: 'università',
  attivita: 'attività',
  possibilita: 'possibilità',
  caffe: 'caffè',
  piu: 'più',
  gia: 'già',
  cosi: 'così',
  puo: 'può',
  pero: 'però',
  cioe: 'cioè',
  lunedi: 'lunedì',
  martedi: 'martedì',
  mercoledi: 'mercoledì',
  giovedi: 'giovedì',
  venerdi: 'venerdì',
  "c'e": 'c’è',
  "e'": 'è',
  "perche'": 'perché',
  "puo'": 'può',
  "piu'": 'più',
};

const WRONG_ACCENTS: Record<string, string> = {
  pò: 'po’',
  "qual'è": 'qual è',
  sò: 'so',
  stò: 'sto',
  quì: 'qui',
  quà: 'qua',
  fà: 'fa',
  và: 'va',
  sà: 'sa',
};

const FEMININE_VOWEL =
  'amica|ora|idea|altra|estate|università|isola|opera|esperienza|occasione|attività|aula|arancia|insalata|acqua|agenzia|azienda|offerta|informazione|intervista|abitudine|unghia|ombra|età|aranciata';
const MASCULINE_VOWEL =
  'amico|albergo|appartamento|anno|uomo|ufficio|altro|esame|ospedale|ombrello|aereo|autobus|inverno|autunno|errore|incidente|articolo|annuncio|appuntamento|aperitivo|animale|esempio|abbraccio|hotel|animaletto|orologio|armadio|impiegato';

const ARTICULATED: Record<string, Record<string, string>> = {
  di: { il: 'del', lo: 'dello', la: 'della', i: 'dei', gli: 'degli', le: 'delle' },
  a: { il: 'al', lo: 'allo', la: 'alla', i: 'ai', gli: 'agli', le: 'alle' },
  da: { il: 'dal', lo: 'dallo', la: 'dalla', i: 'dai', gli: 'dagli', le: 'dalle' },
  in: { il: 'nel', lo: 'nello', la: 'nella', i: 'nei', gli: 'negli', le: 'nelle' },
  su: { il: 'sul', lo: 'sullo', la: 'sulla', i: 'sui', gli: 'sugli', le: 'sulle' },
};

const CONDITIONAL =
  '(?:avrei|avresti|avrebbe|avremmo|avreste|avrebbero|sarei|saresti|sarebbe|saremmo|sareste|sarebbero|potrei|potresti|potrebbe|potremmo|vorrei|vorresti|vorrebbe|dovrei|dovresti|dovrebbe|farei|faresti|farebbe|andrei|andresti|andrebbe)';

const NATIONALITIES =
  'Tedesc[oahie]+|Italian[oaie]|Francese|Francesi|Inglese|Inglesi|Spagnol[oaie]|Austriac[oahie]+|Svizzer[oie]';

const REPEATABLE_WORDS =
  'il|la|lo|gli|le|di|che|un|una|non|per|con|è|e|a|in|mi|ti|ci|ho|ha|sono';

const s = (m: RegExpExecArray) => m[2];

const RULES: Rule[] = [
  ...Object.entries(MISSING_ACCENTS).map(([wrong, right]) => ({
    pattern: word(wrong),
    hintDe: 'Hier fehlt der Akzent.',
    suggest: () => right,
  })),
  ...Object.entries(WRONG_ACCENTS).map(([wrong, right]) => ({
    pattern: word(wrong),
    hintDe: 'Diese Schreibung gibt es nicht.',
    suggest: () => right,
  })),
  {
    pattern: word("un po(?!')"),
    hintDe: 'Kurzform von „poco“: mit Apostroph.',
    suggest: () => 'un po’',
  },
  {
    pattern: word(`un (?:${FEMININE_VOWEL})`),
    hintDe: 'Weibliche Wörter mit Vokal am Anfang bekommen un’ mit Apostroph.',
    suggest: (m) => s(m).replace(/^un /i, 'un’'),
  },
  {
    pattern: word(`un' ?(?:${MASCULINE_VOWEL})`),
    hintDe: 'Männliche Wörter bekommen un ohne Apostroph.',
    suggest: (m) => s(m).replace(/^un' ?/i, 'un '),
  },
  {
    pattern: word('(?:il|un) (?:s[bcdfglmnpqrtvz]|z|gn|ps)\\p{L}+'),
    hintDe: 'Vor s + Konsonant, z, gn und ps steht lo oder uno.',
    suggest: (m) => s(m).replace(/^il /i, 'lo ').replace(/^un /i, 'uno '),
  },
  {
    pattern: word('i (?:s[bcdfglmnpqrtvz]|z|gn|ps|[aeiou])\\p{L}+', 'gu'),
    hintDe: 'Vor Vokal, s + Konsonant, z, gn und ps steht im Plural gli.',
    suggest: (m) => s(m).replace(/^i /, 'gli '),
  },
  {
    pattern: word('il (?:[aeou]|i(?=[^o])|h)\\p{L}+', 'gu'),
    hintDe: 'Vor Vokal wird der Artikel zu l’.',
    suggest: (m) => s(m).replace(/^il /, 'l’'),
  },
  {
    pattern: word(`la (?:${FEMININE_VOWEL})`),
    hintDe: 'Vor Vokal wird la zu l’.',
    suggest: (m) => s(m).replace(/^la /i, 'l’'),
  },
  {
    pattern: word('la (?:problema|programma|cinema|sistema|clima|tema)'),
    hintDe: 'Das Wort ist männlich, trotz -a.',
    suggest: (m) => s(m).replace(/^la /i, 'il '),
  },
  {
    pattern: word('il (?:mano|foto|radio)'),
    hintDe: 'Das Wort ist weiblich, trotz -o.',
    suggest: (m) => s(m).replace(/^il /i, 'la '),
  },
  {
    pattern: word('(?:di|a|da|in|su) (?:il|lo|la|i|gli|le)', 'gu'),
    hintDe: 'Präposition und Artikel verschmelzen zu einem Wort.',
    suggest: (m) => {
      const [prep, art] = s(m).split(' ');
      return ARTICULATED[prep][art];
    },
  },
  {
    pattern: word(
      '(?:ho|hai|ha|abbiamo|avete|hanno) (?:andat|venut|arrivat|partit|uscit|entrat|tornat|rimast|stat|nat|diventat|riuscit)[oaie]',
    ),
    hintDe: 'Dieses Verb bildet die Vergangenheit mit essere, zum Beispiel „sono andato/a“.',
  },
  {
    pattern: word('sono (?:avuto|dormito|lavorato|parlato|mangiato|studiato|comprato)'),
    hintDe: 'Dieses Verb bildet die Vergangenheit mit avere.',
    suggest: (m) => s(m).replace(/^sono/i, 'ho'),
  },
  {
    pattern: word('(?:mi|ti|gli|le|ci|vi) piace (?:molto |tanto )?(?:i|gli|le)'),
    hintDe: 'Bei mehreren Dingen steht piacciono.',
    suggest: (m) => s(m).replace('piace', 'piacciono'),
  },
  {
    pattern: word('più (?:meglio|migliore|peggio|peggiore)'),
    hintDe: 'meglio und migliore sind schon gesteigert, ohne più.',
    suggest: (m) => s(m).replace(/^più /i, ''),
  },
  {
    pattern: word('(?:io )?sono (?:\\d+|venti|trenta|quaranta|cinquanta) anni(?! che)'),
    hintDe: 'Das Alter steht mit avere: „Ho … anni“.',
    suggest: (m) => s(m).replace(/sono/i, 'ho'),
  },
  {
    pattern: word('in (?:Roma|Milano|Berlino|Vienna|Napoli|Torino|Firenze|Venezia|Bologna|Monaco|Amburgo)', 'gu'),
    hintDe: 'Vor Städten steht a.',
    suggest: (m) => s(m).replace(/^in /, 'a '),
  },
  {
    pattern: word('a (?:Italia|Germania|Francia|Spagna|Austria|Svizzera|Sicilia|Sardegna|Toscana)', 'gu'),
    hintDe: 'Vor Ländern und Regionen steht in.',
    suggest: (m) => s(m).replace(/^a /, 'in '),
  },
  {
    pattern: word(
      '(?:il|la) (?:mio|mia|tuo|tua|suo|sua|nostro|nostra|vostro|vostra) (?:madre|padre|fratello|sorella|marito|moglie|figlio|figlia|nonno|nonna|zio|zia|cugino|cugina)(?! (?:maggiore|minore|più|grande|piccol|preferit|di|che|del|della))',
    ),
    hintDe: 'Bei einzelnen Verwandten fällt der Artikel weg.',
    suggest: (m) => s(m).replace(/^(?:il|la) /i, ''),
  },
  {
    pattern: word('(?:ogni|qualche) (?:giorni|anni|mesi|settimane|volte|amici|persone|ore|cose|minuti|libri)'),
    hintDe: 'Nach ogni und qualche steht immer der Singular.',
  },
  {
    pattern: word('molto (?:persone|amiche|cose|volte|ore)'),
    hintDe: 'Vor einem Nomen richtet sich molto nach dem Nomen: molte.',
    suggest: (m) => s(m).replace(/^molto/i, 'molte'),
  },
  {
    pattern: word('molto (?:amici|giorni|anni|libri|soldi|turisti|problemi)'),
    hintDe: 'Vor einem Nomen richtet sich molto nach dem Nomen: molti.',
    suggest: (m) => s(m).replace(/^molto/i, 'molti'),
  },
  {
    pattern: word("c'è (?:due|tre|quattro|cinque|sei|molti|molte|tanti|tante|alcuni|alcune)"),
    hintDe: 'Bei mehreren Dingen steht ci sono.',
    suggest: (m) => s(m).replace(/^c'è/i, 'ci sono'),
  },
  {
    pattern: new RegExp(`(^|[.,;:!?]\\s*)(se (?:io |tu |lui |lei |noi )?${CONDITIONAL})(?![\\p{L}])`, 'giu'),
    hintDe: 'Nach se steht kein Condizionale, sondern der Congiuntivo: „Se avessi tempo, verrei.“',
  },
  {
    pattern: word('(?:penso|credo) che (?:lui |lei |tu )?(?:è|ha|hai|sei|sono|hanno)'),
    hintDe: 'Nach „penso che“ und „credo che“ steht der Congiuntivo, zum Beispiel sia oder abbia.',
  },
  {
    pattern: word('(?:comincio|cominciamo|comincia|cominciato|provato|riesco|riusciamo|riuscito|riuscita) (?:di|per) \\p{L}+(?:are|ere|ire)'),
    hintDe: 'Dieses Verb verlangt a vor dem Infinitiv.',
    suggest: (m) => s(m).replace(/ (?:di|per) /i, ' a '),
  },
  {
    pattern: word('(?:finito|smesso|deciso) (?:a|per) \\p{L}+(?:are|ere|ire)'),
    hintDe: 'Dieses Verb verlangt di vor dem Infinitiv.',
    suggest: (m) => s(m).replace(/ (?:a|per) /i, ' di '),
  },
  {
    pattern: new RegExp(`(\\p{Ll} )(${NATIONALITIES})(?![\\p{L}])`, 'gu'),
    hintDe: 'Nationalitäten und Sprachen schreibt man klein.',
    suggest: (m) => s(m).toLowerCase(),
  },
  {
    pattern: new RegExp(`(^|[^\\p{L}'])((${REPEATABLE_WORDS}) \\3)(?![\\p{L}'])`, 'giu'),
    hintDe: 'Das Wort steht doppelt.',
    suggest: (m) => m[3],
  },
  {
    pattern: word('und|ich|ist|nicht|aber|oder|mit'),
    hintDe: 'Das ist ein deutsches Wort.',
  },
];

/**
 * Sucht typische Fehler, die sich ohne Internet sicher erkennen lassen.
 * Kein Ersatz für eine Korrektur: Ein Text ohne Treffer kann trotzdem Fehler enthalten.
 */
export function checkItalianWriting(text: string): WritingHint[] {
  const normalized = text.replace(/[’`´‘]/g, "'").replace(/[^\S\n]+/g, ' ');
  const hits: { index: number; hint: WritingHint }[] = [];
  const seen = new Set<string>();
  for (const rule of RULES) {
    rule.pattern.lastIndex = 0;
    let match = rule.pattern.exec(normalized);
    while (match) {
      const found = match[2];
      const key = `${found.toLowerCase()}|${rule.hintDe}`;
      if (!seen.has(key)) {
        seen.add(key);
        hits.push({
          index: match.index,
          hint: {
            found: found.replace(/'/g, '’'),
            suggestion: rule.suggest?.(match).replace(/'/g, '’'),
            hintDe: rule.hintDe,
          },
        });
      }
      // Das Trennzeichen gehört zum Fund, deshalb eine Stelle zurück für direkt folgende Wörter.
      rule.pattern.lastIndex = match.index + match[1].length + found.length;
      match = rule.pattern.exec(normalized);
    }
  }
  return hits.sort((a, b) => a.index - b.index).map((h) => h.hint);
}
