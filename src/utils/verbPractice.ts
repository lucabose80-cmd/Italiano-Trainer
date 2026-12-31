import { getVerbAcceptedForms, getVerbForm, getVerbPersons, VERB_BANK } from '../data/verbBank';
import { VOCAB_BANK } from '../data/vocabBank';
import {
  CefrLevel,
  LevelFocus,
  SessionExercise,
  SrsEntry,
  VerbEntry,
  VerbPronoun,
  VerbTense,
} from '../types/italian';
import { scrambleChunks, shuffle } from './shuffle';
import { explainVerb } from './verbExplain';

/** Ein Verb in einer Zeitform: die Einheit, die gelernt und wiederholt wird. */
export interface VerbTask {
  key: string;
  verb: VerbEntry;
  tense: VerbTense;
  level: CefrLevel;
  moduleId: string;
}

type Srs = Record<string, SrsEntry>;

const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2'];

/** Reihenfolge, in der die Zeitformen eines Verbs freigeschaltet werden. */
const TENSES: { tense: VerbTense; level: CefrLevel; name: string }[] = [
  { tense: 'presente', level: 'A1', name: 'Presente' },
  { tense: 'passatoProssimo', level: 'A2', name: 'Passato prossimo' },
  { tense: 'imperfetto', level: 'A2', name: 'Imperfetto' },
  { tense: 'futuro', level: 'A2', name: 'Futuro semplice' },
  { tense: 'condizionale', level: 'A2', name: 'Condizionale' },
  { tense: 'imperativo', level: 'B1', name: 'Imperativo' },
  { tense: 'trapassatoProssimo', level: 'B1', name: 'Trapassato prossimo' },
  { tense: 'congiuntivoPresente', level: 'B1', name: 'Congiuntivo presente' },
  { tense: 'condizionalePassato', level: 'B1', name: 'Condizionale passato' },
  { tense: 'congiuntivoImperfetto', level: 'B2', name: 'Congiuntivo imperfetto' },
  { tense: 'passatoRemoto', level: 'B2', name: 'Passato remoto' },
];

const PERSON_LABELS: Record<VerbPronoun, string> = {
  io: 'io',
  tu: 'tu',
  lui_lei: 'lui / lei',
  noi: 'noi',
  voi: 'voi',
  loro: 'loro',
};

const PERSON_DE: Record<VerbPronoun, string> = {
  io: 'ich',
  tu: 'du',
  lui_lei: 'er / sie / Sie',
  noi: 'wir',
  voi: 'ihr',
  loro: 'sie',
};

const byInfinitive = new Map(VERB_BANK.map((v) => [v.infinitive, v]));

/** Alle Vokabeln, die ein Verb als Grundform enthalten, auch in Paaren wie „mangiare / bere“. */
const VERB_VOCAB = new Map<string, { id: string; moduleId: string; level: CefrLevel }[]>();
for (const item of VOCAB_BANK) {
  for (const part of item.it.replace(/\s*\([^)]*\)/g, '').split('/')) {
    const verb = byInfinitive.get(part.trim().replace(/ (a|di)$/, ''));
    if (verb) VERB_VOCAB.set(verb.id, [...(VERB_VOCAB.get(verb.id) ?? []), item]);
  }
}

const rank = (level: CefrLevel) => LEVELS.indexOf(level);

const ALL_TASKS: VerbTask[] = TENSES.flatMap(({ tense, level }) =>
  VERB_BANK.filter((verb) => getVerbPersons(verb, tense).length > 0).map((verb) => {
    const vocab = VERB_VOCAB.get(verb.id) ?? [];
    const verbRank = Math.min(rank(verb.level), ...vocab.map((v) => rank(v.level)));
    return {
      key: `verb:${verb.id}:${tense}`,
      verb,
      tense,
      level: LEVELS[Math.max(verbRank, rank(level))],
      moduleId: vocab[0]?.moduleId ?? 'verben',
    };
  }),
);

/** Verb-Aufgaben einer Stufe (samt der Stufen darunter) oder eines Moduls. */
export function getVerbTasks(focus: LevelFocus, moduleId?: string): VerbTask[] {
  if (moduleId) {
    return ALL_TASKS.filter((t) =>
      VERB_VOCAB.get(t.verb.id)?.some((v) => v.moduleId === moduleId),
    ).map((t) => ({ ...t, moduleId }));
  }
  return focus === 'ALL' ? ALL_TASKS : ALL_TASKS.filter((t) => rank(t.level) <= rank(focus));
}

/** Die Präsenstabelle eines Verbs als Lernkarte, bevor eine Form davon gebraucht wird. */
export function makePresenteCard(verb: VerbEntry): SessionExercise {
  return makeTableCard(ALL_TASKS.find((t) => t.key === `verb:${verb.id}:presente`)!);
}

/**
 * Konjugationen, die als Nächstes drankommen: nur von Verben, deren Grundform schon gelernt ist,
 * und eine neue Zeitform erst, wenn die vorige sitzt. Zeitformen über der bisher erreichten
 * Vokabelstufe bleiben zu, solange keine höhere Stufe gewählt ist.
 */
export function getNewVerbTasks(srs: Srs, tasks: VerbTask[], focus: LevelFocus): VerbTask[] {
  const seen = (key: string) => (srs[key]?.seen ?? 0) > 0;
  const reached =
    focus === 'ALL'
      ? Math.max(0, ...VOCAB_BANK.filter((v) => seen(`vocab:${v.id}`)).map((v) => rank(v.level)))
      : rank(focus);
  const settled = new Set<string>();
  return tasks.filter((task) => {
    const { verb, key } = task;
    if (settled.has(verb.id)) return false;
    if (seen(key)) {
      if (srs[key].box < 2) settled.add(verb.id);
      return false;
    }
    settled.add(verb.id);
    return (
      rank(task.level) <= reached &&
      Boolean(VERB_VOCAB.get(verb.id)?.some((v) => seen(`vocab:${v.id}`)))
    );
  });
}

function personLabel(person: VerbPronoun, tense: VerbTense): string {
  if (tense === 'imperativo' && person === 'lui_lei') return 'Lei (höflich)';
  const prefix = tense.startsWith('congiuntivo') ? 'che ' : '';
  return `${prefix}${PERSON_LABELS[person]}`;
}

function baseExercise({ key, verb, tense, level, moduleId }: VerbTask) {
  return {
    srsKey: key,
    moduleId,
    level,
    register: 'neutral' as const,
    badge: `Konjugation · ${TENSES.find((t) => t.tense === tense)!.name}`,
    title: `${verb.infinitive} (${verb.meaningDe})`,
  };
}

export function makeTableCard(task: VerbTask): SessionExercise {
  const { verb, tense, key } = task;
  const { title, ...base } = baseExercise(task);
  const { formation, reasons, notes } = explainVerb(verb, tense);
  return {
    ...base,
    id: `learn-${key}`,
    srsKey: `verb_intro:${verb.id}:${tense}`,
    targetSrsKey: key,
    kind: 'learn_grammar',
    promptDe: title,
    promptIt: `So wird ${verb.infinitive} konjugiert.`,
    answer: '',
    acceptedAnswers: [],
    explanationDe: '',
    formation,
    ruleDe: reasons.join(' '),
    grammarTable: getVerbPersons(verb, tense).map((p) => ({
      pronoun: `${personLabel(p, tense)}${tense === 'imperativo' ? '' : ` (${PERSON_DE[p]})`}`,
      form: getVerbForm(verb, tense, p),
      note: notes[p],
    })),
    // Die Beispielsätze der Verbliste stehen nicht immer in der gezeigten Zeitform.
    speakText: getVerbPersons(verb, tense).map((p) => getVerbForm(verb, tense, p)).join(', '),
  };
}

function makeTablePuzzle(task: VerbTask): SessionExercise {
  const { verb, tense, key } = task;
  const { title, ...base } = baseExercise(task);
  const persons = getVerbPersons(verb, tense);
  const forms = persons.map((p) => getVerbForm(verb, tense, p));
  return {
    ...base,
    id: `puzzle-${key}`,
    kind: 'grammar_drill',
    promptDe: `Ordne die Formen: ${persons.map((p) => personLabel(p, tense)).join(' → ')}`,
    promptIt: title,
    speakText: forms.join(', '),
    answer: forms.join(' '),
    acceptedAnswers: [forms.join(' ')],
    chunks: scrambleChunks(forms),
    explanationDe: persons.map((p, i) => `${personLabel(p, tense)}: ${forms[i]}`).join(' · '),
  };
}

function makeFormQuestion(task: VerbTask, person: VerbPronoun, typed: boolean): SessionExercise {
  const { verb, tense, key } = task;
  const { title, ...base } = baseExercise(task);
  const persons = getVerbPersons(verb, tense);
  const answer = getVerbForm(verb, tense, person);
  const accepted = getVerbAcceptedForms(verb, answer);
  const wrong = Array.from(new Set(persons.map((p) => getVerbForm(verb, tense, p)))).filter(
    (form) => !accepted.includes(form),
  );
  const label = personLabel(person, tense);
  return {
    ...base,
    id: `form-${key}-${person}`,
    kind: 'grammar_drill',
    promptDe: typed ? `Schreibe die Form für „${label}“` : `Welche Form gehört zu „${label}“?`,
    promptIt: title,
    speakText: answer,
    answer,
    acceptedAnswers: accepted,
    choices: typed ? undefined : shuffle([answer, ...shuffle(wrong).slice(0, 3)]),
    explanationDe: `${label}: ${answer}. ${explainVerb(verb, tense).reasons[0]}`,
  };
}

/** Zwei Personen je Durchgang; über die Wiederholungen kommen alle an die Reihe. */
function makeFormQuestions(task: VerbTask, seen: number, typed: boolean): SessionExercise[] {
  const persons = getVerbPersons(task.verb, task.tense);
  return [0, 1].map((i) => makeFormQuestion(task, persons[(seen + i) % persons.length], typed));
}

/** Aufgaben je Verb ohne die Tabellenkarte. */
export const NEW_VERB_SLOTS = 3;
export const REVIEW_VERB_SLOTS = 2;

export function makeNewVerbExercises(task: VerbTask, srs: Srs = {}): SessionExercise[] {
  const table = makeTableCard(task);
  return [
    ...(srs[table.srsKey] ? [] : [table]),
    makeTablePuzzle(task),
    ...makeFormQuestions(task, 0, false),
  ];
}

export function makeVerbReviewExercises(task: VerbTask, entry: SrsEntry): SessionExercise[] {
  return [
    // Zuletzt falsch oder nie richtig: die Tabelle vor der Abfrage noch einmal zeigen.
    ...(entry.box === 0 ? [makeTableCard(task)] : []),
    ...makeFormQuestions(task, entry.seen, entry.box >= 2),
  ];
}
