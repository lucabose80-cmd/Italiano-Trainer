import { VocabItem } from '../types/italian';
import { VOCAB_A1 } from './vocabA1';
import { VOCAB_A1_EXTRA } from './vocabA1Extra';
import { VOCAB_A1_ALLTAG } from './vocabA1Alltag';
import { VOCAB_A2 } from './vocabA2';
import { VOCAB_A2_EXTRA } from './vocabA2Extra';
import { VOCAB_A2_ALLTAG } from './vocabA2Alltag';
import { VOCAB_B1 } from './vocabB1';
import { VOCAB_B1_ALLTAG } from './vocabB1Alltag';
import { VOCAB_B2 } from './vocabB2';

export const VOCAB_BANK: VocabItem[] = [
  ...VOCAB_A1,
  ...VOCAB_A1_EXTRA,
  ...VOCAB_A1_ALLTAG,
  ...VOCAB_A2,
  ...VOCAB_A2_EXTRA,
  ...VOCAB_A2_ALLTAG,
  ...VOCAB_B1,
  ...VOCAB_B1_ALLTAG,
  ...VOCAB_B2,
];

export {
  VOCAB_A1,
  VOCAB_A1_EXTRA,
  VOCAB_A1_ALLTAG,
  VOCAB_A2,
  VOCAB_A2_EXTRA,
  VOCAB_A2_ALLTAG,
  VOCAB_B1,
  VOCAB_B1_ALLTAG,
  VOCAB_B2,
};
