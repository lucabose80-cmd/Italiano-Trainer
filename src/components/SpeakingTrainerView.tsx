import { useMemo, useState } from 'react';
import { CheckCircle2, ChevronRight, RotateCcw, Sparkles } from 'lucide-react';
import { SPEAKING_BANK, SPEAKING_KIND_LABELS, type SpeakingTask } from '../data/speakingBank';
import { CefrLevel, LevelFocus, ReadingPassageProgress } from '../types/italian';
import { createSpeakingTask } from '../utils/examEngine';
import { nextFromHistory } from '../utils/examStorage';
import { triggerHaptic } from '../utils/haptics';
import { formatTime, SpeakingTaskPanel, type SpeakingChecks } from './SpeakingTaskPanel';

interface SpeakingTrainerViewProps {
  defaultLevelFocus: LevelFocus;
  readingProgress: Record<string, ReadingPassageProgress>;
  hapticsEnabled: boolean;
  onRecordAnswer: (srsKey: string, isCorrect: boolean) => void;
  onCompleteSpeaking: (key: string, score: number, total: number) => void;
}

const LEVEL_FILTERS = ['ALL', 'A1', 'A2', 'B1'] as const;
type SpeakingLevel = (typeof LEVEL_FILTERS)[number];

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
  const [generatedTask, setGeneratedTask] = useState<SpeakingTask | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [checks, setChecks] = useState<SpeakingChecks>([false, false, false]);
  const [saved, setSaved] = useState(false);

  const pool = useMemo(
    () => (level === 'ALL' ? SPEAKING_BANK : SPEAKING_BANK.filter((t) => t.level === (level as CefrLevel))),
    [level],
  );
  const currentIdx = Math.max(0, pool.findIndex((t) => t.id === selectedId));
  const task = generatedTask ?? pool[currentIdx];
  const progressKey = `speak:${task.id}`;
  const isDone = Boolean(readingProgress[progressKey]?.passed);
  const checkedCount = checks.filter(Boolean).length;
  const canSave = checkedCount >= 2 && !saved;

  const restart = () => {
    setAttempt((n) => n + 1);
    setChecks([false, false, false]);
    setSaved(false);
  };

  const selectTask = (id: string | null) => {
    restart();
    setGeneratedTask(null);
    setSelectedId(id);
  };

  const generateFresh = () => {
    const target = level === 'ALL' ? 'A2' : level;
    restart();
    setGeneratedTask(nextFromHistory((history) => createSpeakingTask(target, history)));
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
              className={`chip ${!generatedTask && t.id === task.id ? 'active' : done ? 'sage' : ''}`}
              style={{ whiteSpace: 'nowrap' }}
              onClick={() => selectTask(t.id)}
            >
              Aufgabe {idx + 1} {done ? '✓' : ''}
            </button>
          );
        })}
      </div>

      <button type="button" className="btn-secondary" style={{ alignSelf: 'flex-start' }} onClick={generateFresh}>
        <Sparkles size={15} /> Neue Sprechaufgabe
      </button>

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

        <SpeakingTaskPanel key={`${task.id}-${attempt}`} task={task} checks={checks} onChangeChecks={setChecks}>
            {checkedCount < 2 && (
              <div className="muted" style={{ fontSize: '0.82rem' }}>Zum Speichern brauchst du zwei abgehakte Punkte.</div>
            )}
            <div className="row-wrap">
              <button type="button" className="btn-secondary" onClick={restart}>
                <RotateCcw size={15} /> Nochmal
              </button>
              <button type="button" className="btn-primary" disabled={!canSave} onClick={save}>
                {generatedTask
                  ? saved ? 'Zählt für dein Tagesziel ✓' : 'Als geschafft werten'
                  : saved ? 'Gespeichert ✓' : 'Als geschafft speichern'}
              </button>
              {pool.length > 1 && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => (generatedTask ? generateFresh() : selectTask(pool[(currentIdx + 1) % pool.length].id))}
                >
                  Nächste <ChevronRight size={15} />
                </button>
              )}
            </div>
          </SpeakingTaskPanel>
      </article>
    </div>
  );
}
