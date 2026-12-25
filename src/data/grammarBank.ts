import { GrammarCard } from '../types/italian';
import { GRAMMAR_A1 } from './grammarA1';
import { GRAMMAR_A2 } from './grammarA2';
import { GRAMMAR_B1 } from './grammarB1';
import { GRAMMAR_B2 } from './grammarB2';

export const GRAMMAR_BANK: GrammarCard[] = [
  ...GRAMMAR_A1,
  ...GRAMMAR_A2,
  ...GRAMMAR_B1,
  ...GRAMMAR_B2,
];

export { GRAMMAR_A1, GRAMMAR_A2, GRAMMAR_B1, GRAMMAR_B2 };
