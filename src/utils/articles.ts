/** Erklärt die Artikel, mit denen Nomen in der Vokabelliste stehen: Geschlecht, Zahl und warum gerade diese Form. */

/** Nomen, die mit l’ beginnen und weiblich sind; der Artikel allein verrät das nicht. */
const FEMININE_L = new Set(
  ('abitudine accuratezza acqua adolescenza agenzia alternativa amica amicizia ambulanza ansia apertura arancia aria arte ' +
    'associazione attività attrice autorità auto avventura azienda eccellenza economia edicola educazione efficienza ' +
    'eleganza emozione energia entrata epoca erba esistenza esperienza espressione estate età farmacia identità idea ' +
    'igiene imprenditoria impresa impressione industria infanzia infermiera inflazione influenza informazione innovazione ' +
    'insalata integrazione intenzione intervista ipotesi iscrizione istruzione impiegata immagine immigrazione importanza ' +
    'offerta ombra onda opera operazione opinione opportunità ora organizzazione origine uguaglianza università uscita uva ' +
    'occasione isola italia austria inghilterra europa iva').split(' '),
);
/** Personen mit l’, bei denen beides geht: l’insegnante kann ein Mann oder eine Frau sein. */
const EITHER_L = new Set(['insegnante', 'artista', 'adolescente', 'ospite', 'utente']);

type Gender = 'm' | 'f' | 'both';

export interface ArticleNote {
  /** Nomen mit Artikel, wie in der Vokabel, z. B. „il pane“. */
  phrase: string;
  /** „männlich“, „weiblich, Mehrzahl“ … */
  grammar: string;
  /** Warum diese Form des Artikels. */
  reason: string;
  /** Das Gegenstück „ein/eine“ oder „der/die/das“. */
  other?: string;
}

const GENDER_LABEL: Record<Gender, string> = {
  m: 'männlich',
  f: 'weiblich',
  both: 'männlich oder weiblich',
};

/** Vor diesen Anfängen heißt es lo, uno und gli: s + Konsonant, z, gn, ps, pn, x, y. */
const needsLo = (noun: string) => /^(s[^aeiouàèéìòù]|z|gn|ps|pn|x|y)/i.test(noun);
const startsWithVowel = (noun: string) => /^h?[aeiouàèéìòù]/i.test(noun);
const beginning = (noun: string) => (/^s/i.test(noun) ? 's + Konsonant' : noun.slice(0, /^(gn|ps|pn)/i.test(noun) ? 2 : 1).toLowerCase());

function indefinite(noun: string, gender: 'm' | 'f'): string {
  if (gender === 'f') return startsWithVowel(noun) ? `un’${noun}` : `una ${noun}`;
  return needsLo(noun) ? `uno ${noun}` : `un ${noun}`;
}

function definite(noun: string, gender: 'm' | 'f'): string {
  if (startsWithVowel(noun)) return `l’${noun}`;
  if (gender === 'f') return `la ${noun}`;
  return needsLo(noun) ? `lo ${noun}` : `il ${noun}`;
}

function describe(article: string, noun: string, phrase: string): ArticleNote | null {
  const note = (gender: Gender, reason: string, other?: string, plural = false): ArticleNote => ({
    phrase,
    grammar: `${GENDER_LABEL[gender]}, ${plural ? 'Mehrzahl' : 'Einzahl'}`,
    reason,
    other,
  });
  const ein = (gender: 'm' | 'f') => `„ein${gender === 'f' ? 'e' : ''}“: ${indefinite(noun, gender)}`;
  const the = (gender: 'm' | 'f') => `„der/die/das“: ${definite(noun, gender)}`;
  switch (article) {
    case 'il':
      return note('m', 'il steht bei männlichen Wörtern vor einem normalen Konsonanten.', ein('m'));
    case 'lo':
      return note('m', `lo steht statt il, weil ${noun} mit ${beginning(noun)} beginnt.`, ein('m'));
    case 'la':
      return note('f', 'la steht bei weiblichen Wörtern vor einem Konsonanten.', ein('f'));
    case 'l’': {
      const key = noun.toLowerCase();
      const gender: Gender = EITHER_L.has(key) ? 'both' : FEMININE_L.has(key) ? 'f' : 'm';
      const other = gender === 'both' ? `„ein“: un ${noun} (Mann), un’${noun} (Frau)` : ein(gender);
      return note(gender, `l’ ist ${gender === 'f' ? 'la' : gender === 'm' ? 'il/lo' : 'il oder la'}, verkürzt vor einem Vokal.`, other);
    }
    case 'i':
      return note('m', 'i ist die Mehrzahl von il.', undefined, true);
    case 'gli':
      return note('m', `gli ist die Mehrzahl von lo und l’ (vor Vokal, s + Konsonant, z).`, undefined, true);
    case 'le':
      return note('f', 'le ist die Mehrzahl von la und weiblichem l’.', undefined, true);
    case 'un':
      return note('m', 'un heißt „ein“ bei männlichen Wörtern.', the('m'));
    case 'uno':
      return note('m', `uno steht statt un, weil ${noun} mit ${beginning(noun)} beginnt.`, the('m'));
    case 'una':
      return note('f', 'una heißt „eine“ bei weiblichen Wörtern.', the('f'));
    case 'un’':
      return note('f', 'un’ ist una, verkürzt vor einem Vokal.', the('f'));
    default:
      return null;
  }
}

const ARTICLE_PATTERN = /^(?:(il|lo|la|i|gli|le|un|uno|una)\s+|(l|un)['’]\s*)([a-zà-ù]+)/i;

/**
 * Alle Nomen mit Artikel in einem Vokabeleintrag, auch in „il pane / il formaggio“.
 * Ganze Sätze („La ringrazio.“) gehören nicht dazu, sie beginnen groß oder enden mit Satzzeichen.
 */
export function getArticleNotes(it: string): ArticleNote[] {
  if (/[.!?…]$/.test(it.trim())) return [];
  return it.split(/[/,]/).flatMap((raw) => {
    const part = raw.replace(/\s*\([^)]*\)/g, '').trim();
    const match = part.match(ARTICLE_PATTERN);
    if (!match) return [];
    const [, plain, elided, noun] = match;
    const article = elided ? `${elided.toLowerCase()}’` : plain.toLowerCase();
    // „il mio“ oder „l’altro“ sind keine Nomen.
    if (/^(mio|mia|tuo|tua|suo|sua|loro|primo|secondo|uno|altro|altra|volta)$/i.test(noun)) return [];
    const note = describe(article, noun, part);
    return note ? [note] : [];
  });
}
