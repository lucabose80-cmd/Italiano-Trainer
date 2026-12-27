import { useMemo, useState } from 'react';
import { CheckCircle2, ChevronRight, HelpCircle, RotateCcw, Sparkles } from 'lucide-react';
import { WRITING_BANK, WritingTask } from '../data/writingBank';
import { CefrLevel, LevelFocus, ReadingPassageProgress, SrsEntry } from '../types/italian';
import {
  assessItalianTextFit,
  getRecommendedItalianLevel,
  TextFitTier,
} from '../utils/comprehensibleInput';
import { triggerHaptic } from '../utils/haptics';
import { generateItalianWriting } from '../utils/practiceGenerators';
import { SpeakButton } from './SpeakButton';

interface WritingTrainerViewProps {
  defaultLevelFocus: LevelFocus;
  srs: Record<string, SrsEntry>;
  readingProgress: Record<string, ReadingPassageProgress>;
  hapticsEnabled: boolean;
  onCompleteWriting: (key: string, score: number, total: number) => void;
}

const FIT_ORDER: Record<TextFitTier, number> = { fit: 0, stretch: 1, hard: 2 };

function fitBadgeStyle(tier: TextFitTier): React.CSSProperties | undefined {
  if (tier === 'stretch') {
    return { background: 'rgba(217, 119, 6, 0.14)', color: '#b45309' };
  }
  if (tier === 'hard') {
    return { background: 'rgba(220, 38, 38, 0.12)', color: '#b91c1c' };
  }
  return undefined;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function WritingTrainerView({
  defaultLevelFocus,
  srs,
  readingProgress,
  hapticsEnabled,
  onCompleteWriting,
}: WritingTrainerViewProps) {
  const [level, setLevel] = useState<'ALL' | CefrLevel>(
    defaultLevelFocus === 'ALL' || defaultLevelFocus === 'B2' ? 'ALL' : defaultLevelFocus,
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [generatedTask, setGeneratedTask] = useState<WritingTask | null>(null);
  const [genSeed, setGenSeed] = useState(1);
  const [text, setText] = useState('');
  const [showHints, setShowHints] = useState(false);
  const [evaluated, setEvaluated] = useState(false);
  const [checks, setChecks] = useState<[boolean, boolean, boolean]>([false, false, false]);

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
  const wordCount = countWords(text);
  const lowerText = text.toLowerCase();
  const matchedKeywords = task.expectedKeywords.filter((k) => lowerText.includes(k));

  const selectTask = (id: string) => {
    setGeneratedTask(null);
    setSelectedId(id);
    setText('');
    setShowHints(false);
    setEvaluated(false);
    setChecks([false, false, false]);
  };

  const generateFresh = () => {
    const target: CefrLevel = level === 'ALL' ? recommendedLevel : level;
    setGeneratedTask(generateItalianWriting(target, Date.now() + genSeed));
    setGenSeed((s) => s + 1);
    setText('');
    setShowHints(false);
    setEvaluated(false);
    setChecks([false, false, false]);
  };

  const handleNext = () => {
    if (generatedTask) {
      generateFresh();
      return;
    }
    const next = pool[(currentIdx + 1) % pool.length];
    if (next) selectTask(next.id);
  };

  const handleEvaluate = () => {
    setEvaluated(true);
    triggerHaptic(wordCount >= task.minWords ? 'success' : 'tap', hapticsEnabled);
  };

  const handleSavePassed = () => {
    const score = checks.filter(Boolean).length;
    triggerHaptic('success', hapticsEnabled);
    onCompleteWriting(progressKey, Math.max(score, 2), 3);
  };

  return (
    <div className="stack">
      <div className="row-wrap" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="row-wrap">
          {(['ALL', 'A1', 'A2', 'B1'] as const).map((lv) => (
            <button
              key={lv}
              type="button"
              className={`chip ${level === lv ? 'active' : ''}`}
              onClick={() => {
                setLevel(lv);
                setGeneratedTask(null);
                setSelectedId(null);
                setText('');
                setShowHints(false);
                setEvaluated(false);
                setChecks([false, false, false]);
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
              className={fit.tier === 'fit' ? 'badge sage' : 'badge'}
              style={fitBadgeStyle(fit.tier)}
            >
              {fit.labelDe}
            </span>
            <span className="muted" style={{ fontSize: '0.78rem' }}>Ziel: mind. {task.minWords} Wörter</span>
            {isDone && (
              <span className="badge sage">
                <CheckCircle2 size={12} /> Geschafft
              </span>
            )}
          </div>
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{task.titleDe}</h2>
          <p className="muted" style={{ margin: '4px 0 0', fontSize: '0.9rem' }}>{task.promptDe}</p>
        </div>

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
            rows={5}
            placeholder="Schreib deinen Text hier auf Italienisch…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            style={{ resize: 'vertical', lineHeight: 1.5 }}
          />
          <div className="space-between" style={{ fontSize: '0.8rem' }}>
            <span className="muted">
              {wordCount} / {task.minWords} Wörter {wordCount >= task.minWords ? '✓' : ''}
            </span>
            <button type="button" className="btn-primary" onClick={handleEvaluate}>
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
              <span className="muted">
                {matchedKeywords.length} von {task.expectedKeywords.length} Schlüsselwörtern erkannt.
              </span>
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

            <div className="row-wrap">
              <button type="button" className="btn-secondary" onClick={() => selectTask(task.id)}>
                <RotateCcw size={15} /> Nochmal
              </button>
              <button type="button" className="btn-primary" onClick={handleSavePassed}>
                Als bestanden speichern ✓
              </button>
              <button type="button" className="btn-secondary" onClick={handleNext}>
                Nächste <ChevronRight size={15} />
              </button>
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
