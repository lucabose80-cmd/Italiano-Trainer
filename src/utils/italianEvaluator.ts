export interface EvaluationResult {
  correct: boolean;
  accentWarning?: string;
  normalizedInput: string;
}

export function normalizeItalian(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’`´]/g, "'")
    .replace(/[.,!?;:"„“”()«»…]/g, '')
    .replace(/\s*\/\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stripAccents(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function evaluateItalianAnswer(
  input: string,
  acceptedAnswers: string[],
): EvaluationResult {
  const normalizedInput = normalizeItalian(input);
  if (!normalizedInput) {
    return { correct: false, normalizedInput };
  }

  for (const ans of acceptedAnswers) {
    if (normalizeItalian(ans) === normalizedInput) {
      return { correct: true, normalizedInput };
    }
  }

  const inputNoAccents = stripAccents(normalizedInput);
  for (const ans of acceptedAnswers) {
    const normAns = normalizeItalian(ans);
    if (stripAccents(normAns) === inputNoAccents) {
      return {
        correct: true,
        accentWarning: `Fast perfekt! Achte auf den Akzent: „${ans}“`,
        normalizedInput,
      };
    }
  }

  return { correct: false, normalizedInput };
}
