import { GrammarCard } from '../types/italian';
import { GRAMMAR_A1 } from './grammarA1';
import { GRAMMAR_A1_EXTRA } from './grammarA1Extra';
import { GRAMMAR_A2 } from './grammarA2';
import { GRAMMAR_A2_EXTRA } from './grammarA2Extra';
import { GRAMMAR_B1 } from './grammarB1';
import { GRAMMAR_B1_EXTRA } from './grammarB1Extra';
import { GRAMMAR_B2 } from './grammarB2';
import { GRAMMAR_DETAILS } from './grammarDetails';
import { EXTRA_DRILLS } from './grammarDrillsExtra';

export const GRAMMAR_BANK: GrammarCard[] = [
  ...GRAMMAR_A1,
  ...GRAMMAR_A1_EXTRA,
  ...GRAMMAR_A2,
  ...GRAMMAR_A2_EXTRA,
  ...GRAMMAR_B1,
  ...GRAMMAR_B1_EXTRA,
  ...GRAMMAR_B2,
].map((card) => ({
  ...card,
  ...GRAMMAR_DETAILS[card.id],
  drills: [...card.drills, ...(EXTRA_DRILLS[card.id] ?? [])],
}));

export { GRAMMAR_A1, GRAMMAR_A2, GRAMMAR_B1, GRAMMAR_B2 };
