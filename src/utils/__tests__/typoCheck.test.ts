import { describe, expect, it } from 'vitest';
import { getVerbAcceptedForms, getVerbForm, getVerbPersons, VERB_BANK } from '../../data/verbBank';
import { VOCAB_BANK } from '../../data/vocabBank';
import { evaluateTypedAnswer } from '../typoCheck';

const check = (typed: string, answer: string, formMatters = false) => {
  const res = evaluateTypedAnswer(typed, [answer], { formMatters });
  return res.correct ? (res.hint ? 'verziehen' : 'richtig') : res.ask ? 'frage' : 'falsch';
};

describe('Spielraum beim Tippen', () => {
  it.each([
    ['capuccino', 'cappuccino'],
    ['capucino', 'cappuccino'],
    ['bira', 'birra'],
    ['perchè', 'perché'],
    ['perche', 'perché'],
    ['il caffe e pronto', 'Il caffè è pronto.'],
    ['Vorei un capuccino', 'Vorrei un cappuccino.'],
  ])('%s für %s', (typed, answer) => {
    expect(check(typed, answer)).toBe('verziehen');
  });

  it.each([
    // Ein anderes Wort
    ['casa', 'cassa'],
    ['pala', 'palla'],
    ['e', 'è'],
    // Ein Buchstabe daneben
    ['aqua', 'acqua'],
    ['birraa', 'birra'],
    ['bicicleta rosa', 'bicicletta rossa'],
    ['ristornate', 'ristorante'],
    ['perfavore', 'per favore'],
    ['l acqua', "l'acqua"],
  ])('fragt nach: %s für %s', (typed, answer) => {
    expect(check(typed, answer)).toBe('frage');
  });

  it.each([
    ['gatta', 'gatto'],
    ['un', 'una'],
    ['il', 'lo'],
    ['cane', 'gatto'],
    ['libri', 'libro'],
    ['', 'ciao'],
  ])('bleibt falsch: %s für %s', (typed, answer) => {
    expect(check(typed, answer)).toBe('falsch');
  });

  it('unterscheidet bei Verben Tippfehler von falschen Formen', () => {
    expect(check('sarano', 'saranno', true)).toBe('verziehen');
    expect(check('parlero', 'parlerò', true)).toBe('verziehen');
    expect(check('parlo', 'parlò', true)).toBe('frage');
    expect(check('parleremo', 'parleremmo', true)).toBe('frage');
    expect(check('parlono', 'parlano', true)).toBe('falsch');
    expect(check('parlarò', 'parlerò', true)).toBe('falsch');
    expect(check('potrai', 'potrei', true)).toBe('falsch');
  });

  it('lässt keine andere Form desselben Verbs ohne Nachfrage durch', () => {
    const leaks: string[] = [];
    for (const verb of VERB_BANK) {
      const tenses = ['presente', 'imperfetto', 'futuro', 'condizionale', 'passatoRemoto'] as const;
      const forms = [
        ...new Set(tenses.flatMap((t) => getVerbPersons(verb, t).map((p) => getVerbForm(verb, t, p)))),
      ];
      for (const answer of forms) {
        const accepted = getVerbAcceptedForms(verb, answer);
        for (const typed of forms) {
          if (accepted.includes(typed)) continue;
          // Bei reflexiven Formen aus zwei Wörtern klärt das Pronomen, was gemeint ist.
          if (typed.includes(' ')) continue;
          if (evaluateTypedAnswer(typed, accepted, { formMatters: true }).correct) leaks.push(`${typed}/${answer}`);
        }
      }
    }
    expect(leaks).toEqual([]);
  });

  it('nimmt jede Vokabel ohne Hinweis an', () => {
    for (const v of VOCAB_BANK) expect(check(v.it, v.it), v.id).toBe('richtig');
  });
});
