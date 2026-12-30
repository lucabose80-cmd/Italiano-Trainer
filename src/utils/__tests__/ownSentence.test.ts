import { describe, expect, it } from 'vitest';
import { DIALOGUE_BANK } from '../../data/dialogueBank';
import { GRAMMAR_BANK } from '../../data/grammarBank';
import { READING_BANK } from '../../data/readingBank';
import { VERB_BANK } from '../../data/verbBank';
import { VOCAB_BANK } from '../../data/vocabBank';
import { SrsEntry } from '../../types/italian';
import { getCatchUpLabel } from '../catchUp';
import { buildAiQuestion } from '../ownSentence/aiQuestion';
import { checkOwnSentence } from '../ownSentence/check';
import { SENTENCE_RULES, usesRule } from '../ownSentence/rules';
import { getOwnSentenceKey, isRuleMastered, makeOwnSentenceExercise } from '../ownSentence/task';
import { tokenize } from '../ownSentence/tokens';
import { buildDailyMixSession, buildGuidedLessonSession, getDueSrsCount } from '../srsEngine';

const TODAY = '2026-12-30';
const RULE = 'g-satzbau-basis';
const cards = GRAMMAR_BANK.filter((g) => g.id !== 'g-aussprache');
const sentences = (text: string) => text.split(/(?<=[.!?])\s+/);
const check = (text: string) => checkOwnSentence(text, RULE, []);

const entry = (itemId: string, box: number, dueAt = '2027-06-01'): SrsEntry => ({
  itemId, box, dueAt, seen: 4, correct: 4, lastSeenAt: '2026-12-01T10:00:00.000Z',
});
const mastered = (cardId: string, box = 4): Record<string, SrsEntry> =>
  Object.fromEntries(GRAMMAR_BANK.find((g) => g.id === cardId)!.drills.map((d) => [`grammar:${d.id}`, entry(`grammar:${d.id}`, box)]));

describe('Regel im Satz finden', () => {
  it('kennt jede Regel, die sich schreiben lässt', () => {
    expect(cards.filter((g) => !SENTENCE_RULES[g.id]).map((g) => g.id)).toEqual([]);
  });

  it('findet die Regel in mindestens einem Beispiel jeder Karte', () => {
    const missing = cards.filter((g) => !g.examples.some((e) => usesRule(g.id, tokenize(e.it))));
    expect(missing.map((g) => g.id)).toEqual([]);
  });
});

describe('Eigenen Satz prüfen', () => {
  it('hält keinen Satz der App für falsch', () => {
    const texts = [
      ...GRAMMAR_BANK.flatMap((g) => g.examples.map((e) => e.it)),
      ...VOCAB_BANK.map((v) => v.exampleIt),
      ...VERB_BANK.map((v) => v.exampleIt),
      ...DIALOGUE_BANK.flatMap((d) => [d.speakerLineIt, ...d.acceptedReplies]),
      ...READING_BANK.filter((r) => !r.task).map((r) => r.textIt),
    ].flatMap(sentences);
    const flagged = texts.filter((t) => ['wrong', 'typo'].includes(check(t).verdict));
    expect(texts.length).toBeGreaterThan(2000);
    expect(flagged).toEqual([]);
  });

  it.each([
    ['Il casa è bella.', 'La casa è bella.'],
    ['La amica è gentile.', 'L’amica è gentile.'],
    ['I amici mangiano la pizza.', 'Gli amici mangiano la pizza.'],
    ['Io mangi una mela.', 'Io mangio una mela.'],
    ['I bambini mangia la pizza.', 'I bambini mangiano la pizza.'],
    ['Marco mangiano la pizza.', 'Marco mangia la pizza.'],
    ['Le mele sono fresco.', 'Le mele sono fresche.'],
    ['Ho una macchina rosso.', 'Ho una macchina rossa.'],
    ['Compro due pizza.', 'Compro due pizze.'],
    ['Vado al scuola.', 'Vado alla scuola.'],
    ['Voglio mangio la pizza.', 'Voglio mangiare la pizza.'],
    ['Ho andato a Roma.', 'Sono andato a Roma.'],
    ['Siamo andato a Roma.', 'Siamo andati a Roma.'],
    ['Maria è andato al mare.', 'Maria è andata al mare.'],
    ['Mi piacciono la pizza.', 'Mi piace la pizza.'],
    ['Bevo molto acqua.', 'Bevo molta acqua.'],
    ['Mangio la pizza con mio amico.', 'Mangio la pizza con il mio amico.'],
    ['Mio amico abita a Roma.', 'Il mio amico abita a Roma.'],
    ['Penso che tu hai ragione.', 'Penso che tu abbia ragione.'],
  ])('verbessert „%s“', (wrong, right) => {
    const result = check(wrong);
    expect(result.verdict).toBe('wrong');
    expect(result.corrected).toBe(right);
    expect(check(right).verdict).toBe('correct');
  });

  it.each([
    'Mia madre e mio padre lavorano a Roma.',
    'Torno a casa stanco e felice.',
    'Ho lavorato tutto il giorno e adesso sono stanco.',
    'Maria e Marco sono andati al mare.',
    'Prendo un caffè e una pasta alla crema.',
    'Mia sorella ha i capelli lunghi.',
    'Quando piove, i bambini giocano in casa.',
  ])('lässt „%s“ gelten', (text) => {
    expect(check(text).verdict).toBe('correct');
  });

  it('verzeiht Akzente und Doppelbuchstaben, nennt sie aber', () => {
    expect(check('Vorrei un caffe e un corneto.')).toMatchObject({
      verdict: 'correct',
      spelling: [{ suggestion: 'caffè' }, { suggestion: 'cornetto' }],
    });
    expect(check('La citta e bella.').verdict).toBe('correct');
  });

  it('fragt bei einem Tippfehler nach und nimmt die Entscheidung an', () => {
    const result = check('Mangio la pizxa stasera.');
    expect(result).toMatchObject({ verdict: 'typo', corrected: 'Mangio la pizza stasera.' });
    expect(checkOwnSentence('Mangio la pizxa stasera.', RULE, [], result.trusted)).toMatchObject({ verdict: 'unsure', unknown: ['pizxa'] });
  });

  it('wertet Unfertiges nicht', () => {
    expect(check('').verdict).toBe('incomplete');
    expect(check('Una bella giornata.').verdict).toBe('incomplete');
    expect(checkOwnSentence('Mangio una pizza con Marco.', 'g-stare-gerundio', [])).toMatchObject({ verdict: 'incomplete', missesRule: true });
    const treno = VOCAB_BANK.find((v) => /treno$/.test(v.it))!;
    expect(checkOwnSentence('Mangio una pizza buona.', RULE, [treno]).verdict).toBe('incomplete');
    expect(checkOwnSentence('Prendo il treno per Milano.', RULE, [treno]).verdict).toBe('correct');
  });
});

describe('Eigener Satz in der Session', () => {
  const card = cards.find((g) => g.level === 'A1' && g.drills.length >= 3)!;
  const own = (list: { kind: string }[]) => list.filter((ex) => ex.kind === 'own_sentence');

  it('kommt erst, wenn die Regel sitzt', () => {
    expect(isRuleMastered(card, {})).toBe(false);
    expect(isRuleMastered(card, mastered(card.id, 1))).toBe(false);
    const oneOpen = mastered(card.id);
    delete oneOpen[`grammar:${card.drills[0].id}`];
    expect(isRuleMastered(card, oneOpen)).toBe(false);
    expect(isRuleMastered(card, mastered(card.id))).toBe(true);
    expect(own(buildDailyMixSession({}, 10, { levelFocus: 'A1' }, TODAY))).toHaveLength(0);
    expect(own(buildDailyMixSession(mastered(card.id, 1), 10, { levelFocus: 'A1' }, TODAY))).toHaveLength(0);
  });

  it('bringt höchstens einen neuen je Runde, in Tagesmix und Lektion', () => {
    const srs = Object.assign({}, ...cards.filter((g) => g.level === 'A1').slice(0, 4).map((g) => mastered(g.id)));
    expect(own(buildDailyMixSession(srs, 10, { levelFocus: 'A1' }, TODAY))).toHaveLength(1);
    expect(own(buildGuidedLessonSession(card.moduleId, srs, 5, TODAY, 'A1'))).toHaveLength(1);
  });

  it('wiederholt fällige eigene Sätze mit den anderen Wiederholungen', () => {
    const key = getOwnSentenceKey(card);
    const srs = { ...mastered(card.id), [key]: entry(key, 1, '2026-12-20') };
    expect(getDueSrsCount(srs, 'A1', TODAY)).toBe(1);
    expect(buildDailyMixSession(srs, 10, { levelFocus: 'A1' }, TODAY)[0].srsKey).toBe(key);
    expect(getCatchUpLabel(key)).toBe(card.title);
  });

  it('gibt nur gelernte Wörter vor, sobald es welche gibt', () => {
    const learned = Object.fromEntries(VOCAB_BANK.filter((v) => v.level === 'A1').map((v) => [`vocab:${v.id}`, entry(`vocab:${v.id}`, 3)]));
    for (const g of cards.filter((c) => c.level === 'A1')) {
      const { helpers } = makeOwnSentenceExercise(g, learned).ownSentence!;
      expect(helpers.length, g.id).toBeGreaterThan(0);
      expect(helpers.length).toBeLessThanOrEqual(3);
      expect(helpers.every((h) => learned[`vocab:${h.id}`]), g.id).toBe(true);
    }
  });

  it('hat für jede Regel Wörter und ein Beispiel', () => {
    for (const g of cards) {
      const ex = makeOwnSentenceExercise(g, {});
      expect(ex.ownSentence!.helpers.length, g.id).toBeGreaterThan(0);
      expect(ex.exampleIt && ex.exampleDe, g.id).toBeTruthy();
    }
  });
});

describe('Frage für eine KI-App', () => {
  it('enthält Satz, Regel und Stufe', () => {
    for (const g of cards) {
      const question = buildAiQuestion(g.id, ' Mangio una mela. ');
      expect(question).toContain('Mein Satz: Mangio una mela.\n');
      expect(question).toContain(`Stufe ${g.level}`);
      expect(question).toContain(g.title);
    }
  });
});
