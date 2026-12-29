import { useState, type ReactNode } from 'react';
import { HelpCircle } from 'lucide-react';
import type { WritingTask } from '../data/writingBank';
import { triggerHaptic } from '../utils/haptics';
import { normalizeItalian, stripAccents } from '../utils/italianEvaluator';
import { collapseDoubles } from '../utils/typoCheck';
import { checkItalianWriting, WritingHint } from '../utils/writingCheck';
import { SpeakButton } from './SpeakButton';

interface WritingTaskPanelProps {
  task: WritingTask;
  hapticsEnabled: boolean;
  saveLabel: string;
  savedLabel: string;
  onSave: (checkedCount: number) => void;
  /** Knöpfe vor und nach „Speichern“; sie erscheinen erst mit der Auswertung. */
  leadingActions?: ReactNode;
  children?: ReactNode;
}

/** Akzente, Apostroph-Varianten und vergessene Doppelbuchstaben sollen die Stichwortsuche nicht verfälschen. */
function normalizeForSearch(text: string): string {
  return collapseDoubles(stripAccents(normalizeItalian(text)));
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

/** Eine Schreibaufgabe mit Auswertung, Musterlösung und Selbstcheck. Für einen Neustart `key` wechseln. */
export function WritingTaskPanel({
  task,
  hapticsEnabled,
  saveLabel,
  savedLabel,
  onSave,
  leadingActions,
  children,
}: WritingTaskPanelProps) {
  const [text, setText] = useState('');
  const [showHints, setShowHints] = useState(false);
  const [evaluated, setEvaluated] = useState(false);
  const [hints, setHints] = useState<WritingHint[]>([]);
  const [saved, setSaved] = useState(false);
  const [checks, setChecks] = useState<[boolean, boolean, boolean]>([false, false, false]);

  const wordCount = countWords(text);
  const searchText = normalizeForSearch(text);
  const matchedKeywords = task.expectedKeywords.filter((k) =>
    searchText.includes(normalizeForSearch(k)),
  );
  const checkedCount = checks.filter(Boolean).length;
  const canSave = wordCount >= task.minWords && checkedCount >= 2 && !saved;

  const handleEvaluate = () => {
    setHints(checkItalianWriting(text));
    setEvaluated(true);
    triggerHaptic(wordCount >= task.minWords ? 'success' : 'tap', hapticsEnabled);
  };

  const handleSave = () => {
    if (!canSave) return;
    triggerHaptic('success', hapticsEnabled);
    setSaved(true);
    onSave(checkedCount);
  };

  return (
    <>
      <div className="ticket-box" style={{ gap: 6 }}>
        <div className="eyebrow">Das sollte vorkommen</div>
        {task.checklistDe.map((c, i) => (
          <div key={c} style={{ fontSize: '0.86rem' }}>
            {i + 1}. {c}
          </div>
        ))}
        <button
          type="button"
          className="btn-ghost"
          style={{ width: 'fit-content', paddingLeft: 0, marginTop: 4 }}
          onClick={() => setShowHints((v) => !v)}
        >
          <HelpCircle size={15} />
          <span>{showHints ? 'Hilfs-Bausteine ausblenden' : 'Hilfs-Bausteine zeigen'}</span>
        </button>
        {showHints && (
          <div className="row-wrap">
            {task.helpfulPhrases.map((p) => (
              <span key={p.it} className="badge crema" style={{ fontSize: '0.78rem', padding: '5px 10px' }}>
                <strong>{p.it}</strong> ({p.de})
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="stack" style={{ gap: 6 }}>
        <textarea
          className="text-input"
          rows={task.minWords >= 40 ? 11 : 5}
          placeholder="Schreib deinen Text hier auf Italienisch…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={{ resize: 'vertical', lineHeight: 1.5 }}
        />
        <div className="space-between" style={{ fontSize: '0.8rem' }}>
          <span className="muted">
            {wordCount} / {task.minWords} Wörter {wordCount >= task.minWords ? '✓' : ''}
          </span>
          <button type="button" className="btn-primary" disabled={wordCount === 0} onClick={handleEvaluate}>
            Text auswerten
          </button>
        </div>
      </div>

      {evaluated && (
        <div className="ticket-box" style={{ gap: 10, borderColor: 'var(--sage, #16a34a)' }}>
          <div style={{ fontSize: '0.9rem' }}>
            <strong>Auswertung:</strong>{' '}
            {wordCount >= task.minWords
              ? `Gute Länge (${wordCount} Wörter)!`
              : `Noch etwas kurz (${wordCount} von ${task.minWords} Wörtern).`}{' '}
            {task.maxWords && wordCount > task.maxWords * 1.15 && (
              <>In der Prüfung sind höchstens etwa {task.maxWords} Wörter gefragt. </>
            )}
            <span className="muted">
              {matchedKeywords.length} von {task.expectedKeywords.length} Schlüsselwörtern erkannt.
            </span>
          </div>

          <div className="stack" style={{ gap: 6 }}>
            <div className="eyebrow">Fehlerprüfung</div>
            {hints.length === 0 ? (
              <div className="muted" style={{ fontSize: '0.84rem' }}>
                Keine typischen Fehler gefunden. Die Prüfung kennt nur häufige Fehler, vergleiche deshalb auch mit der Musterlösung.
              </div>
            ) : (
              hints.map((h) => (
                <div key={`${h.found}-${h.hintDe}`} style={{ fontSize: '0.86rem' }}>
                  <strong style={{ color: 'var(--accent)' }}>{h.found}</strong>
                  {h.suggestion && (
                    <>
                      {' '}besser: <strong>{h.suggestion}</strong>
                    </>
                  )}
                  <div className="muted" style={{ fontSize: '0.8rem' }}>{h.hintDe}</div>
                </div>
              ))
            )}
          </div>

          <div className="stack" style={{ gap: 4 }}>
            <div className="eyebrow">Selbstcheck — hake ab, was drin ist:</div>
            {task.checklistDe.map((c, idx) => (
              <label key={c} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={checks[idx]}
                  onChange={(e) => {
                    const next: [boolean, boolean, boolean] = [...checks] as [boolean, boolean, boolean];
                    next[idx] = e.target.checked;
                    setChecks(next);
                  }}
                />
                <span>{c}</span>
              </label>
            ))}
          </div>

          <div style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--surface-2, rgba(128,128,128,0.08))', display: 'grid', gap: 6 }}>
            <div className="space-between">
              <strong style={{ fontSize: '0.82rem' }}>Musterlösung</strong>
              <SpeakButton text={task.sampleIt} compact label="Vorlesen" />
            </div>
            <div style={{ fontSize: '0.94rem', lineHeight: 1.5 }}>{task.sampleIt}</div>
            <div className="muted" style={{ fontSize: '0.8rem' }}>{task.sampleDe}</div>
          </div>

          {!canSave && !saved && (
            <div className="muted" style={{ fontSize: '0.82rem' }}>
              Zum Speichern brauchst du mindestens {task.minWords} Wörter und zwei abgehakte Punkte.
            </div>
          )}

          <div className="row-wrap">
            {leadingActions}
            <button type="button" className="btn-primary" disabled={!canSave} onClick={handleSave}>
              {saved ? savedLabel : saveLabel}
            </button>
            {children}
          </div>
        </div>
      )}
    </>
  );
}
