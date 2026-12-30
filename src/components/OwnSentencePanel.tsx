import { useState } from 'react';
import { SessionExercise } from '../types/italian';
import { buildAiQuestion } from '../utils/ownSentence/aiQuestion';
import { checkOwnSentence, SentenceCheck, SentenceIssue } from '../utils/ownSentence/check';
import { AiCheckButton } from './AiCheckButton';
import { SpeakButton } from './SpeakButton';

interface OwnSentencePanelProps {
  exercise: SessionExercise;
  accents: string[];
  nextLabel: string;
  /** Wertung steht fest. */
  onSettle: (correct: boolean) => void;
  /** Vorläufig falsch: Bis „Weiter“ kann die Person noch widersprechen. */
  onPending: () => void;
  onNext: () => void;
}

function IssueList({ issues }: { issues: SentenceIssue[] }) {
  return (
    <ul className="own-issues">
      {issues.map((issue, i) => (
        <li key={i}>
          <strong>{issue.found}{issue.suggestion ? ` → ${issue.suggestion}` : ''}</strong> <span>{issue.hintDe}</span>
        </li>
      ))}
    </ul>
  );
}

/** Eigener Satz zu einer beherrschten Regel. Für einen Neustart `key` wechseln. */
export function OwnSentencePanel({ exercise, accents, nextLabel, onSettle, onPending, onNext }: OwnSentencePanelProps) {
  const { cardId, helpers } = exercise.ownSentence!;
  const [text, setText] = useState('');
  const [check, setCheck] = useState<SentenceCheck | null>(null);
  /** `null`: noch offen. */
  const [outcome, setOutcome] = useState<{ correct: boolean; title: string; canOverride?: boolean } | null>(null);

  const finish = (correct: boolean, title: string, canOverride = false) => {
    setOutcome({ correct, title, canOverride });
    if (canOverride) onPending();
    else onSettle(correct);
  };

  const submit = (sentence: string, trusted: string[] = []) => {
    if (outcome || !sentence.trim()) return;
    const result = checkOwnSentence(sentence, cardId, helpers, trusted);
    setText(sentence);
    setCheck(result);
    if (result.verdict === 'correct') finish(true, 'Gut gebaut! Ich habe keinen Fehler gefunden.');
    if (result.verdict === 'wrong') {
      finish(false, result.issues.length > 1 ? 'Hier stimmt etwas noch nicht.' : 'Fast! Eine Stelle stimmt noch nicht.', true);
    }
  };

  const change = (next: string) => {
    setText(next);
    setCheck(null);
  };

  // Erst nach der eigenen Prüfung der App, als zweite Meinung. Ein Tippfehler wird vorher geklärt.
  const question = check && check.verdict !== 'typo' && text.trim() ? buildAiQuestion(cardId, text) : null;
  const aiButton = question && <AiCheckButton key={question} question={question} />;

  return (
    <div className="stack">
      {helpers.length > 0 && (
        <>
          <p className="muted" style={{ margin: 0, fontSize: '0.9rem' }}>
            {helpers.length > 1
              ? 'Benutze mindestens eins dieser Wörter, gern auch gebeugt. Der Rest ist deine Idee.'
              : 'Benutze dieses Wort, gern auch gebeugt. Der Rest ist deine Idee.'}
          </p>
          <div className="row-wrap">
            {helpers.map((h) => (
              <span key={h.id} className="badge crema" style={{ fontSize: '0.84rem', padding: '5px 10px' }}>
                <strong>{h.it}</strong> {h.de}
              </span>
            ))}
          </div>
        </>
      )}

      <textarea
        className="text-input"
        rows={2}
        aria-label="Eigenen Satz schreiben"
        placeholder="Dein eigener Satz auf Italienisch…"
        value={text}
        disabled={Boolean(outcome)}
        onChange={(e) => change(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
          e.preventDefault();
          submit(text);
        }}
        style={{ resize: 'vertical', lineHeight: 1.5 }}
      />
      {!outcome && (
        <div className="accent-bar">
          {accents.map((ch) => (
            <button key={ch} type="button" className="accent-key" onClick={() => change(`${text}${ch}`)}>
              {ch}
            </button>
          ))}
        </div>
      )}

      {!outcome && check?.verdict === 'incomplete' && (
        <div className="feedback-box" role="status">
          <span>{check.messageDe}</span>
          {check.missesRule && exercise.formation && <span><strong>Muster:</strong> {exercise.formation}</span>}
          <span className="muted">Ändere deinen Satz und prüfe ihn noch einmal. Das zählt nicht als Fehler.</span>
        </div>
      )}
      {!outcome && check?.verdict === 'typo' && (
        <div className="feedback-box" role="status">
          <strong>{check.messageDe}</strong>
          <div className="row-wrap" style={{ marginTop: 8 }}>
            <button type="button" className="btn-primary" onClick={() => submit(check.corrected ?? text)}>Ja, nur vertippt</button>
            <button type="button" className="btn-secondary" onClick={() => submit(text, check.trusted)}>
              Nein, das Wort stimmt so
            </button>
          </div>
        </div>
      )}
      {!outcome && check?.verdict === 'unsure' && (
        <div className="feedback-box" role="status">
          <strong>Das kann ich nicht sicher prüfen.</strong>
          <span>Sonst finde ich keinen Fehler, aber das kenne ich nicht: „{check.unknown.join('“, „')}“</span>
          <span>Zum Vergleich: {exercise.exampleIt} <span className="muted">({exercise.exampleDe})</span></span>
          <span className="muted">Du kannst den Satz ändern oder selbst entscheiden.</span>
          <div className="row-wrap" style={{ marginTop: 8 }}>
            <button type="button" className="btn-secondary" onClick={() => finish(true, 'Als richtig gewertet.')}>Mein Satz stimmt</button>
            <button type="button" className="btn-secondary" onClick={() => finish(false, 'Kein Problem, das kommt wieder dran.')}>War falsch</button>
          </div>
        </div>
      )}

      {!outcome && aiButton}

      {!outcome && (
        <div className="row-wrap">
          <button type="button" className="btn-primary" disabled={!text.trim()} onClick={() => submit(text)}>
            Prüfen
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              setCheck(null);
              finish(false, 'Hier ist ein Beispiel. Die Aufgabe kommt noch einmal.');
            }}
          >
            Mir fällt nichts ein, Beispiel zeigen
          </button>
        </div>
      )}

      {outcome && (
        <div className={`feedback-box ${outcome.correct ? 'correct' : 'wrong'}`}>
          <strong>{outcome.title}</strong>
          {check && check.issues.length > 0 && <IssueList issues={check.issues} />}
          {check?.verdict === 'wrong' && check.corrected && (
            <span>Korrigiert: <strong>{check.corrected}</strong></span>
          )}
          {check && check.spelling.length > 0 && (
            <div>
              <span className="muted">Zählt nicht als Fehler, schreibt sich aber so:</span>
              <IssueList issues={check.spelling} />
            </div>
          )}
          <span>Beispiel: {exercise.exampleIt} <span className="muted">({exercise.exampleDe})</span></span>
          {check?.verdict === 'correct' && (
            <span className="muted" style={{ fontSize: '0.82rem' }}>
              Geprüft sind Regel, Formen und Endungen, nicht ob der Satz inhaltlich passt.
            </span>
          )}
          {aiButton}
          <div className="row-wrap" style={{ marginTop: 8 }}>
            <SpeakButton
              text={(check?.verdict === 'correct' ? text : check?.corrected) ?? exercise.exampleIt ?? ''}
              speed="normal"
              label="Anhören"
            />
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                if (outcome.canOverride) onSettle(false);
                onNext();
              }}
            >
              {nextLabel}
            </button>
            {outcome.canOverride && (
              <button type="button" className="btn-ghost" onClick={() => finish(true, 'Als richtig gewertet.')}>
                Trotzdem richtig
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
