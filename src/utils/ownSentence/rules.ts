import { Analysis } from './lexicon';
import { Token } from './tokens';

/**
 * Woran man eine Regel im Satz erkennt. Ein Eintrag nennt Alternativen, eine Alternative ist eine Folge von
 * Wörtern, getrennt durch Leerzeichen:
 *   V.imperfetto.1s=avere,essere   Wortart mit Merkmalen und Grundform (Wortarten siehe Analysis)
 *   perché                         das Wort selbst
 *   /ssimo$/                       Muster
 *   a|b                            eins davon,  !a  alles andere,  a?  darf fehlen,  *  beliebig viele Wörter
 *   A & B                          beides kommt vor, egal in welcher Reihenfolge
 */
const PREP_ARTICLE = `/^(?:a|da|ne|su|de)(?:l|llo|ll'|lla|i|gli|lle)$/|al|del`;
const DA = `da|/^da(?:l|llo|ll'|lla|i|gli|lle)$/`;
const A = `a|ad|/^a(?:l|llo|ll'|lla|i|gli|lle)$/`;
const CLITIC = "mi|ti|si|ci|vi|lo|la|li|le|gli|ne|l'|m'|t'|s'|c'|v'";
const ADV = 'già|appena|mai|sempre|ancora|anche|più|proprio|spesso|molto|bene|poi|subito|quasi|solo|non|tutti|davvero';
const TO_A = 'cominciare,iniziare,continuare,riuscire,provare,aiutare,abituarsi,imparare,andare,venire,pensare';
const TO_DI = 'finire,smettere,cercare,decidere,dimenticare,ricordare,ricordarsi,sperare,credere,promettere,chiedere,dire,pensare,accorgersi,fidarsi,rendersi';
const perfect = (aux: string) => `${aux} ${ADV}? ${ADV}? P`;

export const SENTENCE_RULES: Record<string, string[]> = {
  'g-satzbau-basis': ['V'],
  'g-lei-tu': ['V.2s', 'lei', 'V.3s'],
  'g-plural': ['N.p', '!un|una|uno|il|la N.special'],
  'g-artikel-bestimmt': ["il|lo|la|l'|i|gli|le N|A|/^\\p{L}{3,}/"],
  'g-artikel-unbestimmt': ["un|uno|una|un' N|A|/^\\p{L}{3,}/"],
  'g-essere-avere': ['V=essere,avere'],
  'g-adjektive': ['A', '/^(?:mi|tu|su)(?:o|a|e|ei|oi)$|^[nv]ostr[oaie]$/'],
  'g-presente': ['V.presente.reg'],
  'g-unregel-a1': ['V=fare,andare,venire,bere'],
  'g-modalverben': ['V=potere,volere,dovere', 'non'],
  'g-fragen-uhrzeit': ["dove|dov'|quando|come|com'|chi|che|cosa|cos'|quanto|quanta|quanti|quante|quale|quali|qual|perché", "V=essere l'|le"],
  'g-praepositionen': ['V=piacere', `${A}|in|di|d'|con|per|${DA}|tra|fra`],
  'g-questo-quello': ["/^quest[oaie']$|^que(?:l|llo|ll'|lla|i|gli|lli|lle)$/"],
  'g-possessivi': ['/^(?:mi|tu|su)(?:o|a|e|ei|oi)$|^[nv]ostr[oaie]$/', 'il|la|i|le loro'],
  'g-ort-praepositionen': [`${A}|in|${PREP_ARTICLE}|${DA}|su`],
  'g-besondere-nomen': ['N.special'],
  'g-teilungsartikel': ["/^de(?:l|llo|ll'|lla|i|gli|lle)$/", "po' di|d'", "/^(?:chil[oi]|etto|etti|litr[oi]|bottigli[ae]|bicchier[ei]|tazz[ae]|pacc[oh]i?|fett[ae]|mezzo|scatol[ae]|pezz[oi])$/ di|d'"],
  'g-ci-ort': ["ci|c' V", 'I.ci', 'V.ci'],
  'g-bello-buono': ['A=bello,buono'],
  'g-unregel-a1b': ['V=dire,dare,stare,uscire,sapere'],
  'g-zahlen-gross': ['W.big'],
  'g-herkunft': ['A.nat', "V=essere di|d'", `V=venire ${DA}`],
  'g-preposizioni-articolate': [PREP_ARTICLE],
  'g-reflexive': ["mi|m' V.1s", "ti|t' V.2s", "si|s' V.3s|V.3p", 'ci V.1p', 'vi V.2p', 'I.mi|I.ti|I.si|I.ci|I.vi', 'V.imperativo.refl'],
  'g-passato-avere': [perfect('V.presente=avere')],
  'g-passato-essere': [perfect('V.presente=essere')],
  'g-imperfetto': ['V.imperfetto'],
  'g-pp-vs-imp': [`V.imperfetto & ${perfect('V.presente=avere,essere')}`],
  'g-futuro': ['V.futuro'],
  'g-condizionale': ['V.condizionale'],
  'g-pronomen-direkt': ["lo|la|l'|li|le|ne|mi|ti|ci|vi V", 'I.lo|I.la|I.li|I.le|I.ne', 'V.lo|V.la|V.li|V.le|V.ne'],
  'g-pronomen-indirekt': ['mi|ti|le|gli|ci|vi V', 'I.mi|I.ti|I.le|I.gli|I.ci|I.vi', 'V.mi|V.le|V.gli|V.ci', '/^glie/'],
  'g-komparativ': ['più|meno', '/issim[oaie]$/', '/^(?:miglior|peggior|maggior|minor)[ei]?$/|meglio|peggio'],
  'g-konnektoren-a2': ['perché|quindi|però|mentre|quando|se|poi|siccome|così|allora|dunque|invece|anche'],
  'g-pronomen-personen': [`mi|ti|ci|vi|gli|lo|la|li|le|l' V`],
  'g-partizip-angleichung': [`lo|la|li|le|l'|ne ${perfect('V=avere')}`],
  'g-imperativo-pronomen': ['V.imperativo.encl', 'non I', `${CLITIC} V.imperativo`, 'V.imperativo.refl', `non ${CLITIC} I`],
  'g-adverbien-mente': ['/mente$/|bene|male|molto'],
  'g-qualche-alcuni': ['qualche|alcuni|alcune|ogni|tutto|tutta|tutti|tutte'],
  'g-vergleich-che': [`più|meno|/^(?:miglior|peggior)[ei]$/|meglio * di|d'|/^de/|che`, 'come', '/^(?:miglior|peggior)[ei]$/|meglio'],
  'g-stare-per': ['V=stare per I'],
  'g-sapere-conoscere': ['V=sapere,conoscere', 'P=sapere,conoscere', 'I=sapere,conoscere'],
  'g-ci-vuole': ['ci V=volere', 'ci V=mettere', 'V=avere bisogno', 'V=servire'],
  'g-zeit-praepositionen': ['N.time fa', `${DA}|tra|fra|per|in * N.time`, `${DA} quando`],
  'g-doppelte-verneinung': ['non * mai|più|niente|nulla|nessuno|nessuna|nessun|ancora|neanche|nemmeno', 'nessuno|niente|mai|neanche|nemmeno'],
  'g-imperativo': ['V.imperativo', 'non I'],
  'g-gerundio': ['V=stare G'],
  'g-trapassato': [perfect('V.imperfetto=avere,essere')],
  'g-pronomi-kombi': ["me|te|ce|ve|se lo|la|li|le|ne|l' V", "/^glie(?:lo|la|li|le|ne|l')$/ V", '/(?:glie|me|te|ce|ve|se)(?:lo|la|li|le|ne)$/'],
  'g-relativ': ['N|quello|quella|quelli|quelle|/^\\p{L}{3,}/ che', 'cui', 'il|la|i|le|al|alla|del|della|nel|nella|con|per quale|quali'],
  'g-indefinit': ['qualcuno|qualcuna|qualcosa|nessuno|nessuna|nessun|niente|nulla|ogni|ognuno|ognuna|ciascuno|chiunque|qualche'],
  'g-congiuntivo-pres': ['che * V.congiuntivoPresente'],
  'g-cong-vs-ind': ['che * V.congiuntivoPresente|V.presente', 'secondo me|te * V'],
  'g-condizionale-passato': [perfect('V.condizionale=avere,essere')],
  'g-periodo-1-2': ["se|s' * V * V", "V * se|s' * V"],
  'g-si-impersonale': ["si|s' ne? V.3s|V.3p"],
  'g-konnektoren-b1': ["benché|sebbene|nonostante|affinché|tuttavia|perciò|purché|malgrado|dunque|infatti|dall'"],
  'g-discorso-indiretto': ['V=dire,chiedere,domandare,rispondere,raccontare|P=dire,chiedere,domandare,rispondere,raccontare * che|se|di'],
  'g-zeitenfolge-nebensatz': ['prima di|che', "dopo I", 'appena|dopo', 'V * dopo che'],
  'g-verben-praeposition': [
    `V=${TO_A}|P=${TO_A}|I=${TO_A} * ${A}`, `V=${TO_DI}|P=${TO_DI}|I=${TO_DI} * di|d'`, `/^dipend/ ${DA}`, "bisogno|voglia|paura di|d'",
  ],
  'g-fare-lasciare': ['V=fare,lasciare|P=fare,lasciare|I=fare,lasciare I'],
  'g-alterati': ['N.alt', '/(?:in|ett|acci|ell)[oaie]$|on[ei]$|accio$|accia$/'],
  'g-passivo-b1': [`${perfect('V=essere,venire')}.avere`, "V=essere,venire /^stat[oaie]$/ P", "si|s' V.3s|V.3p"],
  'g-chi-quello-che': ['quello|quel|ciò che', 'chi * V'],
  'g-modali-passato': [`V=avere,essere ${ADV}? P=potere,volere,dovere`, 'V.imperfetto=potere,volere,dovere'],
  'g-congiuntivo-passato': [perfect('V.congiuntivoPresente=avere,essere')],
  'g-riflessivi-b1': [perfect("mi|ti|si|ci|vi|m'|t'|s'|c'|v' V=essere"), 'I.mi|I.ti|I.si|I.ci|I.vi', 'si|ci|vi V'],
  'g-cong-passato': [perfect('V.congiuntivoPresente=avere,essere')],
  'g-cong-imperfetto': ['V.congiuntivoImperfetto'],
  'g-periodo-3': [perfect('V.congiuntivoImperfetto=avere,essere')],
  'g-concordanza': ['che * V'],
  'g-passiv': [perfect('V=essere,venire,andare'), "si|s' V.3s|V.3p"],
  'g-indirekte-rede': ['V=dire,chiedere,domandare,rispondere,raccontare|P=dire,chiedere,domandare,rispondere,raccontare * che|se', 'V.condizionale=essere,avere P'],
  'g-futuro-anteriore': [perfect('V.futuro=avere,essere')],
  'g-passato-remoto': ['V.passatoRemoto'],
  'g-partizipial-gerundial': ['G', 'una volta P'],
  'g-pronominalverben': ["ce|me|te|se|ve la|l' V", 'ci V=volere,mettere,tenere', '/(?:cela|sela|mela|tela|vela|rci)$/'],
  'g-register-diskurs': ['quindi|guarda|senti|insomma|pertanto|merito|grato|grata|dunque|allora|cioè|comunque'],
  'g-stilistik-idiome': ["regola d' arte", 'acqua in bocca', "batter d' occhio", 'testa al toro'],
};

function matchesAnalysis(part: string, analyses: Analysis[]): boolean | null {
  const match = part.match(/^([NAVIPGW])((?:\.\w+)*)(?:=(.+))?$/);
  if (!match) return null;
  const [, pos, attributes, lemmas] = match;
  const wanted = attributes.split('.').filter(Boolean);
  return analyses.some(
    (a) =>
      a.pos === pos &&
      (!lemmas || lemmas.split(',').includes(a.lemma)) &&
      wanted.every((w) => [a.tense, a.person, a.n, a.g, a.aux].includes(w as never) || a.tags?.includes(w)),
  );
}

function matchesItem(item: string, token: Token): boolean {
  const negated = item.startsWith('!');
  // Muster können selbst einen senkrechten Strich enthalten.
  const parts = (negated ? item.slice(1) : item).match(/\/.+?\/(?=\||$)|[^|]+/g) ?? [];
  const hit = parts.some((part) => {
    if (part.startsWith('/')) return new RegExp(part.slice(1, -1), 'u').test(token.word);
    return matchesAnalysis(part, token.analyses) ?? token.word === part;
  });
  return hit !== negated;
}

function matchesAt(items: string[], tokens: Token[], at: number): boolean {
  if (items.length === 0) return true;
  const [item, ...rest] = items;
  if (item === '*') {
    for (let i = at; i <= tokens.length; i += 1) if (matchesAt(rest, tokens, i)) return true;
    return false;
  }
  if (item.endsWith('?')) {
    if (matchesAt(rest, tokens, at)) return true;
    return at < tokens.length && matchesItem(item.slice(0, -1), tokens[at]) && matchesAt(rest, tokens, at + 1);
  }
  return at < tokens.length && matchesItem(item, tokens[at]) && matchesAt(rest, tokens, at + 1);
}

export function usesRule(cardId: string, tokens: Token[]): boolean {
  return (SENTENCE_RULES[cardId] ?? []).some((rule) =>
    rule.split(' & ').every((part) => {
      const items = part.split(' ');
      return tokens.some((_, i) => matchesAt(items, tokens, i));
    }),
  );
}
