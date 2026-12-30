import { describe, expect, it } from 'vitest';
import { DIALOGUE_BANK } from '../../data/dialogueBank';
import { GRAMMAR_BANK } from '../../data/grammarBank';
import { MODULES } from '../../data/modules';
import { READING_BANK } from '../../data/readingBank';
import { VERB_BANK } from '../../data/verbBank';
import { VOCAB_BANK } from '../../data/vocabBank';
import { LevelFocus, SessionExercise, UserState } from '../../types/italian';
import {
  addDaysIso,
  buildDailyMixSession,
  buildGuidedLessonSession,
  getNextRecommendedModule,
  markItemIntroduced,
  recordAnswerResult,
} from '../srsEngine';
import { createDefaultState } from '../storage';
import { findMissing, getDrillRequirement, getRequirement, getUnitCard, Knowledge, Requirement } from '../wordKnowledge';

const START = '2026-01-01';
const isCard = (ex: SessionExercise) => ex.kind === 'learn_vocab' || ex.kind === 'learn_grammar';

/** Spielt eine Runde durch und meldet alles, was ohne Einführung abgefragt wurde. */
function play(state: UserState, session: SessionExercise[], focus: LevelFocus, day: string, problems: string[]) {
  let next = state;
  for (const ex of session) {
    if (isCard(ex)) {
      next = markItemIntroduced(next, ex.srsKey, day);
      continue;
    }
    if (ex.srsKey.startsWith('vocab:') && !next.srs[ex.srsKey]) problems.push(`Wort ohne Karte: ${ex.answer}`);
    const requirement = (next.srs[ex.srsKey]?.box ?? 0) >= 1 ? null : getRequirement(ex);
    if (requirement) {
      findMissing(requirement, new Knowledge(next.srs, focus)).needs.forEach((need) =>
        problems.push(`${ex.promptIt ?? ex.answer}: ${need.kind === 'tense' ? need.unit.name : need.item.it} (${need.kind})`),
      );
    }
    next = recordAnswerResult(next, ex.srsKey, true, day);
  }
  return next;
}

describe('Erst einführen, dann abfragen', () => {
  it('setzt in den Lektionen von null an nie ein unbekanntes Wort voraus', () => {
    const problems: string[] = [];
    let state = createDefaultState(START);
    let day = START;
    const visited = new Set<string>();
    for (let i = 0; i < 160; i += 1) {
      const mod = getNextRecommendedModule('ALL', state.srs);
      visited.add(mod.id);
      state = play(state, buildGuidedLessonSession(mod.id, state.srs, 5, day, 'ALL'), mod.level, day, problems);
      day = addDaysIso(day, 1);
    }
    expect(problems).toEqual([]);
    // Es geht der Reihe nach voran, kein Modul bleibt hängen.
    expect([...visited]).toEqual(MODULES.slice(0, visited.size).map((m) => m.id));
    expect(visited.size).toBeGreaterThan(9);
  }, 60_000);

  it('setzt auch im Tages-Mix nie ein unbekanntes Wort voraus', () => {
    const problems: string[] = [];
    let state = createDefaultState(START);
    let day = START;
    for (let i = 0; i < 80; i += 1) {
      state = play(state, buildDailyMixSession(state.srs, 10, { levelFocus: 'ALL' }, day), 'ALL', day, problems);
      day = addDaysIso(day, 1);
    }
    expect(problems).toEqual([]);
  }, 60_000);

  it.each(MODULES.map((m) => [m.id, m.level] as const))('führt %s vom leeren Stand bis zum Ende', (id, level) => {
    const problems: string[] = [];
    let state = createDefaultState(START);
    let day = START;
    const open = () => getNextRecommendedModule(level, state.srs);
    const others = MODULES.filter((m) => m.level === level && m.id !== id);
    // Alles andere der Stufe gilt als gelöst, damit nur dieses Modul übrig ist.
    const solved = (key: string) => {
      state = recordAnswerResult(state, key, true, '2100-01-01');
    };
    others.forEach((m) => {
      DIALOGUE_BANK.filter((d) => d.moduleId === m.id).forEach((d) => solved(`dlg:${d.id}`));
      READING_BANK.filter((r) => r.moduleId === m.id).forEach((r) => r.questions.forEach((q) => solved(`read:${q.id}`)));
      GRAMMAR_BANK.filter((g) => g.moduleId === m.id).forEach((g) => g.drills.forEach((d) => solved(`grammar:${d.id}`)));
      VOCAB_BANK.filter((v) => v.moduleId === m.id).forEach((v) => solved(`vocab:${v.id}`));
    });
    expect(open().id).toBe(id);
    let lessons = 0;
    const done = () =>
      VOCAB_BANK.filter((v) => v.moduleId === id).every((v) => (state.srs[`vocab:${v.id}`]?.box ?? 0) > 0) &&
      GRAMMAR_BANK.filter((g) => g.moduleId === id).every((g) => g.drills.every((d) => (state.srs[`grammar:${d.id}`]?.box ?? 0) > 0)) &&
      DIALOGUE_BANK.filter((d) => d.moduleId === id).every((d) => (state.srs[`dlg:${d.id}`]?.box ?? 0) > 0) &&
      READING_BANK.filter((r) => r.moduleId === id && !r.examLength).every((r) => r.questions.every((q) => (state.srs[`read:${q.id}`]?.box ?? 0) > 0));
    while (!done() && lessons < 120) {
      state = play(state, buildGuidedLessonSession(id, state.srs, 5, day), level, day, problems);
      day = addDaysIso(day, 1);
      lessons += 1;
    }
    expect(done()).toBe(true);
    expect(problems).toEqual([]);
  }, 60_000);

  it('stellt „come“ und die Formen von „chiamarsi“ vor der ersten Aufgabe damit vor', () => {
    const known = new Knowledge({}, 'ALL');
    const missing = findMissing({ texts: ['Come si chiama tua sorella?'], level: 'A1' }, known).needs;
    expect(missing.some((n) => n.kind === 'vocab' && n.item.it === 'come')).toBe(true);
    expect(missing.some((n) => n.kind === 'verb' && n.verb.infinitive === 'chiamarsi')).toBe(true);
    missing.forEach((n) => known.learn(n));
    const forms = Object.values(VERB_BANK.find((v) => v.infinitive === 'chiamarsi')!.presente).join(' ');
    expect(findMissing({ texts: ['Come', forms], level: 'A1' }, known).needs).toEqual([]);
  });

  it('verlangt vor einer Zeitform ihre Regelkarte, auch wenn das Verb schon bekannt ist', () => {
    const vocabOnly = Object.fromEntries(
      VOCAB_BANK.map((v) => [`vocab:${v.id}`, { itemId: v.id, box: 3, dueAt: START, seen: 3, correct: 3, lastSeenAt: START }]),
    );
    const tenses = (text: string, srs: UserState['srs'] = vocabOnly) =>
      findMissing({ texts: [text], level: 'B1' }, new Knowledge(srs, 'ALL')).needs.flatMap((n) =>
        n.kind === 'tense' ? [n.unit.id] : [],
      );
    expect(tenses('Domani arriveremo tardi.')).toEqual(['futuro']);
    expect(tenses('Ieri ho lavorato.')).toEqual(['ppAvere']);
    expect(tenses('Ieri sono tornato.')).toEqual(['ppEssere']);
    expect(tenses('Avevo già lavorato.').sort()).toEqual(expect.arrayContaining(['trapassato']));
    // Gleich geschriebene Präsensformen zählen nicht als Zeitform.
    expect(tenses('Mangiate con noi?')).toEqual([]);
    const card = { ...vocabOnly, 'grammar_intro:g-futuro': vocabOnly[`vocab:${VOCAB_BANK[0].id}`] };
    expect(tenses('Domani arriveremo tardi.', card)).toEqual([]);
    const table = { ...vocabOnly, 'verb_intro:v-essere:futuro': vocabOnly[`vocab:${VOCAB_BANK[0].id}`] };
    expect(tenses('Domani arriveremo tardi.', table)).toEqual([]);
  });

  it('nimmt als falsche Antworten schon vorgestellte Wörter', () => {
    const session = buildGuidedLessonSession(MODULES[0].id, {}, 5, START);
    const cards = session.filter((ex) => ex.kind === 'learn_vocab').map((ex) => ex.promptIt);
    session
      .filter((ex) => ex.kind === 'vocab_de_it')
      .forEach((ex) => ex.choices!.forEach((choice) => expect(cards).toContain(choice)));
  });
});

describe('Inhalte passen zur Stufe', () => {
  const check = (level: 'A1' | 'A2', requirement: Requirement | null, label: string): string[] => {
    if (!requirement) return [];
    const { needs, unlisted } = findMissing(requirement, new Knowledge({}, 'ALL'));
    return [...unlisted, ...needs.flatMap((n) => (n.kind === 'tense' ? (getUnitCard(n.unit).level > level ? [n.unit.name] : []) : n.item.level > level ? [n.item.it] : []))].map((w) => `${label}: ${w}`);
  };

  it.each(['A1', 'A2'] as const)('%s kommt mit den Vokabeln bis zu dieser Stufe aus', (level) => {
    const problems = [
      ...GRAMMAR_BANK.filter((g) => g.level === level).flatMap((g) =>
        g.drills.flatMap((d) => check(level, getDrillRequirement(g, d), d.id)),
      ),
      ...DIALOGUE_BANK.filter((d) => d.level === level).flatMap((d) =>
        check(level, { texts: [d.speakerLineIt, ...d.acceptedReplies], level }, d.id),
      ),
      ...READING_BANK.filter((r) => r.level === level && !r.examLength).flatMap((r) =>
        check(level, { texts: [r.textIt], level }, r.id),
      ),
    ];
    expect(problems).toEqual([]);
  });

  it('kennt keinen Kaffeebar-Schwerpunkt mehr', () => {
    const tracks = [...VOCAB_BANK, ...DIALOGUE_BANK, ...MODULES].map((x) => x.track as string);
    expect(tracks).not.toContain('kaffeebar');
    const moduleIds = new Set(MODULES.map((m) => m.id));
    [...VOCAB_BANK, ...DIALOGUE_BANK, ...READING_BANK, ...GRAMMAR_BANK].forEach((x) =>
      expect(moduleIds).toContain(x.moduleId),
    );
  });
});
