import { describe, expect, it } from 'vitest';
import { GRAMMAR_BANK } from '../../data/grammarBank';
import { GRAMMAR_DETAILS } from '../../data/grammarDetails';
import { VERB_BANK } from '../../data/verbBank';
import { VerbTense } from '../../types/italian';
import { explainVerb, getDeviatingPersons } from '../verbExplain';
import { getVerbTasks, makeNewVerbExercises, makeTableCard } from '../verbPractice';

const verb = (infinitive: string) => VERB_BANK.find((v) => v.infinitive === infinitive)!;
const text = (infinitive: string, tense: VerbTense) => explainVerb(verb(infinitive), tense).reasons.join(' ');

describe('Erklärungen zu Verbformen', () => {
  it('nennt für jedes Verb und jede Zeitform einen Bauplan und einen Grund', () => {
    for (const { verb: v, tense, key } of getVerbTasks('ALL')) {
      const { formation, reasons } = explainVerb(v, tense);
      expect(formation, key).toBeTruthy();
      expect(reasons.length, key).toBeGreaterThan(0);
      expect(reasons.join(' '), key).not.toMatch(/undefined|null|\s{2}/);
    }
  });

  it('nennt kein Verb regelmäßig, dessen Präsens abweicht', () => {
    for (const v of VERB_BANK) {
      if (getDeviatingPersons(v, 'presente').length === 0) continue;
      expect(text(v.infinitive, 'presente'), v.infinitive).not.toContain(`${v.infinitive} ist regelmäßig`);
    }
  });

  it('begründet Schreibung, Stammwechsel und Hilfsverb', () => {
    expect(text('cercare', 'presente')).toContain('Vor i kommt ein h dazu');
    expect(explainVerb(verb('cercare'), 'presente').notes).toEqual({ tu: 'mit h', noi: 'mit h' });
    expect(Object.keys(explainVerb(verb('venire'), 'presente').notes)).toEqual(['io', 'tu', 'lui_lei', 'loro']);
    expect(text('mangiare', 'futuro')).toContain('Das i fällt vor dem e weg');
    expect(text('studiare', 'futuro')).toContain('Das i im Stamm bleibt stehen');
    expect(text('venire', 'futuro')).toContain('venire → verr-');
    expect(text('viaggiare', 'passatoProssimo')).toContain('mit avere, obwohl');
    expect(text('alzarsi', 'imperativo')).toContain('non alzarti!');
    expect(text('prendere', 'passatoRemoto')).toContain('presi, prese, presero');
  });

  it('zeigt den Grund auf der Lernkarte und nach der Antwort', () => {
    const task = getVerbTasks('A1').find((t) => t.key === 'verb:vb-pagare:presente')!;
    expect(makeTableCard(task).grammarTable![1]).toMatchObject({ form: 'paghi', note: 'mit h' });
    expect(makeNewVerbExercises(task).pop()!.explanationDe).toContain('damit das g hart klingt');
  });
});

describe('Ausnahmen auf den Regelkarten', () => {
  it('gehören zu einer vorhandenen Karte und stehen nicht doppelt', () => {
    const ids = new Set(GRAMMAR_BANK.map((g) => g.id));
    expect(Object.keys(GRAMMAR_DETAILS).filter((id) => !ids.has(id))).toEqual([]);
    expect(GRAMMAR_BANK.filter((g) => !g.exceptions?.length).map((g) => g.id)).toEqual([]);
    for (const card of GRAMMAR_BANK) {
      expect(new Set(card.exceptions!.map((e) => e.it)).size, card.id).toBe(card.exceptions!.length);
      card.table?.forEach((row) => expect(row.form, card.id).not.toContain('undefined'));
    }
  });
});
