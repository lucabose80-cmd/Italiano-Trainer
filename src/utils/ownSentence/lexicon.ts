import { DIALOGUE_BANK } from '../../data/dialogueBank';
import { GRAMMAR_BANK } from '../../data/grammarBank';
import { READING_BANK } from '../../data/readingBank';
import { getVerbForm, getVerbPersons, VERB_BANK } from '../../data/verbBank';
import { mkPatternVerb } from '../../data/verbFactory';
import { VOCAB_BANK } from '../../data/vocabBank';
import { VerbEntry, VerbPronoun, VerbTense } from '../../types/italian';

/**
 * Wörterbuch für die Prüfung eigener Sätze: jede Wortform der App mit dem, was über sie bekannt ist.
 * Nur wo Genus, Zahl oder Person sicher feststehen, sind sie eingetragen; sonst bleibt das Feld leer.
 */

export type Gender = 'm' | 'f';
export type GNumber = 's' | 'p';
export type Person = '1s' | '2s' | '3s' | '1p' | '2p' | '3p';
/** N Nomen, A Adjektiv, V gebeugtes Verb, I Infinitiv, P Partizip, G Gerundium, W sonstiges Wort. */
export type Pos = 'N' | 'A' | 'V' | 'I' | 'P' | 'G' | 'W';

export interface Analysis {
  pos: Pos;
  lemma: string;
  g?: Gender;
  n?: GNumber;
  tense?: VerbTense;
  person?: Person;
  aux?: 'avere' | 'essere';
  /** Weitere Merkmale für die Regelmuster: reg, special, time, nat, alt, refl oder das angehängte Pronomen. */
  tags?: string[];
  verb?: VerbEntry;
}

const words = (text: string) => new Set(text.trim().split(/\s+/));

const PERSON_OF: Record<VerbPronoun, Person> = { io: '1s', tu: '2s', lui_lei: '3s', noi: '1p', voi: '2p', loro: '3p' };
export const PRONOUN_OF = Object.fromEntries(Object.entries(PERSON_OF).map(([k, v]) => [v, k])) as Record<Person, VerbPronoun>;

const SIMPLE_TENSES: VerbTense[] = [
  'presente', 'imperfetto', 'futuro', 'condizionale', 'imperativo', 'congiuntivoPresente', 'congiuntivoImperfetto', 'passatoRemoto',
];

/** Genus von Nomen, deren Eintrag oder Endung es nicht zeigt. */
const FEMININE = words(`arancia estate insalata auto edicola ombra entrata uscita influenza infermiera ambulanza erba onda aria azienda autostrada
  uva impressione alternativa abitudine informazione emozione ipotesi intenzione energia economia immigrazione integrazione associazione infanzia
  ansia idea operazione esistenza arte attrice intervista espressione epoca origine avventura offerta industria occasione iscrizione importanza
  istruzione educazione immagine opera agenzia organizzazione attività impresa autorità uguaglianza età università amicizia acqua amica isola
  mano foto radio moto bici metro notte carne neve chiave madre moglie gente classe parte estate opinione televisione tv ora colazione cena
  sorella figlia nonna zia cugina ragazza donna bambina signora amiche`);
const MASCULINE = words(`errore esempio esercizio armadio ascensore indirizzo orecchio animale uccello albero aereo orologio autunno inverno anno affitto
  inquilino ingresso asciugamano oggetto amore est ovest esame operaio impiegato avvocato angolo incidente estero etto aglio antipasto inizio adulto
  anziano anello oro arrivo incontro elenco odore osso attore articolo argomento impegno interesse aspetto autore esercito esperto appuntamento euro
  problema programma sistema clima tema film bar sport autobus caffè tè hotel albergo appartamento amico uomo occhio ombrello ufficio giorno pane mese
  latte sale pepe fiore padre fiume mare ponte ristorante cane pesce dente piede nome paese signore dottore professore zio nonno cugino bambino ragazzo
  papà cinema computer olio aeroporto ospedale aperitivo orario atteggiamento orgoglio augurio aumento incendio inquinamento equilibrio investimento`);
const TIME = words(`giorno giorni mattina mattine mattino sera sere notte notti pomeriggio settimana settimane mese mesi anno anni ora ore minuto minuti volta volte
  estate estati inverno primavera autunno weekend weekend momento momenti secolo secoli lunedì martedì mercoledì giovedì venerdì sabato domenica domeniche sabati
  gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre natale pasqua vacanza vacanze tempo secondo secondi fine attimo`);

const ADJECTIVES = words(`caldo freddo tiepido fresco salato piccolo nuovo lento pieno vuoto libero occupato bianco nero rosso lontano aperto chiuso leggero calmo nervoso pulito
  sporco caro economico giallo grigio malato sano bagnato ricco crudo cotto stanco buono bello alto basso ottimo lungo corto antico moderno vero falso povero
  tedesco italiano austriaco svizzero spagnolo americano russo polacco turco preferito giusto sbagliato maturo squisito delizioso rumoroso affollato contento simpatico`);
const ADJECTIVES_E = words(`grande verde veloce giovane triste felice forte dolce gentile facile difficile interessante importante intelligente elegante normale semplice
  speciale enorme pesante utile inutile possibile impossibile francese inglese cinese giapponese portoghese divertente gentile debole terribile eccellente
  personale particolare breve recente presente attuale sociale naturale freschissime locale originale tradizionale vegetale`);
const NATIONALITIES = words(`tedesco italiano austriaco svizzero spagnolo americano russo polacco turco greco francese inglese cinese giapponese europeo portoghese straniero`);
/** Sehen aus wie Adjektive auf -o, werden aber auch als Nomen, Verb oder Adverb gebraucht. */
const NOT_ADJECTIVE = words('molto poco tanto troppo solo quanto tutto questo quello mio tuo suo nostro vostro altro stesso primo secondo terzo mezzo certo vicino ultimo prossimo colpito');

export const ESSERE_ONLY = words(`andare venire arrivare partire uscire tornare entrare restare rimanere nascere diventare morire stare essere piacere cadere sembrare
  ritornare riuscire succedere scappare crollare`);

/** Häufige Wörter, die keinen eigenen Vokabeleintrag haben, in eigenen Sätzen aber zu erwarten sind. */
const EXTRA_MASCULINE = words(`posto ritardo turista collega gatto cane fondo ghiaccio peccato punto colpo mezzogiorno pistacchio cioccolato lupo lato senso contatto tonno
  ritorno anticipo portafoglio giornalista gemello soccorso umore genio piccione toro formaggio pomodoro gelato biscotto panino dolce tavolo letto divano muro tetto pavimento
  specchio quadro armadio frigorifero forno piatto coltello cucchiaio bicchiere tovagliolo zucchero burro riso pollo prosciutto vino succo tè caffè viaggio treno aereo
  biglietto passaporto zaino regalo libro quaderno giornale telefono computer messaggio lavoro negozio mercato supermercato centro parco bosco lago cielo sole vento freddo
  caldo tempo compleanno matrimonio marito nipote figlio fratello nonno genitore vicino ospite cliente medico dentista insegnante maestro studente capo cameriere cuoco
  gioco calcio tennis nuoto concerto museo teatro castello palazzo corso compito esame voto dubbio motivo progetto sogno segreto errore problema programma cappotto vestito
  cappello pantalone maglione naso stomaco cuore sangue dolore raffreddore ordine conto prezzo sconto soldo denaro paese stato mondo modo tipo numero
  nome cognome indirizzo codice pacco fiore albero giardino balcone bagno soggiorno corridoio quartiere semaforo incrocio traffico inverno
  bisogno aiuto studio arrivo cambio uso inizio gusto pranzo ballo canto invito incontro ricordo consiglio controllo acquisto salto volo passo riposo guadagno risparmio
  disturbo trasporto deposito racconto ritardo sbaglio scherzo sospetto spettacolo rispetto abbraccio bacio saluto grido urlo sciopero risveglio parcheggio massaggio
  noleggio pagamento desiderio rimborso prestito divieto appunto abito divorzio melo aglio fungo limone peperone spinacio fagiolo salame tonno pesce miele pepe sale olio aceto tramezzino antipasto secondo contorno
  zio cugino bambino uomo ragazzo amico signore attore cantante scrittore poliziotto cuscino tappeto cassetto scaffale rasoio pettine sapone asciugamano ombrello occhiale guanto
  stivale sandalo calzino costume pigiama anello orologio cavallo topo coniglio leone elefante orso serpente uccello pesce pianoforte violino disegno film romanzo fumetto canale
  aeroporto ponte porto faro fiume monte prato campo temporale tuono fulmine arcobaleno pallone gol allenamento premio`);
const EXTRA_FEMININE = words(`giornata serata passeggiata fretta pena attesa massima attenzione fame sete goccia nuvola spina fonte guarigione chiacchiera gita allergia
  temperatura maratona battaglia candela merce decisione posizione emergenza carta bottiglia tazza torta pizza pasta zuppa bistecca mela pera arancia banana fragola patata
  carota cipolla insalata verdura frutta birra casa cucina camera porta finestra sedia lampada chiave borsa valigia giacca camicia gonna scarpa maglietta maglia sciarpa
  macchina bicicletta moto strada via piazza città chiesa scuola biblioteca banca posta farmacia stazione fermata spiaggia montagna campagna collina pioggia neve nebbia
  famiglia madre moglie nonna figlia sorella nipote amica ragazza signora maestra dottoressa collega lingua parola frase domanda risposta lezione pagina lettera penna matita
  foto musica canzone radio televisione partita squadra palestra piscina festa vacanza estate primavera testa mano gamba schiena pancia gola febbre medicina ricetta
  idea storia notizia verità bugia paura voglia fortuna cosa volta parte fine settimana mattina sera notte ora mezzanotte colazione cena merenda luce acqua aria terra
  causa nota prova cura visita firma pesca caccia chiamata domanda danza guida fuga multa offerta paga pausa ricerca scelta spesa spinta stima telefonata tosse vendita
  vista vincita consegna conferma condanna critica cucina firma modifica pratica predica replica scorta sfida sosta crema panna farina marmellata melanzana zucchina ciliegia uva anguria minestra salsa salsiccia bibita bevanda forchetta padella pentola coperta tenda doccia vasca
  scala stanza soffitta cantina cintura calza cravatta collana borsetta tasca nonna bambina donna vicina cugina zia attrice studentessa barca nave isola onda sabbia pianta
  foglia rosa erba stella luna mucca pecora gallina farfalla ape volpe scimmia tigre balena mosca zanzara chitarra mostra commedia trasmissione gara bandiera cartolina tassa truffa vela`);
const EXTRA_ADJECTIVES = words(`vecchio diverso doppio positivo negativo allergico vegetariano vegano frizzantissimo misto sereno nuvoloso meraviglioso faticoso biologico morbido
  costoso complicato autentico piovoso amaro gustoso saporito rumoroso silenzioso tranquillo pericoloso noioso curioso famoso generoso nervoso prezioso goloso coraggioso
  fantastico romantico classico pubblico privato politico storico tecnico pratico comodo scomodo largo stretto profondo caro raro sano magro grasso biondo castano moro
  timido allegro serio strano sicuro pronto perfetto esatto completo intero vivo morto unico basso alto rotto bagnato asciutto acido piccante solido liquido chiaro scuro azzurro rosso duro fermo calmo pieno vuoto giusto`);
const EXTRA_ADJECTIVES_E = words(`uguale fondamentale sostenibile familiare fragile morale centrale totale principale finale mondiale nazionale internazionale musicale culturale
  incredibile sensibile piacevole probabile affidabile grave capace differente potente recente efficace vivace urgente paziente prudente divertente deludente abbondante
  arrogante pesante brillante stressante rilassante emozionante affascinante croccante piccante migliore peggiore maggiore minore marrone arancione comune leale`);
/** Infinitiv, dazu Partizip oder „isc“, falls abweichend, und „+“ für essere. */
const EXTRA_VERBS = `iniziare sperare temere:temuto sposare lavare svegliare alzare riposare vestire fermare scaldare visitare noleggiare spostare fotografare
  significare:significato+ mancare+ bastare+ importare+ costare+ durare+ esistere:esistito+ dipendere:dipeso+ garantire:isc preoccuparsi accomodarsi sbrigarsi arrabbiarsi
  rilassarsi lamentarsi annoiarsi ammalarsi truccarsi pettinarsi sentirsi vedersi incontrarsi trovarsi ricordarsi dimenticarsi mettersi:messo prepararsi bagnarsi asciugarsi
  sbagliarsi rendersi:reso iscriversi:iscritto cavare piovere:piovuto nevicare gestire:isc sostituire:isc condividere:condiviso richiedere:richiesto decidere:deciso
  riempire distruggere:distrutto difendere:difeso soffrire:sofferto offrire:offerto scoprire:scoperto uccidere:ucciso dividere:diviso correggere:corretto nascondere:nascosto
  dipingere:dipinto piangere:pianto vincere:vinto friggere:fritto cuocere:cotto spendere:speso rispondere:risposto accendere:acceso succedere:successo+ mordere:morso
  litigare sognare organizzare ordinare gustare odiare desiderare aspirare misurare pesare stirare spolverare sistemare riordinare riparare aggiustare montare caricare
  scaricare stampare fotocopiare spedire:isc unire:isc costruire:isc capire:isc guarire:isc punire:isc proibire:isc suggerire:isc ferire:isc tradire:isc sparire:isc+ fallire:isc
  bollire partire+ divertire vestire avvertire investire cucire bussare squillare gridare urlare sussurrare chiacchierare respirare tossire:isc starnutire:isc
  esprimere:espresso scommettere:scommesso ammettere:ammesso trasmettere:trasmesso contattare sorprendere:sorpreso comprendere:compreso imprendere attendere:atteso stendere:steso
  prendersi:preso godere temere:temuto battere combattere ripetere cedere:ceduto`;

const FUNCTION_WORDS = `a ad al allo all' alla ai agli alle di d' del dello dell' della dei degli delle da dal dallo dall' dalla dai dagli dalle in nel nello nell' nella nei negli nelle
  su sul sullo sull' sulla sui sugli sulle con per tra fra senza sotto sopra dentro fuori davanti dietro accanto vicino lontano verso contro durante dopo prima fino oltre attraverso secondo tranne
  presso insieme lungo entro il lo la l' i gli le un uno una un' io tu lui lei noi voi loro egli ella essi esse me te sé mi ti si ci vi ne m' t' s' c' v' n' ce ve se
  glielo gliela glieli gliele gliene gliel' che chi cui quale quali qual cosa cos' quanto quanta quanti quante quant' quando dove dov' come com' perché e ed o od oppure ma però quindi allora poi
  mentre se siccome poiché anche anch' neanche neanch' nemmeno neppure né non mai più già ancora sempre spesso qualche alcuni alcune alcun alcuno alcuna ogni ognuno ognuna ciascuno ciascuna ciascun chiunque
  qualcuno qualcuna qualcosa qualcos' nessuno nessun nessuna nessun' niente nulla tutto tutta tutti tutte tutt' troppo troppa troppi troppe molto molta molti molte molt' poco poca pochi poche po' tanto tanta tanti tante tant'
  parecchio parecchia parecchi parecchie questo questa questi queste quest' quel quello quell' quella quei quegli quelli quelle ciò stesso stessa stessi stesse altro altra altri altre altr' altrui
  oggi ieri domani dopodomani adesso ora subito presto tardi stasera stamattina stanotte qui qua lì là laggiù lassù insomma magari forse proprio appena quasi circa almeno soltanto solo invece infatti
  comunque dunque perciò pertanto tuttavia eppure anzi bene male ben mal meglio peggio benché sebbene nonostante affinché purché malgrado finché affatto pure pur anziché sì no ok ciao grazie prego
  ecco eccomi eccolo eccola buongiorno buonasera buonanotte arrivederci scusi scusa per favore volta volte dai ecc via indietro avanti giù su intorno attorno apposta piuttosto abbastanza assai
  mio mia miei mie tuo tua tuoi tue suo sua suoi sue nostro nostra nostri nostre vostro vostra vostri vostre propria proprio propri proprie primo prima primi prime secondo seconda terzo terza quarto quarta
  quinto quinta sesto sesta settimo settima ottavo ottava nono nona decimo decima ultimo ultima ultimi ultime prossimo prossima prossimi prossime mezzo mezza mezz' signora signor signore signori dottor
  euro internet tv ed eh ah oh beh merito grato sud nord est ovest auto week-end smartphone app email mail online ok`;

const NUMBERS = `zero uno due tre quattro cinque sei sette otto nove dieci undici dodici tredici quattordici quindici sedici diciassette diciotto diciannove`;
const NUMBER = /^(?:\d[\d.,:]*|(?:(?:venti?|trenta?|quaranta?|cinquanta?|sessanta?|settanta?|ottanta?|novanta?)(?:uno?|due|tr[eé]|quattro|cinque|sei|sette|otto|nove)?|(?:due|tre|quattro|cinque|sei|sette|otto|nove)?cento\w*|mille\w*|\w+mila|milion[ei]|miliard[oi]))$/;
const ORDINAL = /^(?:prim|second|terz|quart|quint|sest|settim|ottav|non|decim)[oaie]$|^\w{4,}esim[oaie]$/;

const lexicon = new Map<string, Analysis[]>();
/** Alle Wörter, die in richtigen Sätzen der App stehen, auch ohne weitere Angaben. */
const seen = new Set<string>();

function add(form: string, analysis: Analysis) {
  const key = form.toLowerCase().replace(/’/g, "'");
  const list = lexicon.get(key) ?? [];
  const same = list.some(
    (a) => a.pos === analysis.pos && a.lemma === analysis.lemma && a.g === analysis.g && a.n === analysis.n &&
      a.tense === analysis.tense && a.person === analysis.person && a.tags?.join() === analysis.tags?.join(),
  );
  if (!same) lexicon.set(key, [...list, analysis]);
}

/** „un’amica“ → un’ + amica, „dov’è“ → dov’ + è; Satzzeichen fallen weg. */
export function splitWords(text: string): string[] {
  return (text.replace(/[’`´‘]/g, "'").match(/[\p{L}\d][\p{L}\d.,:-]*[\p{L}\d]'?|[\p{L}\d]'?/gu) ?? []).flatMap((w) => w.split(/[,:]/)).filter(Boolean);
}

export function pluralOf(word: string, g?: Gender): string | null {
  const irregular: Record<string, string> = {
    uomo: 'uomini', uovo: 'uova', mano: 'mani', dito: 'dita', braccio: 'braccia', amico: 'amici', medico: 'medici', greco: 'greci', simpatico: 'simpatici',
    antipatico: 'antipatici', austriaco: 'austriaci', bello: 'belli', paio: 'paia', ginocchio: 'ginocchia', labbro: 'labbra', dio: 'dei', zio: 'zii', osso: 'ossa',
  };
  if (irregular[word]) return irregular[word];
  if (/ista$|^collega$/.test(word) && g) return `${word.slice(0, -1).replace(/g$/, 'gh')}${g === 'f' ? 'e' : 'i'}`;
  if (/[àèéìòùy]$|[^aeiou]$|i$/.test(word) || /^(?:auto|foto|radio|moto|bici|cinema|metro|re|euro|video|frigo|euro|gorilla|specie|serie|crisi|sosia|tv)$/.test(word)) return word;
  if (/ista$|^collega$/.test(word)) return null;
  const stem = word.slice(0, -1);
  if (/[cg]a$/.test(word)) return `${stem}h${g === 'm' ? 'i' : 'e'}`;
  if (/[^aeiou][cg]ia$/.test(word)) return `${word.slice(0, -2)}e`;
  if (/[aeiou][cg]ia$/.test(word)) return `${stem}e`;
  if (/ic[o]$|[ao]log[o]$/.test(word)) return `${stem}i`;
  if (/[cg]o$/.test(word)) return `${stem}hi`;
  if (/io$/.test(word)) return stem;
  if (word.endsWith('a')) return `${stem}${g === 'm' ? 'i' : 'e'}`;
  return `${stem}i`;
}

function genderOf(noun: string, article: string | undefined): Gender | undefined {
  if (FEMININE.has(noun)) return 'f';
  if (MASCULINE.has(noun)) return 'm';
  if (article === 'il' || article === 'lo' || article === 'un' || article === 'uno') return 'm';
  if (article === 'la' || article === 'una' || article === "un'") return 'f';
  if (/(?:zione|sione|tà|tù|trice)$/.test(noun)) return 'f';
  return undefined;
}

function nounTags(noun: string, form: string, g?: Gender): string[] {
  const tags: string[] = [];
  const isSpecial = /[àèéìòùs]$|[^aeiou]$|ist[aie]$|[cg]h?[ie]$/.test(form) || (g === 'm' && noun.endsWith('a')) || (g === 'f' && noun.endsWith('o')) ||
    ['uova', 'uovo', 'uomini', 'uomo', 'dita', 'braccia', 'mani'].includes(form);
  if (isSpecial) tags.push('special');
  if (TIME.has(form)) tags.push('time');
  return tags;
}

function addNoun(noun: string, article?: string) {
  const lower = noun.toLowerCase();
  const isPlural = article === 'i' || article === 'gli' || article === 'le';
  if (isPlural) {
    const g = article === 'le' ? 'f' : 'm';
    add(lower, { pos: 'N', lemma: lower, g, n: 'p', tags: nounTags(lower, lower, g) });
    const base = lower.replace(/hi$/, 'o').replace(/he$/, 'a').replace(/i$/, 'o').replace(/e$/, 'a');
    if (/[ie]$/.test(lower) && !/[aeiou]i$/.test(lower) && lexicon.has(base)) return;
    return;
  }
  const g = genderOf(lower, article);
  const plural = pluralOf(lower, g);
  add(lower, { pos: 'N', lemma: lower, g, n: plural === lower ? undefined : 's', tags: nounTags(lower, lower, g) });
  if (plural && plural !== lower) {
    const pluralGender = /^(?:uova|dita|braccia|paia|ginocchia|labbra|ossa)$/.test(plural) ? 'f' : g;
    add(plural, { pos: 'N', lemma: lower, g: pluralGender, n: 'p', tags: nounTags(lower, plural, g) });
  }
  // Verkleinerungen: gatto → gattino, libro → librone.
  const stem = lower.slice(0, -1);
  if (lower.length >= 4 && /[aeo]$/.test(lower)) {
    for (const end of ['ino', 'ina', 'etto', 'etta', 'one', 'ona', 'accio', 'accia', 'ini', 'ine', 'etti', 'ette', 'oni', 'acci']) {
      if (!lexicon.has(stem + end)) add(stem + end, { pos: 'N', lemma: lower, tags: ['alt'] });
    }
  }
}

export function adjectiveForms(lemma: string): Record<Gender, Record<GNumber, string>> {
  if (lemma.endsWith('e')) {
    const plural = `${lemma.slice(0, -1)}i`;
    return { m: { s: lemma, p: plural }, f: { s: lemma, p: plural } };
  }
  const feminine = `${lemma.slice(0, -1)}a`;
  return { m: { s: lemma, p: pluralOf(lemma, 'm')! }, f: { s: feminine, p: pluralOf(feminine, 'f')! } };
}

function addAdjective(lemma: string) {
  const forms = adjectiveForms(lemma);
  const tags = NATIONALITIES.has(lemma) ? ['nat'] : [];
  if (lemma.endsWith('e')) {
    add(forms.m.s, { pos: 'A', lemma, n: 's', tags });
    add(forms.m.p, { pos: 'A', lemma, n: 'p', tags });
  } else {
    for (const g of ['m', 'f'] as const) for (const n of ['s', 'p'] as const) add(forms[g][n], { pos: 'A', lemma, g, n, tags });
  }
  const stem = lemma.slice(0, -1);
  const soft = /[cg]$/.test(stem) ? `${stem}h` : stem.replace(/i$/, '');
  for (const [end, g, n] of [['issimo', 'm', 's'], ['issima', 'f', 's'], ['issimi', 'm', 'p'], ['issime', 'f', 'p']] as const) {
    add(soft + end, { pos: 'A', lemma, g, n });
  }
  add(`${lemma.endsWith('e') ? (/[lr]e$/.test(lemma) ? stem : lemma) : `${stem}a`}mente`, { pos: 'W', lemma });
}

const CLITICS = 'mi ti si ci vi lo la li le ne gli glielo gliela glieli gliele gliene melo mela meli mele mene telo tela teli tele tene celo cela celi cele cene velo vela veli vele vene selo sela seli sele sene'.split(' ');
const NON_REFLEXIVE_CLITICS = CLITICS.filter((c) => c !== 'si');

function addExtraVerbs() {
  for (const entry of EXTRA_VERBS.trim().split(/\s+/)) {
    const [infinitive, form = ''] = entry.split(':');
    const plain = infinitive.replace('+', '');
    if (lexicon.get(plain.replace(/si$/, 'e'))?.some((a) => a.pos === 'I' && a.lemma === plain)) continue;
    const part = form.replace('+', '');
    const isRegular = !part || part === 'isc';
    const verb = mkPatternVerb(plain, '', 'A1', { aux: entry.includes('+') ? 'essere' : 'avere', isc: part === 'isc', part: isRegular ? undefined : part }, '', '');
    addVerb(verb, true);
  }
  const displeases = mkPatternVerb('dispiacere', '', 'A1', { aux: 'essere', pres: ['dispiaccio', 'dispiaci', 'dispiace', 'dispiacciamo', 'dispiacete', 'dispiacciono'], part: 'dispiaciuto' }, '', '');
  addVerb(displeases);
}

function addVerb(verb: VerbEntry, isKnownRegular = false) {
  const lemma = verb.infinitive;
  const last = (form: string) => form.split(' ').pop()!;
  const { participle, aux } = verb.passatoProssimo;
  const io = last(verb.presente.io);
  const loro = last(verb.presente.loro);
  const infStem = lemma.replace(/(?:rsi|re)$/, '').slice(0, -1);
  const isRegular = isKnownRegular || ((io === `${infStem}o` || io === `${infStem}isco`) && /(?:ano|ono)$/.test(loro) && !/^(?:do|sto|faccio|vado)$/.test(io));
  const base = { lemma, verb, aux };
  for (const tense of SIMPLE_TENSES) {
    for (const p of getVerbPersons(verb, tense)) {
      const full = getVerbForm(verb, tense, p);
      const form = tense === 'imperativo' && verb.reflexive ? full.split(' ').pop()! : last(full);
      const tags = [...(isRegular && tense === 'presente' ? ['reg'] : []), ...(verb.reflexive ? ['refl'] : [])];
      if (tense === 'imperativo' && verb.reflexive && !full.includes(' ')) {
        add(form, { ...base, pos: 'V', tense, person: PERSON_OF[p], tags: [...tags, 'encl'] });
        continue;
      }
      add(form, { ...base, pos: 'V', tense, person: PERSON_OF[p], tags });
      if (tense === 'imperativo' && p !== 'lui_lei') {
        for (const c of NON_REFLEXIVE_CLITICS) add(form.replace(/'$/, '') + c, { ...base, pos: 'V', tense, person: PERSON_OF[p], tags: ['encl', c] });
      }
    }
  }
  const infinitive = lemma.replace(/si$/, 'e');
  add(infinitive, { ...base, pos: 'I' });
  add(infinitive.slice(0, -1), { ...base, pos: 'I' });
  for (const c of CLITICS) add(infinitive.replace(/r?re$/, 'r') + c, { ...base, pos: 'I', tags: [c, 'encl'] });
  const part = participle.split('/')[0];
  for (const [end, g, n] of [['o', 'm', 's'], ['a', 'f', 's'], ['i', 'm', 'p'], ['e', 'f', 'p']] as const) {
    add(part.slice(0, -1) + end, { ...base, pos: 'P', g, n });
  }
  const gerund = verb.gerundio.replace(/si$/, '');
  add(gerund, { ...base, pos: 'G' });
  for (const c of CLITICS) add(gerund + c, { ...base, pos: 'G', tags: [c, 'encl'] });
}

/** Verschmolzene Kurzbefehle: dimmi, dammi, fammi, stammi, vacci. */
function addShortCommands() {
  for (const [stem, lemma] of [['di', 'dire'], ['da', 'dare'], ['fa', 'fare'], ['sta', 'stare'], ['va', 'andare']]) {
    const verb = VERB_BANK.find((v) => v.infinitive === lemma);
    for (const c of CLITICS) {
      const doubled = c.startsWith('gli') ? c : c[0] + c;
      add(stem + doubled, { pos: 'V', lemma, verb, tense: 'imperativo', person: '2s', tags: ['encl', c] });
    }
    add(`${stem}'`, { pos: 'V', lemma, verb, tense: 'imperativo', person: '2s' });
  }
}

const ARTICLE = /^(il|lo|la|l'|i|gli|le|un|uno|una|un')$/;

let ready = false;

function build() {
  if (ready) return;
  ready = true;
  for (const verb of VERB_BANK) addVerb(verb);
  addShortCommands();
  addExtraVerbs();

  for (const item of VOCAB_BANK) {
    const parts = item.it.replace(/\s*\([^)]*\)/g, '').split(/[/,]/).map((p) => p.trim()).filter(Boolean);
    const isPair = parts.length === 2 && /o$/.test(parts[0]) && parts[1] === `${parts[0].slice(0, -1)}a`;
    if (isPair && !NOT_ADJECTIVE.has(parts[0]) && !lexicon.has(parts[0])) ADJECTIVES.add(parts[0]);
    for (const part of item.isPhrase ? [] : parts) {
      const tokens = splitWords(part);
      const article = tokens[0]?.toLowerCase();
      if (tokens.length > 1 && ARTICLE.test(article)) addNoun(tokens[1], article);
      const infinitive = part.replace(/ (?:a|di)$/, '');
      if (/^\p{Ll}+(?:are|arsi)$/u.test(infinitive) && !lexicon.get(infinitive.replace(/si$/, 'e'))?.some((a) => a.pos === 'I')) {
        addVerb(mkPatternVerb(infinitive, item.de, item.level, {}, '', ''), true);
      } else if (/^\p{Ll}+(?:[ei]re|[ei]rsi|urre|orre)$/u.test(infinitive) && !lexicon.has(infinitive)) {
        add(infinitive, { pos: 'I', lemma: infinitive });
        add(infinitive.replace(/si$/, 'e'), { pos: 'I', lemma: infinitive });
      }
    }
  }
  for (const [list, article] of [[FEMININE, 'la'], [MASCULINE, 'il'], [EXTRA_FEMININE, 'la'], [EXTRA_MASCULINE, 'il']] as const) {
    for (const noun of list) {
      if (!lexicon.get(noun)?.some((a) => a.pos === 'N' && a.g === (article === 'la' ? 'f' : 'm'))) addNoun(noun, article);
    }
  }
  for (const noun of TIME) if (!lexicon.has(noun)) add(noun, { pos: 'N', lemma: noun, tags: ['time'] });
  for (const adjective of [...ADJECTIVES, ...EXTRA_ADJECTIVES]) addAdjective(adjective);
  for (const adjective of [...ADJECTIVES_E, ...EXTRA_ADJECTIVES_E]) addAdjective(adjective);
  for (const form of ['bel', "bell'", 'bei', 'begli']) add(form, { pos: 'A', lemma: 'bello', g: 'm' });
  for (const form of ['buon', "buon'"]) add(form, { pos: 'A', lemma: 'buono' });
  for (const w of FUNCTION_WORDS.split(/\s+/)) add(w, { pos: 'W', lemma: w });
  for (const w of NUMBERS.split(/\s+/)) add(w, { pos: 'W', lemma: w, tags: ['num'] });
  add('piace', { pos: 'V', lemma: 'piacere', tense: 'presente', person: '3s' });
  add('piacciono', { pos: 'V', lemma: 'piacere', tense: 'presente', person: '3p' });

  const texts = [
    ...VOCAB_BANK.flatMap((v) => [v.it.replace(/[()/…]/g, ' '), v.exampleIt]),
    ...VERB_BANK.map((v) => v.exampleIt),
    ...DIALOGUE_BANK.flatMap((d) => [d.speakerLineIt, ...d.acceptedReplies]),
    ...READING_BANK.map((r) => r.textIt.replace(/[_()]+/g, ' ')),
    ...GRAMMAR_BANK.filter((g) => g.id !== 'g-aussprache').flatMap((g) => [
      ...g.examples.map((e) => e.it),
      ...g.drills.map((d) => (d.sentenceIt ?? '').replace('___', d.answer)),
      ...g.drills.map((d) => d.answer),
    ]),
  ];
  for (const text of texts) for (const w of splitWords(text)) if (/\p{L}/u.test(w)) seen.add(w.toLowerCase());
}

export function analyse(word: string): Analysis[] {
  build();
  const key = word.toLowerCase();
  const found = lexicon.get(key) ?? [];
  if (NUMBER.test(key)) return [...found, { pos: 'W', lemma: key, tags: ['num', 'big'] }];
  if (ORDINAL.test(key)) return [...found, { pos: 'W', lemma: key, tags: ['big'] }];
  return found;
}

export function isKnownWord(word: string): boolean {
  return analyse(word).length > 0 || seen.has(word.toLowerCase());
}

/** Alle bekannten Formen, um zu einem vertippten Wort das gemeinte zu finden. */
export function knownForms(): string[] {
  build();
  return [...new Set([...lexicon.keys(), ...seen])];
}
