import { describe, expect, it } from 'vitest';
import { GRAMMAR_BANK } from '../../data/grammarBank';
import { getArticleNotes } from '../articles';
import { findMissing, findTextWords, getDrillRequirement, Knowledge } from '../wordKnowledge';

const short = (it: string) => getArticleNotes(it).map((n) => `${n.phrase}: ${n.grammar}`);

describe('Artikel zu den Vokabeln', () => {
  it('nennt Geschlecht und Zahl je Nomen', () => {
    expect(short('il pane / il formaggio')).toEqual(['il pane: männlich, Einzahl', 'il formaggio: männlich, Einzahl']);
    expect(short('l’acqua')).toEqual(['l’acqua: weiblich, Einzahl']);
    expect(short('l’uovo / le uova')).toEqual(['l’uovo: männlich, Einzahl', 'le uova: weiblich, Mehrzahl']);
    expect(short('l’insegnante')).toEqual(['l’insegnante: männlich oder weiblich, Einzahl']);
  });

  it('begründet die Form und nennt das Gegenstück', () => {
    const [lo] = getArticleNotes('lo zaino');
    expect(lo.reason).toContain('mit z beginnt');
    expect(lo.other).toBe('„ein“: uno zaino');
    expect(getArticleNotes('un tramezzino')[0].other).toBe('„der/die/das“: il tramezzino');
  });

  it('lässt ganze Sätze und Wörter ohne Nomen in Ruhe', () => {
    expect(getArticleNotes('La ringrazio.')).toEqual([]);
    expect(getArticleNotes('mangiare')).toEqual([]);
    expect(getArticleNotes('il mio / la mia')).toEqual([]);
  });
});

describe('Wörter eines Satzes', () => {
  it('führt „mangiare“ und „il pane“ vor dem ersten Satz damit ein', () => {
    const card = GRAMMAR_BANK.find((g) => g.id === 'g-satzbau-basis')!;
    const drill = card.drills.find((d) => d.id === 'gd-sb-1')!;
    const needs = findMissing(getDrillRequirement(card, drill)!, new Knowledge({}, 'ALL')).needs;
    const words = needs.map((n) => (n.kind === 'tense' ? n.unit.name : n.item.it));
    expect(words).toContain('mangiare');
    expect(words.some((w) => w.includes('il pane'))).toBe(true);
  });

  it('findet zu einer gebeugten Form die Vokabel', () => {
    const words = findTextWords('Io mangio il pane.');
    expect(words.map((w) => w.word)).toEqual(['io', 'mangio', 'pane']);
    expect(words[1].item.it).toBe('mangiare');
  });
});
