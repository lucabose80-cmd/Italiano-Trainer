import { useMemo, useState } from 'react';
import { CheckCircle2, ChevronRight, HelpCircle, Mic, RotateCcw, Square } from 'lucide-react';
import { SPEAKING_BANK, SPEAKING_KIND_LABELS } from '../data/speakingBank';
import { CefrLevel, LevelFocus, ReadingPassageProgress } from '../types/italian';
import { triggerHaptic } from '../utils/haptics';
import { useVoiceRecorder } from '../utils/useVoiceRecorder';
import { SpeakButton } from './SpeakButton';
import { SpeakingScene } from './SpeakingScene';

interface SpeakingTrainerViewProps {
  defaultLevelFocus: LevelFocus;
  readingProgress: Record<string, ReadingPassageProgress>;
  hapticsEnabled: boolean;
  onRecordAnswer: (srsKey: string, isCorrect: boolean) => void;
  onCompleteSpeaking: (key: string, score: number, total: number) => void;
}

const LEVEL_FILTERS = ['ALL', 'A1', 'A2', 'B1'] as const;
type SpeakingLevel = (typeof LEVEL_FILTERS)[number];

function formatTime(total: number): string {
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

export function SpeakingTrainerView({
  defaultLevelFocus,
  readingProgress,
  hapticsEnabled,
  onRecordAnswer,
  onCompleteSpeaking,
}: SpeakingTrainerViewProps) {
  // Für B2 gibt es keine eigenen Sprechaufgaben, dort passen die B1-Aufgaben am besten.
  const [level, setLevel] = useState<SpeakingLevel>(defaultLevelFocus === 'B2' ? 'B1' : defaultLevelFocus);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showPhrases, setShowPhrases] = useState(false);
  const [showSample, setShowSample] = useState(false);
  const [turnIdx, setTurnIdx] = useState(0);
  const [checks, setChecks] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [saved, setSaved] = useState(false);
  const recorder = useVoiceRecorder();

  const pool = useMemo(
    () => (level === 'ALL' ? SPEAKING_BANK : SPEAKING_BANK.filter((t) => t.level === (level as CefrLevel))),
    [level],
  );
  const currentIdx = Math.max(0, pool.findIndex((t) => t.id === selectedId));
  const task = pool[currentIdx];
  const progressKey = `speak:${task.id}`;
  const isDone = Boolean(readingProgress[progressKey]?.passed);
  const turn = task.turns?.[turnIdx];
  const isLastTurn = !task.turns || turnIdx === task.turns.length - 1;
  const checkedCount = checks.filter(Boolean).length;
  const canSave = checkedCount >= 2 && !saved;

  const restart = () => {
    recorder.reset();
    setShowPhrases(false);
    setShowSample(false);
    setTurnIdx(0);
    setChecks([false, false, false]);
    setSaved(false);
  };

  const selectTask = (id: string | null) => {
    restart();
    setSelectedId(id);
  };

  const nextTurn = () => {
    recorder.reset();
    setShowSample(false);
    setTurnIdx((i) => i + 1);
  };

  const save = () => {
    if (!canSave) return;
    triggerHaptic('success', hapticsEnabled);
    onRecordAnswer(progressKey, true);
    onCompleteSpeaking(progressKey, checkedCount, 3);
    setSaved(true);
  };

  return (
    <div className="stack">
      <div className="row-wrap">
        {LEVEL_FILTERS.map((lv) => (
          <button
            key={lv}
            type="button"
            className={`chip ${level === lv ? 'active' : ''}`}
            onClick={() => {
              setLevel(lv);
              selectTask(null);
            }}
          >
            {lv === 'ALL' ? 'Alle' : lv}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
        {pool.map((t, idx) => {
          const done = Boolean(readingProgress[`speak:${t.id}`]?.passed);
          return (
            <button
              key={t.id}
              type="button"
              className={`chip ${t.id === task.id ? 'active' : done ? 'sage' : ''}`}
              style={{ whiteSpace: 'nowrap' }}
              onClick={() => selectTask(t.id)}
            >
              Aufgabe {idx + 1} {done ? '✓' : ''}
            </button>
          );
        })}
      </div>

      <article className="card stack">
        <div>
          <div className="row-wrap" style={{ gap: 6, marginBottom: 4 }}>
            <span className="badge accent">{task.level}</span>
            <span className="badge crema">{SPEAKING_KIND_LABELS[task.kind]}</span>
            <span className="muted" style={{ fontSize: '0.78rem' }}>etwa {formatTime(task.seconds)} Minuten</span>
            {isDone && (
              <span className="badge sage">
                <CheckCircle2 size={12} /> Geschafft
              </span>
            )}
          </div>
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{task.titleDe}</h2>
          <p className="muted" style={{ margin: '4px 0 0', fontSize: '0.9rem' }}>{task.promptDe}</p>
        </div>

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
                      setChecks(next);
                    }}
                  />
                  <span>{c}</span>
                </label>
              ))}
              {checkedCount < 2 && (
                <div className="muted" style={{ fontSize: '0.82rem' }}>Zum Speichern brauchst du zwei abgehakte Punkte.</div>
              )}
            </div>
            <div className="row-wrap">
              <button type="button" className="btn-secondary" onClick={restart}>
                <RotateCcw size={15} /> Nochmal
              </button>
              <button type="button" className="btn-primary" disabled={!canSave} onClick={save}>
                {saved ? 'Gespeichert ✓' : 'Als geschafft speichern'}
              </button>
              {pool.length > 1 && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => selectTask(pool[(currentIdx + 1) % pool.length].id)}
                >
                  Nächste <ChevronRight size={15} />
                </button>
              )}
            </div>
          </>
        )}
      </article>
    </div>
  );
}
