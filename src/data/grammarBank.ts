import { GrammarCard } from '../types/italian';
import { GRAMMAR_A1 } from './grammarA1';
import { GRAMMAR_A1_EXTRA } from './grammarA1Extra';
import { GRAMMAR_A2 } from './grammarA2';
import { GRAMMAR_A2_EXTRA } from './grammarA2Extra';
import { GRAMMAR_B1 } from './grammarB1';
import { GRAMMAR_B1_EXTRA } from './grammarB1Extra';
import { GRAMMAR_B2 } from './grammarB2';
import { EXTRA_DRILLS } from './grammarDrillsExtra';

export const GRAMMAR_BANK: GrammarCard[] = [
  ...GRAMMAR_A1,
  ...GRAMMAR_A1_EXTRA,
  ...GRAMMAR_A2,
  ...GRAMMAR_A2_EXTRA,
  ...GRAMMAR_B1,
  ...GRAMMAR_B1_EXTRA,
  ...GRAMMAR_B2,
].map((card) => {
  const extra = EXTRA_DRILLS[card.id];
  return extra ? { ...card, drills: [...card.drills, ...extra] } : card;
});

export { GRAMMAR_A1, GRAMMAR_A2, GRAMMAR_B1, GRAMMAR_B2 };
