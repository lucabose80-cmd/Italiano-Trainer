import { TypoQuestion } from '../utils/typoCheck';

interface TypoPromptProps {
  question: TypoQuestion;
  /** Bei einem Tippfehler kommt der Hinweis auf die richtige Schreibweise mit. */
  onDecide: (justATypo: boolean, hint?: string) => void;
}

/** Rückfrage bei knapp falschen Eingaben: vertippt oder nicht gewusst? */
export function TypoPrompt({ question, onDecide }: TypoPromptProps) {
  return (
    <div className="feedback-box" role="status">
      <strong>Fast! Meintest du „{question.meant}“?</strong>
      {question.otherWord && (
        <span className="muted">„{question.otherWord}“ gibt es auch, das ist aber etwas anderes.</span>
      )}
      <div className="row-wrap" style={{ marginTop: 8 }}>
        <button type="button" className="btn-primary" onClick={() => onDecide(true, `Richtig geschrieben: „${question.meant}“`)}>
          Ja, nur vertippt
        </button>
        <button type="button" className="btn-secondary" onClick={() => onDecide(false)}>
          Nein, wusste ich nicht
        </button>
      </div>
    </div>
  );
}
