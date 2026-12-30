import { GRAMMAR_BANK } from '../../data/grammarBank';

/** Fertige Frage zum Einfügen in eine KI-App: Sie prüft auch, was die App nicht kann, nämlich Sinn und Natürlichkeit. */
export function buildAiQuestion(cardId: string, sentence: string): string {
  const card = GRAMMAR_BANK.find((g) => g.id === cardId)!;
  return [
    `Ich lerne Italienisch (Stufe ${card.level}) und habe zum Üben einen eigenen Satz geschrieben.`,
    '',
    `Regel: ${card.title}`,
    `Bildung: ${card.formation}`,
    `Mein Satz: ${sentence.trim()}`,
    '',
    'Bitte prüfe ihn auf Deutsch:',
    '1. Ist die Grammatik richtig, und passt die Regel hier?',
    '2. Ergibt der Satz Sinn, und klingt er natürlich?',
    '3. Was bedeutet er auf Deutsch?',
    '',
    'Wenn etwas nicht stimmt, zeig mir den verbesserten Satz und erkläre kurz, warum. Bleib bei Wörtern und Formen meiner Stufe.',
  ].join('\n');
}
