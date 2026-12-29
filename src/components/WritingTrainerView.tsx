import { useMemo, useState } from 'react';
import { CheckCircle2, ChevronRight, HelpCircle, RotateCcw, Sparkles } from 'lucide-react';
import { WRITING_BANK, WritingTask } from '../data/writingBank';
import { CefrLevel, LevelFocus, ReadingPassageProgress, SrsEntry } from '../types/italian';
import {
  assessItalianTextFit,
  getRecommendedItalianLevel,
  TextFitTier,
} from '../utils/comprehensibleInput';
import { createWritingTask } from '../utils/examEngine';
import { nextFromHistory } from '../utils/examStorage';
import { triggerHaptic } from '../utils/haptics';
import { generateDifferent, generateItalianWriting } from '../utils/practiceGenerators';
import { normalizeItalian, stripAccents } from '../utils/italianEvaluator';
import { collapseDoubles } from '../utils/typoCheck';
import { checkItalianWriting, WritingHint } from '../utils/writingCheck';
import { SpeakButton } from './SpeakButton';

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

/** Akzente, Apostroph-Varianten und vergessene Doppelbuchstaben sollen die Stichwortsuche nicht verfälschen. */
function normalizeForSearch(text: string): string {
  return collapseDoubles(stripAccents(normalizeItalian(text)));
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
  onRecordAnswer,
  onCompleteWriting,
}: WritingTrainerViewProps) {
  const [level, setLevel] = useState<'ALL' | CefrLevel>(
    defaultLevelFocus,
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [generatedTask, setGeneratedTask] = useState<WritingTask | null>(null);
  const [genSeed, setGenSeed] = useState(1);
  const [text, setText] = useState('');
  const [showHints, setShowHints] = useState(false);
  const [evaluated, setEvaluated] = useState(false);
  const [hints, setHints] = useState<WritingHint[]>([]);
  const [saved, setSaved] = useState(false);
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
  const searchText = normalizeForSearch(text);
  const matchedKeywords = task.expectedKeywords.filter((k) =>
    searchText.includes(normalizeForSearch(k)),
  );
  const checkedCount = checks.filter(Boolean).length;
  const canSave = wordCount >= task.minWords && checkedCount >= 2 && !saved;

  const selectTask = (id: string) => {
    setGeneratedTask(null);
    setSelectedId(id);
    setText('');
    setShowHints(false);
    setEvaluated(false);
    setSaved(false);
    setChecks([false, false, false]);
  };

  // „Nochmal“ bleibt bei derselben Aufgabe, auch wenn sie frisch generiert wurde.
  const handleRetry = () => {
    setText('');
    setShowHints(false);
    setEvaluated(false);
    setSaved(false);
    setChecks([false, false, false]);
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
    setText('');
    setShowHints(false);
    setEvaluated(false);
    setSaved(false);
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
    setHints(checkItalianWriting(text));
    setEvaluated(true);
    triggerHaptic(wordCount >= task.minWords ? 'success' : 'tap', hapticsEnabled);
  };

  const handleSavePassed = () => {
    if (!canSave) return;
    triggerHaptic('success', hapticsEnabled);
    onRecordAnswer(progressKey, true);
    onCompleteWriting(progressKey, checkedCount, 3);
    setSaved(true);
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
                setText('');
                setShowHints(false);
                setEvaluated(false);
                setSaved(false);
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
              <button type="button" className="btn-secondary" onClick={handleRetry}>
                <RotateCcw size={15} /> Nochmal
              </button>
              <button type="button" className="btn-primary" disabled={!canSave} onClick={handleSavePassed}>
                {generatedTask
                  ? saved ? 'Zählt für dein Tagesziel ✓' : 'Als geschafft werten'
                  : saved ? 'Gespeichert ✓' : 'Als bestanden speichern'}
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
