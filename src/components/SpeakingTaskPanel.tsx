import { useState, type ReactNode } from 'react';
import { ChevronRight, HelpCircle, Mic, Square } from 'lucide-react';
import type { SpeakingTask } from '../data/speakingBank';
import { useVoiceRecorder } from '../utils/useVoiceRecorder';
import { SpeakButton } from './SpeakButton';
import { SpeakingScene } from './SpeakingScene';
import { SpeechCheck } from './SpeechCheck';

export type SpeakingChecks = [boolean, boolean, boolean];

interface SpeakingTaskPanelProps {
  task: SpeakingTask;
  checks: SpeakingChecks;
  onChangeChecks: (checks: SpeakingChecks) => void;
  /** Erscheint unter dem Selbstcheck, also erst nach der letzten Runde. */
  children?: ReactNode;
}

export function formatTime(total: number): string {
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** Eine Sprechaufgabe mit Aufnahme, Runden, Musterantwort und Selbstcheck. Für einen Neustart `key` wechseln. */
export function SpeakingTaskPanel({ task, checks, onChangeChecks, children }: SpeakingTaskPanelProps) {
  const [showPhrases, setShowPhrases] = useState(false);
  const [showSample, setShowSample] = useState(false);
  const [turnIdx, setTurnIdx] = useState(0);
  const recorder = useVoiceRecorder();
  const turn = task.turns?.[turnIdx];
  const isLastTurn = !task.turns || turnIdx === task.turns.length - 1;

  const nextTurn = () => {
    recorder.reset();
    setShowSample(false);
    setTurnIdx((i) => i + 1);
  };

  return (
    <>
      {task.scene && <SpeakingScene scene={task.scene} />}

      <div className="ticket-box" style={{ gap: 6 }}>
        <div className="eyebrow">{task.kind === 'roleplay' ? 'So geht es' : 'Darüber kannst du sprechen'}</div>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.88rem', lineHeight: 1.55 }}>
          {task.guideDe.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
        <button
          type="button"
          className="btn-ghost"
          style={{ width: 'fit-content', paddingLeft: 0 }}
          onClick={() => setShowPhrases((v) => !v)}
        >
          <HelpCircle size={15} />
          <span>{showPhrases ? 'Hilfs-Bausteine ausblenden' : 'Hilfs-Bausteine zeigen'}</span>
        </button>
        {showPhrases && (
          <div className="stack" style={{ gap: 4, fontSize: '0.86rem' }}>
            {task.helpfulPhrases.map((p) => (
              <div key={p.it}>
                <strong>{p.it}</strong> <span className="muted">{p.de}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {turn && task.turns && (
        <div className="ticket-box">
          <div className="eyebrow">Runde {turnIdx + 1} von {task.turns.length}</div>
          <div className="space-between" style={{ gap: 10 }}>
            <div>
              <strong>{turn.partnerIt}</strong>
              <div className="muted" style={{ fontSize: '0.82rem' }}>{turn.partnerDe}</div>
            </div>
            <SpeakButton key={turn.partnerIt} text={turn.partnerIt} compact />
          </div>
          <div style={{ fontSize: '0.9rem' }}>
            <strong>Deine Antwort:</strong> {turn.yourTaskDe}
          </div>
        </div>
      )}

      <div className="stack" style={{ gap: 8 }}>
        <div className="row-wrap" style={{ alignItems: 'center' }}>
          {recorder.status === 'recording' ? (
            <button type="button" className="btn-primary" onClick={recorder.stop}>
              <Square size={15} /> Stoppen
            </button>
          ) : (
            <button
              type="button"
              className="btn-primary"
              disabled={recorder.status === 'starting'}
              onClick={() => void recorder.start()}
            >
              <Mic size={16} /> {recorder.audioUrl ? 'Neu aufnehmen' : 'Aufnehmen'}
            </button>
          )}
          {(recorder.status === 'recording' || recorder.status === 'ready') && (
            <span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
              {formatTime(recorder.seconds)}
            </span>
          )}
        </div>
        {recorder.audioUrl && <audio controls src={recorder.audioUrl} style={{ width: '100%' }} />}
        {recorder.error && (
          <div className="muted" role="status" style={{ fontSize: '0.84rem' }}>{recorder.error}</div>
        )}
        <div className="muted" style={{ fontSize: '0.78rem' }}>
          Die Aufnahme bleibt nur auf diesem Gerät und wird beim Wechseln gelöscht.
        </div>
      </div>

      <SpeechCheck key={turnIdx} phrases={task.helpfulPhrases} />

      <button type="button" className="btn-secondary" style={{ alignSelf: 'flex-start' }} onClick={() => setShowSample((v) => !v)}>
        {showSample ? 'Musterantwort ausblenden' : 'Musterantwort zeigen'}
      </button>
      {showSample && (
        <div className="ticket-box" style={{ gap: 6 }}>
          <div className="space-between">
            <strong style={{ fontSize: '0.82rem' }}>Musterantwort</strong>
            <SpeakButton key={turn?.sampleIt ?? task.id} text={turn?.sampleIt ?? task.sampleIt ?? ''} compact />
          </div>
          <div style={{ lineHeight: 1.6 }}>{turn?.sampleIt ?? task.sampleIt}</div>
          {!turn && <div className="muted" style={{ fontSize: '0.82rem' }}>{task.sampleDe}</div>}
        </div>
      )}

      {!isLastTurn ? (
        <button type="button" className="btn-primary" style={{ alignSelf: 'flex-start' }} onClick={nextTurn}>
          Nächste Runde <ChevronRight size={16} />
        </button>
      ) : (
        <>
          <div className="stack" style={{ gap: 6 }}>
            <div className="eyebrow">Selbstcheck: Was hat geklappt?</div>
            {task.checklistDe.map((c, idx) => (
              <label key={c} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={checks[idx]}
                  onChange={(e) => {
                    const next: [boolean, boolean, boolean] = [...checks];
                    next[idx] = e.target.checked;
                    onChangeChecks(next);
                  }}
                />
                <span>{c}</span>
              </label>
            ))}
          </div>
          {children}
        </>
      )}
    </>
  );
}
