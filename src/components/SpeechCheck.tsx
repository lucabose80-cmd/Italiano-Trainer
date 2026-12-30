import { Mic, RotateCcw, Square } from 'lucide-react';
import { compareSpoken, usesPhrase, useSpeechRecognition } from '../utils/speechRecognition';

interface SpeechCheckProps {
  /** Satz, der nachgesprochen wird: Es zählt, welche Wörter ankommen. */
  targetIt?: string;
  /** Freies Sprechen: zeigt, welche Bausteine vorkamen. */
  phrases?: { it: string; de: string }[];
}

/** Zeigt, was die Spracherkennung des Geräts verstanden hat. Ohne Erkennung bleibt der Bereich leer. */
export function SpeechCheck({ targetIt, phrases = [] }: SpeechCheckProps) {
  const { supported, listening, text, error, start, stop, reset } = useSpeechRecognition();
  if (!supported) return null;

  const words = targetIt && text ? compareSpoken(targetIt, text) : [];
  const heardCount = words.filter((w) => w.heard).length;
  const used = text ? phrases.filter((p) => usesPhrase(text, p.it)) : [];
  const isLong = !targetIt;

  return (
    <div className="ticket-box" style={{ gap: 8 }}>
      <div className="eyebrow">Was versteht das Gerät?</div>
      <div className="row-wrap">
        {listening ? (
          <button type="button" className="btn-secondary" onClick={stop}>
            <Square size={15} /> Fertig gesprochen
          </button>
        ) : (
          <button type="button" className="btn-secondary" onClick={() => void start({ long: isLong, keep: isLong ? text : '' })}>
            <Mic size={16} /> {!text ? 'Sprechen und mitschreiben' : isLong ? 'Weitersprechen' : 'Noch einmal sprechen'}
          </button>
        )}
        {isLong && text && !listening && (
          <button type="button" className="btn-ghost" onClick={reset}>
            <RotateCcw size={15} /> Von vorn
          </button>
        )}
      </div>

      <div role="status" className="stack" style={{ gap: 6 }}>
        {listening && !text && <span className="muted">Ich höre zu …</span>}
        {words.length > 0 && !listening && (
          <>
            <div style={{ fontSize: '1.05rem', lineHeight: 1.7 }}>
              {words.map((w, i) => (
                <span
                  key={i}
                  style={{
                    marginRight: 6,
                    fontWeight: 600,
                    color: w.heard ? 'var(--sage)' : 'var(--accent)',
                    textDecoration: w.heard ? undefined : 'underline dotted',
                  }}
                >
                  {w.word}
                </span>
              ))}
            </div>
            <span style={{ fontSize: '0.88rem' }}>
              {heardCount === words.length
                ? 'Jedes Wort ist angekommen. Benissimo!'
                : `${heardCount} von ${words.length} Wörtern sind angekommen. Die unterstrichenen noch einmal deutlich sprechen.`}
            </span>
          </>
        )}
        {text && (
          <div style={{ fontSize: '0.92rem' }}>
            <span className="muted">Verstanden: </span>
            {text}
          </div>
        )}
        {used.length > 0 && !listening && (
          <div style={{ fontSize: '0.88rem' }}>
            <span className="muted">Benutzte Bausteine: </span>
            {used.map((p) => `✓ ${p.it}`).join('  ')}
          </div>
        )}
        {error && <span className="muted">{error}</span>}
      </div>

      <div className="muted" style={{ fontSize: '0.78rem' }}>
        Dafür kann deine Stimme über das Internet an den Sprachdienst deines Browsers oder Handys gehen, meist Google. Die
        Erkennung irrt sich manchmal, vor allem bei Namen und Zahlen.
      </div>
    </div>
  );
}
