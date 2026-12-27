import { VerbEntry, VerbForms, VerbPronoun, VerbTense } from '../types/italian';

type P6 = [string, string, string, string, string, string];
type P4 = [string, string, string, string];

const PERSONS: VerbPronoun[] = ['io', 'tu', 'lui_lei', 'noi', 'voi', 'loro'];

const REFLEXIVE: VerbForms = { io: 'mi', tu: 'ti', lui_lei: 'si', noi: 'ci', voi: 'vi', loro: 'si' };

const AUX: Record<'avere' | 'essere', Record<'presente' | 'imperfetto' | 'condizionale', VerbForms>> = {
  avere: {
    presente: toForms(['ho', 'hai', 'ha', 'abbiamo', 'avete', 'hanno']),
    imperfetto: toForms(['avevo', 'avevi', 'aveva', 'avevamo', 'avevate', 'avevano']),
    condizionale: toForms(['avrei', 'avresti', 'avrebbe', 'avremmo', 'avreste', 'avrebbero']),
  },
  essere: {
    presente: toForms(['sono', 'sei', 'è', 'siamo', 'siete', 'sono']),
    imperfetto: toForms(['ero', 'eri', 'era', 'eravamo', 'eravate', 'erano']),
    condizionale: toForms(['sarei', 'saresti', 'sarebbe', 'saremmo', 'sareste', 'sarebbero']),
  },
};

/** Bei diesen Verben weicht das voi im Imperativ vom Präsens ab. */
const IMPERATIVO_VOI: Record<string, string> = {
  essere: 'siate',
  avere: 'abbiate',
  sapere: 'sappiate',
  volere: 'vogliate',
};

function toForms(a: string[]): VerbForms {
  return { io: a[0], tu: a[1], lui_lei: a[2], noi: a[3], voi: a[4], loro: a[5] };
}

function buildPassatoRemoto(infinitive: string, io: string, lui: string, congImpIo: string): VerbForms {
  if (infinitive === 'essere') return toForms(['fui', 'fosti', 'fu', 'fummo', 'foste', 'furono']);
  const stem = congImpIo.replace(/ssi$/, '');
  let loro = `${lui}ro`;
  if (lui.endsWith('ò')) loro = `${stem}rono`;
  else if (lui.endsWith('ì') || lui.endsWith('é')) loro = `${stem}rono`;
  return toForms([io, `${stem}sti`, lui, `${stem}mmo`, `${stem}ste`, loro]);
}

/** Die Tabellen nennen nur die unregelmäßigen Stellen; voi und loro folgen festen Regeln. */
export function mkVerb(
  id: string,
  infinitive: string,
  meaningDe: string,
  level: VerbEntry['level'],
  irregular: boolean,
  pres: P6,
  aux: 'avere' | 'essere',
  participle: string,
  imp: P4,
  fut: P4,
  cond: P4,
  imper: [string, string, string] | null,
  gerundio: string,
  congP: P4,
  congImp: [string, string, string],
  pr: [string, string],
  exampleIt: string,
  exampleDe: string,
): VerbEntry {
  return {
    id,
    infinitive,
    meaningDe,
    level,
    irregular,
    presente: toForms(pres),
    passatoProssimo: {
      aux,
      participle,
      ioForm: `${AUX[aux].presente.io} ${participle.split('/')[0]}`,
    },
    imperfetto: toForms([...imp, imp[3].replace(/mo$/, 'te'), `${imp[2]}no`]),
    futuro: toForms([...fut, fut[3].replace(/mo$/, 'te'), fut[0].replace(/ò$/, 'anno')]),
    condizionale: toForms([...cond, cond[3].replace(/mmo$/, 'ste'), `${cond[2]}ro`]),
    imperativo: imper && {
      tu: imper[0],
      lei: imper[1],
      noi: imper[2],
      voi: IMPERATIVO_VOI[infinitive] ?? pres[4],
    },
    gerundio,
    congiuntivoPresente: toForms([...congP, congP[3].replace(/mo$/, 'te'), `${congP[2]}no`]),
    congiuntivoImperfetto: toForms([
      congImp[0],
      congImp[0],
      congImp[1],
      congImp[2],
      congImp[2].replace(/ssimo$/, 'ste'),
      `${congImp[1]}ro`,
    ]),
    passatoRemoto: buildPassatoRemoto(infinitive, pr[0], pr[1], congImp[0]),
    exampleIt,
    exampleDe,
  };
}

export interface VerbPattern {
  aux?: 'avere' | 'essere';
  /** Partizip ohne Endung für Person, z. B. „perso“. */
  part?: string;
  /** Verben auf -ire mit -isc-, z. B. finisco. */
  isc?: boolean;
  /** Unregelmäßiges Präsens. */
  pres?: P6;
  /** Unregelmäßiger Futurstamm, z. B. „terr“. */
  fut?: string;
  /** Unregelmäßiges Passato remoto (io), z. B. „persi“. */
  pr?: string;
  /** Alter Langstamm verkürzter Infinitive, z. B. „traducere“ zu tradurre. */
  long?: string;
}

/** Baut ein Verb aus Infinitiv und wenigen Abweichungen; „-si“ am Ende macht es reflexiv. */
export function mkPatternVerb(
  infinitive: string,
  meaningDe: string,
  level: VerbEntry['level'],
  pattern: VerbPattern,
  exampleIt: string,
  exampleDe: string,
): VerbEntry {
  const reflexive = infinitive.endsWith('si');
  const plain = reflexive ? `${infinitive.slice(0, -2)}e` : infinitive;
  const long = pattern.long ?? plain;
  const conj = long.slice(-3) as 'are' | 'ere' | 'ire';
  const stem = long.slice(0, -3);
  const isAre = conj === 'are';

  // Schreibung vor i und e: cerchi, mangi, studi.
  const beforeI = isAre ? (/[cg]$/.test(stem) ? `${stem}h` : stem.replace(/i$/, '')) : stem;
  const beforeE = isAre
    ? /[cg]$/.test(stem)
      ? `${stem}h`
      : stem.replace(/([cg])i$/, '$1')
    : stem;
  const iscStem = pattern.isc ? `${stem}isc` : stem;

  const pres: P6 =
    pattern.pres ??
    (isAre
      ? [`${stem}o`, `${beforeI}i`, `${stem}a`, `${beforeI}iamo`, `${stem}ate`, `${stem}ano`]
      : [
          `${iscStem}o`,
          `${iscStem}i`,
          `${iscStem}e`,
          `${stem}iamo`,
          `${stem}${conj === 'ere' ? 'ete' : 'ite'}`,
          `${iscStem}ono`,
        ]);

  const v = conj[0];
  const futStem = pattern.fut ?? (isAre ? `${beforeE}er` : `${stem}${v}r`);
  const congSg = isAre ? pres[1] : pres[0].replace(/o$/, 'a');
  const participle = pattern.part ?? `${stem}${conj === 'ere' ? 'ut' : `${v}t`}o`;
  const aux = reflexive ? 'essere' : (pattern.aux ?? 'avere');
  const prIo = pattern.pr ?? `${stem}${v}i`;
  const prLui = pattern.pr
    ? pattern.pr.replace(/i$/, 'e')
    : `${stem}${isAre ? 'ò' : conj === 'ere' ? 'é' : 'ì'}`;

  const base = mkVerb(
    `vb-${infinitive}`,
    infinitive,
    meaningDe,
    level,
    Boolean(pattern.part || pattern.isc || pattern.pres || pattern.fut || pattern.pr || pattern.long),
    pres,
    aux,
    aux === 'essere' ? `${participle}/a` : participle,
    [`${stem}${v}vo`, `${stem}${v}vi`, `${stem}${v}va`, `${stem}${v}vamo`],
    [`${futStem}ò`, `${futStem}ai`, `${futStem}à`, `${futStem}emo`],
    [`${futStem}ei`, `${futStem}esti`, `${futStem}ebbe`, `${futStem}emmo`],
    [isAre ? pres[2] : pres[1], congSg, pres[3]],
    `${stem}${isAre ? 'ando' : 'endo'}`,
    [congSg, congSg, congSg, pres[3]],
    [`${stem}${v}ssi`, `${stem}${v}sse`, `${stem}${v}ssimo`],
    [prIo, prLui],
    exampleIt,
    exampleDe,
  );
  return reflexive ? makeReflexive(base) : base;
}

function makeReflexive(verb: VerbEntry): VerbEntry {
  const withPronoun = (forms: VerbForms) =>
    toForms(PERSONS.map((p) => `${REFLEXIVE[p]} ${forms[p]}`));
  return {
    ...verb,
    reflexive: true,
    presente: withPronoun(verb.presente),
    imperfetto: withPronoun(verb.imperfetto),
    futuro: withPronoun(verb.futuro),
    condizionale: withPronoun(verb.condizionale),
    congiuntivoPresente: withPronoun(verb.congiuntivoPresente),
    congiuntivoImperfetto: withPronoun(verb.congiuntivoImperfetto),
    passatoRemoto: withPronoun(verb.passatoRemoto),
    passatoProssimo: { ...verb.passatoProssimo, ioForm: `mi ${verb.passatoProssimo.ioForm}` },
    imperativo: verb.imperativo && {
      tu: `${verb.imperativo.tu}ti`,
      lei: `si ${verb.imperativo.lei}`,
      noi: `${verb.imperativo.noi}ci`,
      voi: `${verb.imperativo.voi}vi`,
    },
    gerundio: `${verb.gerundio}si`,
  };
}

/** Personen, die es in einer Zeitform gibt. Im Imperativo steht lui_lei für das höfliche Lei. */
export function getVerbPersons(verb: VerbEntry, tense: VerbTense): VerbPronoun[] {
  if (tense !== 'imperativo') return PERSONS;
  return verb.imperativo ? ['tu', 'lui_lei', 'noi', 'voi'] : [];
}

function compoundForm(
  verb: VerbEntry,
  auxTense: 'presente' | 'imperfetto' | 'condizionale',
  person: VerbPronoun,
): string {
  const { aux, participle } = verb.passatoProssimo;
  const masculine = participle.split('/')[0];
  const plural = person === 'noi' || person === 'voi' || person === 'loro';
  const agreed = aux === 'essere' && plural ? masculine.replace(/o$/, 'i') : masculine;
  const pronoun = verb.reflexive ? `${REFLEXIVE[person]} ` : '';
  return `${pronoun}${AUX[aux][auxTense][person]} ${agreed}`;
}

export function getVerbForm(verb: VerbEntry, tense: VerbTense, person: VerbPronoun): string {
  switch (tense) {
    case 'passatoProssimo':
      return compoundForm(verb, 'presente', person);
    case 'trapassatoProssimo':
      return compoundForm(verb, 'imperfetto', person);
    case 'condizionalePassato':
      return compoundForm(verb, 'condizionale', person);
    case 'imperativo': {
      const imp = verb.imperativo;
      if (!imp) return '';
      if (person === 'tu') return imp.tu;
      if (person === 'noi') return imp.noi;
      if (person === 'voi') return imp.voi;
      return imp.lei;
    }
    default:
      return verb[tense][person];
  }
}

const FORM_VARIANTS: Record<string, string[]> = {
  diedi: ['detti'],
  diede: ['dette'],
  diedero: ['dettero'],
  devo: ['debbo'],
  devono: ['debbono'],
  debba: ['deva'],
  debbano: ['devano'],
  fai: ['fa’'],
  dai: ['da’'],
  stai: ['sta’'],
  vai: ['va’'],
  siedo: ['seggo'],
};

const ALL_TENSES: VerbTense[] = [
  'presente',
  'passatoProssimo',
  'imperfetto',
  'futuro',
  'condizionale',
  'trapassatoProssimo',
  'condizionalePassato',
  'congiuntivoPresente',
  'congiuntivoImperfetto',
  'imperativo',
  'passatoRemoto',
];

/** Neben der Hauptform auch weibliche Partizipien, gleichwertige Nebenformen und das Pronomen gelten lassen. */
export function getVerbAcceptedForms(verb: VerbEntry, form: string): string[] {
  const accepted = [form, ...(FORM_VARIANTS[form] ?? [])];
  const participle = verb.passatoProssimo.participle.split('/')[0];
  const stem = participle.slice(0, -1);
  if (verb.passatoProssimo.aux === 'essere') {
    if (form.endsWith(` ${participle}`)) accepted.push(form.replace(/o$/, 'a'));
    if (form.endsWith(` ${stem}i`)) accepted.push(form.replace(/i$/, 'e'));
  }
  // Verben auf -ere haben im Passato remoto oft zwei Formen: credei / credetti.
  const pr = verb.passatoRemoto;
  if (pr.lui_lei.endsWith('é')) {
    if (form === pr.io) accepted.push(form.replace(/ei$/, 'etti'));
    if (form === pr.lui_lei) accepted.push(form.replace(/é$/, 'ette'));
    if (form === pr.loro) accepted.push(form.replace(/erono$/, 'ettero'));
  }
  const pronouns = ['io', 'tu', 'lui', 'lei', 'noi', 'voi', 'loro'];
  const matching = pronouns.filter((p) => {
    const key = (p === 'lui' || p === 'lei' ? 'lui_lei' : p) as VerbPronoun;
    return ALL_TENSES.some((t) => t !== 'imperativo' && getVerbForm(verb, t, key) === form);
  });
  return [...accepted, ...matching.flatMap((p) => accepted.map((f) => `${p} ${f}`))];
}
