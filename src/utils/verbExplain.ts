import { getVerbForm, getVerbPersons, VERB_BANK } from '../data/verbBank';
import { mkPatternVerb } from '../data/verbFactory';
import { VerbEntry, VerbPronoun, VerbTense } from '../types/italian';

export interface VerbExplanation {
  /** Bauplan der Zeitform. */
  formation: string;
  /** Warum die Formen so lauten; der wichtigste Grund steht zuerst. */
  reasons: string[];
  /** Kurzer Hinweis unter einzelnen Formen der Tabelle. */
  notes: Partial<Record<VerbPronoun, string>>;
}

const FORMATION: Record<Exclude<VerbTense, 'presente'>, string> = {
  passatoProssimo: 'Präsens von avere/essere + Partizip',
  imperfetto: 'Infinitiv ohne -re + -vo, -vi, -va, -vamo, -vate, -vano',
  futuro: 'Futurstamm + -ò, -ai, -à, -emo, -ete, -anno',
  condizionale: 'Futurstamm + -ei, -esti, -ebbe, -emmo, -este, -ebbero',
  imperativo: '-are: tu -a, Lei -i · -ere/-ire: tu -i, Lei -a · noi und voi wie im Präsens',
  trapassatoProssimo: 'Imperfetto von avere/essere + Partizip',
  congiuntivoPresente: '-are: -i, -i, -i, -iamo, -iate, -ino · -ere/-ire: -a, -a, -a, -iamo, -iate, -ano',
  condizionalePassato: 'Condizionale von avere/essere + Partizip',
  congiuntivoImperfetto: 'Infinitiv ohne -re + -ssi, -ssi, -sse, -ssimo, -ste, -ssero',
  passatoRemoto: 'Regelmäßig: Stamm + -i, -sti, -ò/-é/-ì, -mmo, -ste, -rono',
};

const PRESENTE_ENDINGS: Record<string, string> = {
  are: '-are: -o, -i, -a, -iamo, -ate, -ano',
  ere: '-ere: -o, -i, -e, -iamo, -ete, -ono',
  ire: '-ire: -o, -i, -e, -iamo, -ite, -ono',
};

/** Verkürzte Infinitive: Mit der alten Langform sind die meisten Formen wieder regelmäßig. */
const LONG: Record<string, string> = {
  bere: 'bevere',
  dire: 'dicere',
  fare: 'facere',
  proporre: 'proponere',
  tradurre: 'traducere',
  produrre: 'producere',
};

const insertsG = (io: string, loro: string) => `io und loro schieben ein g ein: ${io}, ${loro}.`;

/** Warum das Präsens abweicht; jedes unregelmäßige Verb der Liste braucht hier einen Eintrag. */
const PRESENTE: Record<string, string[]> = {
  essere: ['essere hat ganz eigene Formen, die sich aus keiner Regel ergeben.', 'io und loro heißen beide sono. è trägt einen Akzent, denn e ohne Akzent heißt „und“.'],
  avere: ['Nur avete ist regelmäßig, die anderen Formen musst du dir merken.', 'Das h in ho, hai, ha und hanno ist stumm. Es unterscheidet nur die Schreibung: ho (ich habe) und o (oder), hanno (sie haben) und anno (Jahr).'],
  fare: ['fare kommt vom alten facere, daher das cc in faccio und facciamo.', 'Die anderen Formen sind kurz: fai, fa, fate. loro hat ein doppeltes n: fanno.'],
  andare: ['andare mischt zwei Stämme: va- bei io, tu, lui/lei und loro (vado, vai, va, vanno), and- bei noi und voi (andiamo, andate).'],
  venire: [insertsG('vengo', 'vengono'), 'Bei tu und lui/lei wird e zu ie: vieni, viene. noi und voi sind regelmäßig.'],
  tenere: [insertsG('tengo', 'tengono'), 'Bei tu und lui/lei wird e zu ie: tieni, tiene. noi und voi sind regelmäßig.'],
  sostenere: ['sostenere geht wie tenere.', insertsG('sostengo', 'sostengono'), 'Bei tu und lui/lei wird e zu ie: sostieni, sostiene.'],
  ottenere: ['ottenere geht wie tenere.', insertsG('ottengo', 'ottengono'), 'Bei tu und lui/lei wird e zu ie: ottieni, ottiene.'],
  volere: ['volere wechselt den Stamm: vogli- bei io, noi und loro (voglio, vogliamo, vogliono), vuo- bei tu und lui/lei (vuoi, vuole).', 'Nur volete ist regelmäßig.'],
  potere: ['potere wechselt den Stamm: poss- bei io, noi und loro (posso, possiamo, possono), puo- bei tu und lui/lei (puoi, può).', 'Nur potete ist regelmäßig. può trägt einen Akzent.'],
  dovere: ['Ist der Stamm betont, wird o zu e: devo, devi, deve, devono.', 'noi hat ein doppeltes b: dobbiamo. Nur dovete ist regelmäßig.'],
  dire: ['dire kommt vom alten dicere. Mit dem Stamm dic- sind die Endungen regelmäßig: dico, dici, dice.', 'Nur voi ist kürzer: dite.'],
  sapere: ['io, tu, lui/lei und loro sind ganz kurz: so, sai, sa, sanno.', 'noi hat ein doppeltes p: sappiamo. Nur sapete ist regelmäßig.'],
  dare: ['tu und loro weichen ab: dai, danno (mit doppeltem n). Genauso geht stare.', 'dà trägt einen Akzent, damit man es nicht mit der Präposition da verwechselt.'],
  stare: ['tu und loro weichen ab: stai, stanno (mit doppeltem n). Genauso geht dare.'],
  uscire: ['Ist der Stamm betont, wird u zu e: esco, esci, esce, escono. noi und voi behalten das u: usciamo, uscite.', 'Vor o klingt sc wie „sk“ (esco), vor e und i wie „sch“ (esci).'],
  riuscire: ['riuscire geht wie uscire. Ist der Stamm betont, wird u zu e: riesco, riesci, riesce, riescono. noi und voi behalten das u: riusciamo, riuscite.'],
  scegliere: ['Bei io und loro wird aus gli ein lg: scelgo, scelgono.', 'Alle anderen Formen sind regelmäßig.'],
  togliere: ['Bei io und loro wird aus gli ein lg: tolgo, tolgono. Genauso geht scegliere.', 'Alle anderen Formen sind regelmäßig.'],
  spegnere: ['Bei io und loro tauschen g und n die Plätze: spengo, spengono.', 'Alle anderen Formen sind regelmäßig.'],
  rimanere: [insertsG('rimango', 'rimangono'), 'Alle anderen Formen sind regelmäßig.'],
  salire: [insertsG('salgo', 'salgono'), 'Alle anderen Formen sind regelmäßig.'],
  proporre: ['proporre kommt vom alten proponere, der Stamm ist propon-.', insertsG('propongo', 'propongono')],
  piacere: ['io, noi und loro haben ein doppeltes c: piaccio, piacciamo, piacciono.', 'Meistens brauchst du nur zwei Formen: mi piace (eine Sache gefällt mir) und mi piacciono (mehrere Sachen gefallen mir).'],
  morire: ['Ist der Stamm betont, wird o zu uo: muori, muore. Bei io und loro fällt dazu das r weg: muoio, muoiono.', 'noi und voi sind regelmäßig.'],
  sedersi: ['Ist der Stamm betont, wird e zu ie: mi siedo, ti siedi, si siede, si siedono. noi und voi behalten das e: ci sediamo, vi sedete.'],
  inviare: ['Das i im Stamm ist betont. Deshalb hat tu zwei i: invii.', 'Bei Verben mit unbetontem i steht nur eines: studi, mangi.'],
};

const MOVEMENT = ['andare', 'venire', 'arrivare', 'tornare', 'partire', 'uscire', 'entrare', 'salire', 'scendere', 'cadere', 'passare'];
const STATE = ['essere', 'stare', 'restare', 'rimanere', 'nascere', 'morire', 'crescere', 'diventare'];
const ACTIVITY = ['camminare', 'viaggiare', 'nuotare', 'ballare', 'guidare'];

/** Verben, bei denen je nach Satz auch das andere Hilfsverb steht. */
const OTHER_AUX: Record<string, string> = {
  correre: 'Achtung: Mit einem Ziel steht essere: Sono corso a casa. Ohne Ziel steht avere: Ho corso un’ora.',
  salire: 'Achtung: Mit direktem Objekt steht avere: Ho salito le scale.',
  scendere: 'Achtung: Mit direktem Objekt steht avere: Ho sceso le scale.',
  passare: 'Achtung: Mit direktem Objekt steht avere: Ho passato le vacanze al mare.',
  finire: 'Achtung: Endet etwas von selbst, steht essere: Il film è finito.',
  cominciare: 'Achtung: Beginnt etwas von selbst, steht essere: Il film è cominciato.',
  cambiare: 'Achtung: Verändert sich etwas von selbst, steht essere: Il tempo è cambiato.',
  vivere: 'Ohne direktes Objekt geht auch essere: Sono vissuto a Roma.',
  servire: 'Achtung: In der Bedeutung „nützen“ steht essere: Non è servito a niente.',
  dovere: 'Folgt ein Verb mit essere, nimmt man vor allem beim Schreiben essere: Sono dovuto partire.',
  potere: 'Folgt ein Verb mit essere, nimmt man vor allem beim Schreiben essere: Sono potuto partire.',
  volere: 'Folgt ein Verb mit essere, nimmt man vor allem beim Schreiben essere: Sono voluto partire.',
};

const PARTICIPLE: Record<string, string> = {
  essere: 'Das Partizip ist unregelmäßig: stato. essere und stare teilen es sich.',
  stare: 'Das Partizip ist stato, genau wie bei essere.',
  venire: 'Das Partizip endet auf -uto, obwohl das Verb auf -ire endet: venuto.',
  vivere: 'Das Partizip ist unregelmäßig: vissuto.',
  nascere: 'Das Partizip ist unregelmäßig und kurz: nato.',
};

const IMPERATIVO: Record<string, string> = {
  essere: 'Alle Formen sind eigen und kommen vom Congiuntivo: sii, sia, siamo, siate.',
  avere: 'Die Formen kommen vom Congiuntivo: abbi, abbia, abbiamo, abbiate.',
  sapere: 'Die Formen kommen vom Congiuntivo: sappi, sappia, sappiamo, sappiate.',
  volere: 'Die Formen kommen vom Congiuntivo: vogli, voglia, vogliamo, vogliate. Du hörst sie selten.',
  fare: 'Bei tu gibt es zwei Formen: fai und kurz fa’. Mit Pronomen verdoppelt sich der Anfang: fammi vedere!',
  dare: 'Bei tu gibt es zwei Formen: dai und kurz da’. Mit Pronomen verdoppelt sich der Anfang: dammi!',
  stare: 'Bei tu gibt es zwei Formen: stai und kurz sta’. Mit Pronomen verdoppelt sich der Anfang: stammi bene!',
  andare: 'Bei tu gibt es zwei Formen: vai und kurz va’. Mit Pronomen verdoppelt sich der Anfang: vacci!',
  dire: 'Bei tu steht nur die Kurzform di’. Mit Pronomen verdoppelt sich der Anfang: dimmi!',
};

const CONGIUNTIVO: Record<string, string> = {
  essere: 'essere hat einen eigenen Stamm: sia. noi heißt siamo wie im Präsens, voi heißt siate.',
  avere: 'avere hat den Stamm abbi- aus abbiamo: abbia.',
  sapere: 'sapere hat den Stamm sappi- aus sappiamo: sappia.',
  dare: 'dare hat einen eigenen Stamm: dia. Genauso geht stare: stia.',
  stare: 'stare hat einen eigenen Stamm: stia. Genauso geht dare: dia.',
  andare: 'andare endet auf -a, obwohl es ein Verb auf -are ist. Der Stamm kommt von vado: vada.',
  dovere: 'dovere hat das doppelte b aus dobbiamo: debba. Selten hörst du auch deva.',
};

const plainInfinitive = (verb: VerbEntry) => verb.infinitive.replace(/si$/, 'e');
const bare = (form: string) => form.replace(/^(mi|ti|si|ci|vi) /, '');
const form = (verb: VerbEntry, tense: VerbTense, person: VerbPronoun) => bare(getVerbForm(verb, tense, person));
const list = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} und ${words[words.length - 1]}`);

/** So sähe das Verb aus, wenn es ganz regelmäßig wäre. */
function regularTwin(verb: VerbEntry): VerbEntry {
  const long = LONG[verb.infinitive];
  const pseudo = /[aei]r(e|si)$/.test(verb.infinitive) ? verb.infinitive : long;
  return mkPatternVerb(pseudo, '', verb.level, { long }, '', '');
}

const LEVELS = ['A1', 'A2', 'B1', 'B2'];

/** Bis zu drei bekannte Verben mit demselben Muster, einfache zuerst. */
function siblings(verb: VerbEntry, same: (other: VerbEntry) => boolean): VerbEntry[] {
  return VERB_BANK.filter(
    (v) => v.id !== verb.id && !v.reflexive && LEVELS.indexOf(v.level) <= Math.max(1, LEVELS.indexOf(verb.level)) && same(v),
  ).slice(0, 3);
}

function spelling(verb: VerbEntry): 'h' | 'one-i' | 'sound' | null {
  const infinitive = LONG[verb.infinitive] ?? plainInfinitive(verb);
  const stem = infinitive.slice(0, -3);
  if (infinitive.endsWith('are')) {
    if (/[cg]$/.test(stem)) return 'h';
    return stem.endsWith('i') && stem.length > 1 ? 'one-i' : null;
  }
  return /[cg]$/.test(stem) ? 'sound' : null;
}

const hardSound = (verb: VerbEntry) => (/c(are|arsi)$/.test(verb.infinitive) ? 'das c wie k klingt' : 'das g hart klingt');

function stemReason(verb: VerbEntry, tense: VerbTense): string {
  const infinitive = plainInfinitive(verb);
  const stem = infinitive.slice(0, -3);
  return `${verb.infinitive} ist regelmäßig: Streiche -${infinitive.slice(-3)}, übrig bleibt ${stem}-. Daran hängst du die Endungen: ${form(verb, tense, 'io')}, ${form(verb, tense, 'tu')}, ${form(verb, tense, 'lui_lei')}.`;
}

function explainPresente(verb: VerbEntry): string[] {
  const special = PRESENTE[verb.infinitive];
  if (special) return special;
  const [io, tu, lui, noi, voi] = getVerbPersons(verb, 'presente').map((p) => form(verb, 'presente', p));
  if (io.endsWith('isco')) {
    const group = siblings(verb, (v) => v.presente.io.endsWith('isco')).map((v) => v.infinitive);
    return [
      `${verb.infinitive} gehört zur -isc-Gruppe: Zwischen Stamm und Endung steht -isc-, nur bei noi und voi nicht (${noi}, ${voi}).`,
      `Vor o klingt sc wie „sk“ (${io}), vor e und i wie „sch“ (${tu}).`,
      ...(group.length ? [`Genauso gehen ${list(group)}.`] : []),
    ];
  }
  const long = LONG[verb.infinitive];
  const reasons = long
    ? [`${verb.infinitive} kommt vom alten ${long}. Mit dem Stamm ${long.slice(0, -3)}- sind alle Endungen regelmäßig: ${io}, ${tu}, ${lui}.`]
    : [stemReason(verb, 'presente')];
  const kind = spelling(verb);
  if (kind === 'h' || kind === 'one-i') reasons[0] = reasons[0].replace(`${verb.infinitive} ist regelmäßig`, `Sonst ist ${verb.infinitive} regelmäßig`);
  if (kind === 'h') reasons.unshift(`Vor i kommt ein h dazu, damit ${hardSound(verb)}: ${tu}, ${noi}.`);
  if (kind === 'one-i') reasons.unshift(`Der Stamm endet schon auf i. Bei tu und noi steht trotzdem nur ein i: ${tu}, ${noi}.`);
  if (kind === 'sound') reasons.push(`Nur der Klang wechselt: Vor o ist er hart (${io}), vor e und i weich (${tu}, ${lui}).`);
  return reasons;
}

function explainParticiple(verb: VerbEntry): string {
  const participle = verb.passatoProssimo.participle.split('/')[0];
  const infinitive = LONG[verb.infinitive] ?? plainInfinitive(verb);
  if (PARTICIPLE[verb.infinitive]) return PARTICIPLE[verb.infinitive];
  if (regularTwin(verb).passatoProssimo.participle.split('/')[0] === participle) {
    const ending = { are: '-ato', ere: '-uto', ire: '-ito' }[infinitive.slice(-3)];
    return LONG[verb.infinitive]
      ? `Das Partizip kommt vom alten Stamm ${infinitive.slice(0, -3)}-: ${participle}.`
      : `Das Partizip ist regelmäßig: aus -${infinitive.slice(-3)} wird ${ending}, also ${participle}.`;
  }
  if (/ciuto$/.test(participle)) {
    return `Beim Partizip kommt vor -uto ein i dazu, damit das c weich bleibt: ${participle}.`;
  }
  const pattern = participle.match(/(sso|tto|sto|rto|nto|lto|so)$/)?.[0];
  const group = pattern
    ? siblings(verb, (v) => v.passatoProssimo.participle.split('/')[0].match(/(sso|tto|sto|rto|nto|lto|so)$/)?.[0] === pattern)
    : [];
  const similar = group.map((v) => `${v.infinitive} → ${v.passatoProssimo.participle.split('/')[0]}`);
  return `Das Partizip ist unregelmäßig: ${participle}.${similar.length ? ` Ähnlich gehen ${list(similar)}.` : ''}`;
}

function explainCompound(verb: VerbEntry): string[] {
  const { infinitive: name } = verb;
  const { aux, participle } = verb.passatoProssimo;
  let why = `${name} bildet diese Zeit mit avere, wie die meisten Verben.`;
  if (verb.reflexive) why = `Alle reflexiven Verben bilden diese Zeit mit essere, also auch ${name}. Das Pronomen steht ganz vorn.`;
  else if (MOVEMENT.includes(name)) why = `${name} bildet diese Zeit mit essere, weil es eine Bewegung von einem Ort zum anderen beschreibt.`;
  else if (STATE.includes(name)) why = `${name} bildet diese Zeit mit essere, weil es einen Zustand oder eine Veränderung beschreibt.`;
  else if (aux === 'essere') why = `${name} bildet diese Zeit mit essere. Das musst du dir merken, genauso bei ${list(['piacere', 'sembrare', 'riuscire'].filter((v) => v !== name))}.`;
  else if (ACTIVITY.includes(name)) why = `${name} bildet diese Zeit mit avere, obwohl es eine Bewegung ist: Hier zählt die Tätigkeit und nicht das Ziel.`;
  const stem = participle.split('/')[0].slice(0, -1);
  return [
    why,
    explainParticiple(verb),
    ...(aux === 'essere'
      ? [`Mit essere richtet sich die Endung nach der Person: ${stem}o (Mann), ${stem}a (Frau), ${stem}i (mehrere), ${stem}e (nur Frauen).`]
      : []),
    ...(OTHER_AUX[name] ? [OTHER_AUX[name]] : []),
  ];
}

function explainThematic(verb: VerbEntry, tense: 'imperfetto' | 'congiuntivoImperfetto'): string[] {
  const io = form(verb, tense, 'io');
  const isPast = tense === 'imperfetto';
  const same = isPast ? [] : ['io und tu sind gleich, nur das Pronomen zeigt den Unterschied.'];
  if (verb.infinitive === 'essere') {
    return isPast
      ? ['essere ist im Imperfetto die einzige echte Ausnahme: ero, eri, era, eravamo, eravate, erano.']
      : ['essere hat hier einen eigenen Stamm: fossi, fosse, fossimo.', ...same];
  }
  if (!isPast && (verb.infinitive === 'dare' || verb.infinitive === 'stare')) {
    return [`Bei dare und stare wird das a zu e: ${io}.`, ...same];
  }
  const long = LONG[verb.infinitive];
  if (long) {
    return [`Die Endungen hängen am alten Infinitiv ${long}: Streiche -re, übrig bleibt ${long.slice(0, -2)}-, also ${io}.`, ...same];
  }
  const infinitive = plainInfinitive(verb);
  return [
    `${verb.infinitive} ist hier regelmäßig: Streiche nur -re, übrig bleibt ${infinitive.slice(0, -2)}-, also ${io}.`,
    ...same,
  ];
}

const futureStem = (verb: VerbEntry) => form(verb, 'futuro', 'io').slice(0, -1);
const futureKind = (verb: VerbEntry): 'rr' | 'short' | 'regular' => {
  const infinitive = plainInfinitive(verb);
  const stem = futureStem(verb);
  if (infinitive.startsWith(stem) || (infinitive.endsWith('are') && stem.endsWith('er'))) return 'regular';
  return stem.endsWith('rr') ? 'rr' : 'short';
};

function explainFuture(verb: VerbEntry, tense: 'futuro' | 'condizionale'): string[] {
  const infinitive = plainInfinitive(verb);
  const stem = futureStem(verb);
  const kind = futureKind(verb);
  const group = kind === 'regular' ? [] : siblings(verb, (v) => v.infinitive !== 'essere' && futureKind(v) === kind);
  const similar = group.length ? ` Genauso gehen ${list(group.map((v) => `${v.infinitive} → ${futureStem(v)}-`))}.` : '';
  const reasons: string[] = [];
  if (infinitive === 'essere') reasons.push('essere hat einen eigenen Stamm: sar-.');
  else if (kind === 'rr') reasons.push(`Der Stamm zieht sich zu rr zusammen: ${infinitive} → ${stem}-.${similar}`);
  else if (kind === 'short') reasons.push(`Der Vokal vor dem r fällt weg: ${infinitive} → ${stem}-.${similar}`);
  else if (['dare', 'stare', 'fare'].includes(infinitive)) {
    reasons.push(`dare, stare und fare behalten ihr a: ${infinitive} → ${stem}-. Bei anderen Verben auf -are wird es zu e (parlare → parler-).`);
  } else if (infinitive.endsWith('are')) {
    reasons.push(`Bei Verben auf -are wird das a zu e: ${infinitive} → ${stem}-.`);
    const spell = spelling(verb);
    if (spell === 'h') reasons.push(`Vor e kommt ein h dazu, damit ${hardSound(verb)}.`);
    if (/[cg]iare$/.test(infinitive)) reasons.push('Das i fällt vor dem e weg, weil c und g dort ohnehin weich klingen.');
    else if (spell === 'one-i') reasons.push('Das i im Stamm bleibt stehen.');
  } else reasons.push(`Streiche nur das -e am Ende: ${infinitive} → ${stem}-.`);
  reasons.push(
    tense === 'futuro'
      ? 'Die Endungen sind bei allen Verben gleich.'
      : `Der Stamm ist derselbe wie im Futur, die Endungen sind bei allen Verben gleich. Achtung bei noi: ${form(verb, 'futuro', 'noi')} heißt „wir werden“, ${form(verb, 'condizionale', 'noi')} mit doppeltem m heißt „wir würden“.`,
  );
  return reasons;
}

function explainImperativo(verb: VerbEntry): string[] {
  const { infinitive: name } = verb;
  const reasons = IMPERATIVO[name] ? [IMPERATIVO[name]] : [];
  const tu = getVerbForm(verb, 'imperativo', 'tu');
  const lei = getVerbForm(verb, 'imperativo', 'lui_lei');
  if (reasons.length === 0) {
    const isAre = /ar(e|si)$/.test(name);
    reasons.push(
      isAre
        ? `Bei -are endet tu auf -a und Lei auf -i, also umgekehrt wie im Präsens: ${tu}! (du), ${lei}! (Sie).`
        : `Bei -ere und -ire ist tu wie im Präsens und Lei endet auf -a: ${tu}! (du), ${lei}! (Sie).`,
    );
  }
  if (!['essere', 'avere', 'sapere', 'volere'].includes(name)) {
    if (PRESENTE[name] && !['dare', 'stare', 'inviare'].includes(name)) {
      reasons.push(`Die Form für Lei kommt von der io-Form: ${form(verb, 'presente', 'io')} → ${bare(lei)}.`);
    }
    reasons.push('noi und voi sind wie im Präsens.');
  }
  if (verb.reflexive) reasons.push(`Bei tu, noi und voi hängt das Pronomen hinten dran, bei Lei steht es davor (${lei}).`);
  reasons.push(`Verneint nimmst du bei tu den Infinitiv: non ${name.replace(/si$/, 'ti')}!`);
  return reasons;
}

function explainCongiuntivoPresente(verb: VerbEntry): string[] {
  const special = CONGIUNTIVO[verb.infinitive];
  const io = form(verb, 'presente', 'io');
  const own = form(verb, 'congiuntivoPresente', 'io');
  const reasons = special
    ? [special]
    : /ar(e|si)$/.test(verb.infinitive) && verb.infinitive !== 'fare'
      ? [`Bei -are wird aus dem -o der io-Form ein -i: ${io} → ${own}.`]
      : [`Nimm die io-Form im Präsens und tausche -o gegen -a: ${io} → ${own}.`];
  if (!special) {
    const kind = spelling(verb);
    if (kind === 'h') reasons.push(`Vor i kommt ein h dazu, damit ${hardSound(verb)}.`);
    if (kind === 'one-i') reasons.push(verb.infinitive === 'inviare' ? 'Weil das i betont ist, bleiben zwei i stehen.' : 'Der Stamm endet schon auf i, es bleibt bei einem i.');
  }
  reasons.push('io, tu und lui/lei sind gleich, deshalb sagt man das Pronomen oft dazu.');
  if (verb.infinitive !== 'essere') reasons.push(`noi ist wie im Präsens, voi endet auf -iate (${form(verb, 'congiuntivoPresente', 'voi')}).`);
  return reasons;
}

function explainPassatoRemoto(verb: VerbEntry): string[] {
  const { infinitive: name } = verb;
  const [io, tu, lui, noi, voi, loro] = getVerbPersons(verb, 'passatoRemoto').map((p) => form(verb, 'passatoRemoto', p));
  if (name === 'essere') return ['essere hat ganz eigene Formen: fui, fosti, fu, fummo, foste, furono.'];
  const stressed = `io, lui/lei und loro haben einen eigenen Stamm: ${io}, ${lui}, ${loro}.`;
  if (name === 'dare' || name === 'stare') return [stressed, `Bei tu, noi und voi wird das a zu e: ${tu}, ${noi}, ${voi}.`];
  if (form(regularTwin(verb), 'passatoRemoto', 'io') !== io) {
    return [stressed, `tu, noi und voi bleiben beim normalen Stamm: ${tu}, ${noi}, ${voi}.`, 'Dieses Muster gilt für fast alle unregelmäßigen Verben in dieser Zeit.'];
  }
  return [
    `${name} ist hier regelmäßig. lui/lei trägt einen Akzent: ${lui}.`,
    ...(lui.endsWith('é') ? [`Verben auf -ere haben oft eine zweite Form: ${io} oder ${io.replace(/ei$/, 'etti')}, ${lui} oder ${lui.replace(/é$/, 'ette')}.`] : []),
  ];
}

function explainReasons(verb: VerbEntry, tense: VerbTense): string[] {
  switch (tense) {
    case 'presente':
      return [
        ...explainPresente(verb),
        ...(verb.reflexive ? ['Das Pronomen mi, ti, si, ci, vi, si steht vor dem Verb.'] : []),
      ];
    case 'imperfetto':
    case 'congiuntivoImperfetto':
      return explainThematic(verb, tense);
    case 'futuro':
    case 'condizionale':
      return explainFuture(verb, tense);
    case 'imperativo':
      return explainImperativo(verb);
    case 'congiuntivoPresente':
      return explainCongiuntivoPresente(verb);
    case 'passatoRemoto':
      return explainPassatoRemoto(verb);
    default:
      return explainCompound(verb);
  }
}

/** Personen, deren Form vom regelmäßigen Muster abweicht. */
export function getDeviatingPersons(verb: VerbEntry, tense: VerbTense): VerbPronoun[] {
  const twin = regularTwin(verb);
  return getVerbPersons(verb, tense).filter((p) => form(verb, tense, p) !== form(twin, tense, p));
}

function explainNotes(verb: VerbEntry, tense: VerbTense): VerbExplanation['notes'] {
  const persons = getVerbPersons(verb, tense);
  if (['passatoProssimo', 'trapassatoProssimo', 'condizionalePassato'].includes(tense)) {
    if (verb.passatoProssimo.aux === 'avere') return {};
    return Object.fromEntries(
      persons.map((p) => [p, `Frau${/^(noi|voi|loro)$/.test(p) ? 'en' : ''}: ${form(verb, tense, p).split(' ').pop()!.replace(/o$/, 'a').replace(/i$/, 'e')}`]),
    );
  }
  if (tense !== 'presente' && tense !== 'passatoRemoto') return {};
  const deviating = getDeviatingPersons(verb, tense);
  if (deviating.length > 0) {
    // Ist alles eigen, sagt das die Erklärung; ein Hinweis an jeder Form hilft dann nicht.
    if (deviating.length === persons.length) return {};
    const label = tense === 'presente' && verb.presente.io.endsWith('isco') ? 'mit -isc-' : 'Ausnahme';
    return Object.fromEntries(deviating.map((p) => [p, label]));
  }
  if (tense !== 'presente') return {};
  const kind = spelling(verb);
  if (kind === 'h') return { tu: 'mit h', noi: 'mit h' };
  if (kind === 'one-i') return { tu: 'nur ein i', noi: 'nur ein i' };
  return {};
}

/** Erklärt, wie ein Verb in einer Zeitform gebildet wird und warum einzelne Formen abweichen. */
export function explainVerb(verb: VerbEntry, tense: VerbTense): VerbExplanation {
  const formation =
    tense !== 'presente'
      ? FORMATION[tense]
      : verb.presente.io.endsWith('isco')
        ? '-ire mit -isc-: -isco, -isci, -isce, -iamo, -ite, -iscono'
        : PRESENTE_ENDINGS[(LONG[verb.infinitive] ?? plainInfinitive(verb)).slice(-3)];
  return { formation, reasons: explainReasons(verb, tense), notes: explainNotes(verb, tense) };
}
