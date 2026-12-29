import { useMemo, useState } from 'react';
import { CheckCircle2, ChevronRight, RotateCcw, Sparkles } from 'lucide-react';
import { WRITING_BANK, WritingTask } from '../data/writingBank';
import { CefrLevel, LevelFocus, ReadingPassageProgress, SrsEntry } from '../types/italian';
import {
  assessItalianTextFit,
  getRecommendedItalianLevel,
  TextFitTier,
} from '../utils/comprehensibleInput';
import { createWritingTask } from '../utils/examEngine';
import { nextFromHistory } from '../utils/examStorage';
import { generateDifferent, generateItalianWriting } from '../utils/practiceGenerators';
import { WritingTaskPanel } from './WritingTaskPanel';

interface WritingTrainerViewProps {
  defaultLevelFocus: LevelFocus;
  srs: Record<string, SrsEntry>;
  readingProgress: Record<string, ReadingPassageProgress>;
  hapticsEnabled: boolean;
  onRecordAnswer: (srsKey: string, isCorrect: boolean) => void;
  onCompleteWriting: (key: string, score: number, total: number) => void;
}

const FIT_ORDER: Record<TextFitTier, number> = { fit: 0, stretch: 1, hard: 2 };

const FIT_BADGE_CLASS: Record<TextFitTier, string> = {
  fit: 'badge sage',
  stretch: 'badge crema',
  hard: 'badge accent',
};

export function WritingTrainerView({
  defaultLevelFocus,
  srs,
  readingProgress,
  hapticsEnabled,
  onRecordAnswer,
  onCompleteWriting,
}: WritingTrainerViewProps) {
  const [level, setLevel] = useState<'ALL' | CefrLevel>(
    defaultLevelFocus,
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [generatedTask, setGeneratedTask] = useState<WritingTask | null>(null);
  const [genSeed, setGenSeed] = useState(1);
  const [attempt, setAttempt] = useState(0);

  const recommendedLevel = useMemo(
    () => getRecommendedItalianLevel(srs, defaultLevelFocus),
    [srs, defaultLevelFocus],
  );

  const pool = useMemo(() => {
    const base = level === 'ALL' ? WRITING_BANK : WRITING_BANK.filter((w) => w.level === level);
    return base
      .map((w, idx) => ({
        w,
        idx,
        rank: FIT_ORDER[assessItalianTextFit(w.level, srs, defaultLevelFocus).tier],
      }))
      .sort((a, b) => a.rank - b.rank || a.idx - b.idx)
      .map((entry) => entry.w);
  }, [level, srs, defaultLevelFocus]);

  const currentIdx = Math.max(0, pool.findIndex((w) => w.id === selectedId));
  const task = generatedTask ?? pool[currentIdx] ?? pool[0];
  const fit = useMemo(
    () => assessItalianTextFit(task.level, srs, defaultLevelFocus),
    [task.level, srs, defaultLevelFocus],
  );
  const progressKey = `write:${task.id}`;
  const isDone = Boolean(readingProgress[progressKey]?.passed);

  const selectTask = (id: string) => {
    setGeneratedTask(null);
    setSelectedId(id);
  };

  const generateFresh = () => {
    const target: CefrLevel = level === 'ALL' ? recommendedLevel : level;
    // Jede vierte Aufgabe ist kurz, die übrigen haben Prüfungslänge.
    const fresh =
      target === 'B2' || genSeed % 4 === 0
        ? null
        : nextFromHistory((history) => createWritingTask(target, history));
    setGeneratedTask(
      (prev) =>
        fresh ??
        generateDifferent((seed) => generateItalianWriting(target, seed), Date.now() + genSeed, (x) => x.promptDe, prev),
    );
    setGenSeed((s) => s + 1);
  };

  const handleNext = () => {
    if (generatedTask) {
      generateFresh();
      return;
    }
    const next = pool[(currentIdx + 1) % pool.length];
    if (next) selectTask(next.id);
  };

  return (
    <div className="stack">
      <div className="row-wrap" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="row-wrap">
          {(['ALL', 'A1', 'A2', 'B1', 'B2'] as const).map((lv) => (
            <button
              key={lv}
              type="button"
              className={`chip ${level === lv ? 'active' : ''}`}
              onClick={() => {
                setLevel(lv);
                setGeneratedTask(null);
                setSelectedId(null);
              }}
            >
              {lv === 'ALL' ? 'Alle' : lv}
            </button>
          ))}
        </div>
        <button type="button" className="btn-secondary" style={{ padding: '6px 11px', fontSize: '0.78rem' }} onClick={generateFresh}>
          <Sparkles size={13} /> Neu generieren
        </button>
      </div>

      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
        {pool.map((w, idx) => {
          const done = Boolean(readingProgress[`write:${w.id}`]?.passed);
          const active = w.id === task.id;
          return (
            <button
              key={w.id}
              type="button"
              className={`chip ${active ? 'active' : done ? 'sage' : ''}`}
              style={{ whiteSpace: 'nowrap' }}
              onClick={() => selectTask(w.id)}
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
            <span
              className={FIT_BADGE_CLASS[fit.tier]}
            >
              {fit.labelDe}
            </span>
            <span className="muted" style={{ fontSize: '0.78rem' }}>
              {task.maxWords ? `Ziel: ${task.minWords} bis ${task.maxWords} Wörter` : `Ziel: mind. ${task.minWords} Wörter`}
            </span>
            {task.examLength && <span className="badge crema">Prüfungslänge</span>}
            {isDone && (
              <span className="badge sage">
                <CheckCircle2 size={12} /> Geschafft
              </span>
            )}
          </div>
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{task.titleDe}</h2>
          <p className="muted" style={{ margin: '4px 0 0', fontSize: '0.9rem' }}>{task.promptDe}</p>
        </div>

        <WritingTaskPanel
          key={`${task.id}-${attempt}`}
          task={task}
          hapticsEnabled={hapticsEnabled}
          saveLabel={generatedTask ? 'Als geschafft werten' : 'Als bestanden speichern'}
          savedLabel={generatedTask ? 'Zählt für dein Tagesziel ✓' : 'Gespeichert ✓'}
          onSave={(checkedCount) => {
            onRecordAnswer(progressKey, true);
            onCompleteWriting(progressKey, checkedCount, 3);
          }}
          leadingActions={
            // „Nochmal“ bleibt bei derselben Aufgabe, auch wenn sie frisch generiert wurde.
            <button type="button" className="btn-secondary" onClick={() => setAttempt((n) => n + 1)}>
              <RotateCcw size={15} /> Nochmal
            </button>
          }
        >
          <button type="button" className="btn-secondary" onClick={handleNext}>
            Nächste <ChevronRight size={15} />
          </button>
        </WritingTaskPanel>
      </article>
    </div>
  );
}
