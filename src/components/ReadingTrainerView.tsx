import { useMemo, useState } from 'react';
import { BookOpenCheck, CheckCircle2, ChevronRight, Eye, EyeOff, RotateCcw, Sparkles } from 'lucide-react';
import { READING_BANK } from '../data/readingBank';
import {
  CefrLevel,
  LevelFocus,
  ReadingPassage,
  ReadingPassageProgress,
  SrsEntry,
} from '../types/italian';
import {
  assessItalianTextFit,
  getRecommendedItalianLevel,
  TextFitTier,
} from '../utils/comprehensibleInput';
import { createReadingTask } from '../utils/examEngine';
import { nextFromHistory } from '../utils/examStorage';
import { triggerHaptic } from '../utils/haptics';
import { generateDifferent, generateItalianReading } from '../utils/practiceGenerators';
import { seededShuffle } from '../utils/shuffle';
import { SpeakButton } from './SpeakButton';
import { TimedReading } from './TimedReading';

interface ReadingTrainerViewProps {
  defaultLevelFocus: LevelFocus;
  srs: Record<string, SrsEntry>;
  readingProgress: Record<string, ReadingPassageProgress>;
  hapticsEnabled: boolean;
  onRecordAnswer: (srsKey: string, isCorrect: boolean) => void;
  onCompletePassage: (passageId: string, score: number, total: number) => void;
  onReadTime: (passageId: string, sec: number) => void;
}

const FIT_ORDER: Record<TextFitTier, number> = { fit: 0, stretch: 1, hard: 2 };

const FIT_BADGE_CLASS: Record<TextFitTier, string> = {
  fit: 'badge sage',
  stretch: 'badge crema',
  hard: 'badge accent',
};

/** Schneller liest niemand Italienisch; Muttersprachler schaffen etwa 250. */
const MAX_WORDS_PER_MINUTE = 500;

type Step = 'read' | 'quiz' | 'result';

export function ReadingTrainerView({
  defaultLevelFocus,
  srs,
  readingProgress,
  hapticsEnabled,
  onRecordAnswer,
  onCompletePassage,
  onReadTime,
}: ReadingTrainerViewProps) {
  const [level, setLevel] = useState<'ALL' | CefrLevel>(
    defaultLevelFocus === 'ALL' ? 'ALL' : defaultLevelFocus,
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [generatedPassage, setGeneratedPassage] = useState<ReadingPassage | null>(null);
  const [genSeed, setGenSeed] = useState(1);
  const [step, setStep] = useState<Step>('read');
  const [isTimed, setIsTimed] = useState(false);
  const [showGlossary, setShowGlossary] = useState(false);
  const [showTextInQuiz, setShowTextInQuiz] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const recommendedLevel = useMemo(
    () => getRecommendedItalianLevel(srs, defaultLevelFocus),
    [srs, defaultLevelFocus],
  );

  const pool = useMemo(() => {
    const base = level === 'ALL' ? READING_BANK : READING_BANK.filter((r) => r.level === level);
    return base
      .map((r, idx) => ({
        r,
        idx,
        rank: FIT_ORDER[assessItalianTextFit(r.level, srs, defaultLevelFocus).tier],
      }))
      .sort((a, b) => a.rank - b.rank || a.idx - b.idx)
      .map((entry) => entry.r);
  }, [level, srs, defaultLevelFocus]);

  const currentIdx = Math.max(0, pool.findIndex((p) => p.id === selectedId));
  const passage = generatedPassage ?? pool[currentIdx] ?? pool[0];
  const fit = useMemo(
    () => assessItalianTextFit(passage.level, srs, defaultLevelFocus),
    [passage.level, srs, defaultLevelFocus],
  );
  const saved = readingProgress[passage.id];
  const isTask = Boolean(passage.task);
  // Bei Prüfungstexten darf man wie in der Prüfung jederzeit nachlesen.
  const textVisible = showTextInQuiz || Boolean(passage.examLength);

  const resetForPassage = (id: string) => {
    setGeneratedPassage(null);
    setIsTimed(false);
    setSelectedId(id);
    setStep('read');
    setAnswers({});
    setShowGlossary(false);
    setShowTextInQuiz(false);
  };

  const generateFresh = () => {
    const target: CefrLevel = level === 'ALL' ? recommendedLevel : level;
    // Jede vierte Aufgabe ist kurz, die übrigen haben Prüfungslänge.
    const fresh =
      target === 'B2' || genSeed % 4 === 0
        ? null
        : nextFromHistory((history) => createReadingTask(target, history));
    setGeneratedPassage(
      (prev) =>
        fresh ??
        generateDifferent((seed) => generateItalianReading(target, seed), Date.now() + genSeed, (x) => x.textIt, prev),
    );
    setGenSeed((s) => s + 1);
    setIsTimed(false);
    setStep('read');
    setAnswers({});
    setShowGlossary(false);
    setShowTextInQuiz(false);
  };

  const handleNext = () => {
    if (generatedPassage) {
      generateFresh();
      return;
    }
    const next = pool[(currentIdx + 1) % pool.length];
    if (next) resetForPassage(next.id);
  };

  const handlePickAnswer = (questionId: string, choice: string, correctAnswer: string) => {
    if (answers[questionId]) return;
    const isCorrect = choice === correctAnswer;
    const nextAnswers = { ...answers, [questionId]: choice };
    setAnswers(nextAnswers);
    triggerHaptic(isCorrect ? 'success' : 'error', hapticsEnabled);
    onRecordAnswer(`read:${questionId}`, isCorrect);

    if (Object.keys(nextAnswers).length === passage.questions.length) {
      const score = passage.questions.filter((q) => nextAnswers[q.id] === q.answer).length;
      onCompletePassage(passage.id, score, passage.questions.length);
      setStep('result');
    }
  };

  const score = passage.questions.filter((q) => answers[q.id] === q.answer).length;
  const total = passage.questions.length;
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const verdict =
    pct === 100
      ? 'Super verstanden!'
      : pct >= 66
        ? 'Gut verstanden!'
        : 'Lies den Text am besten nochmal kurz.';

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
                setGeneratedPassage(null);
                setIsTimed(false);
                setSelectedId(null);
                setStep('read');
                setAnswers({});
                setShowGlossary(false);
                setShowTextInQuiz(false);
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

      {/* Kompakte Text-Auswahl */}
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
        {pool.map((p, i) => {
          const rp = readingProgress[p.id];
          const active = p.id === passage.id;
          return (
            <button
              key={p.id}
              type="button"
              className={`chip ${active ? 'active' : rp?.passed ? 'sage' : ''}`}
              style={{ whiteSpace: 'nowrap' }}
              onClick={() => resetForPassage(p.id)}
            >
              Text {i + 1}
              {rp ? ` · ${rp.passed ? '✓ ' : ''}${rp.bestScore}/${rp.total}` : ''}
            </button>
          );
        })}
      </div>

      <article className="card stack">
        <div className="space-between" style={{ alignItems: 'flex-start', gap: 10 }}>
          <div>
            <div className="row-wrap" style={{ gap: 6, marginBottom: 4 }}>
              <span className="badge accent">{passage.level}</span>
              <span
                className={FIT_BADGE_CLASS[fit.tier]}
              >
                {fit.labelDe}
              </span>
              <span className="badge">{passage.genreDe}</span>
              {passage.examLength && <span className="badge crema">Prüfungslänge</span>}
              {saved?.passed && (
                <span className="badge sage">
                  <CheckCircle2 size={12} /> Bestanden ({saved.bestScore}/{saved.total})
                </span>
              )}
            </div>
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{passage.title}</h2>
            <p className="muted" style={{ margin: '2px 0 0', fontSize: '0.84rem' }}>
              {passage.summaryDe}
            </p>
          </div>
          <span className="muted" style={{ fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
            {step === 'read' ? 'Schritt 1/3 · Lesen' : step === 'quiz' ? 'Schritt 2/3 · Abfrage' : 'Schritt 3/3 · Ergebnis'}
          </span>
        </div>

        {step === 'read' && saved?.passed && !isTask && (
          <section style={{ padding: 14, borderRadius: 12, border: '1px solid var(--border)' }} aria-label="Auf Zeit lesen">
            <TimedReading
              key={passage.id}
              units={passage.textIt.trim().split(/\s+/).length}
              unitDe="Wörter"
              maxPerMinute={MAX_WORDS_PER_MINUTE}
              times={saved.readTimes}
              onFinish={(sec) => onReadTime(passage.id, sec)}
              onReadingChange={setIsTimed}
            >
              <div style={{ lineHeight: 1.65, whiteSpace: 'pre-line' }}>{passage.textIt}</div>
            </TimedReading>
          </section>
        )}

        {step === 'read' && !isTimed && (
          <>
            <div className="ticket-box" style={{ lineHeight: 1.65, fontSize: '1rem', whiteSpace: 'pre-line' }}>
              {passage.textIt}
              <div className="row-wrap" style={{ marginTop: 10 }}>
                {!isTask && (
                  <>
                    <SpeakButton text={passage.textIt} speed="normal" label="Vorlesen (Normal)" />
                    <SpeakButton text={passage.textIt} speed="slow" label="Langsam (0.7×)" />
                  </>
                )}
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setShowGlossary((s) => !s)}
                >
                  <BookOpenCheck size={16} />
                  <span>{showGlossary ? 'Wörter ausblenden' : 'Wörter zeigen'}</span>
                </button>
              </div>
            </div>

            {showGlossary && (
              <div className="row-wrap">
                {passage.glossary.map((g) => (
                  <span key={g.it} className="badge crema" style={{ fontSize: '0.78rem', padding: '5px 10px' }}>
                    <strong>{g.it}</strong> = {g.de}
                  </span>
                ))}
              </div>
            )}

            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setAnswers({});
                setShowTextInQuiz(false);
                setStep('quiz');
              }}
            >
              {passage.task === 'cloze'
                ? `Lücken ausfüllen (${total})`
                : passage.task === 'matching'
                  ? `Zuordnen (${total} Personen und Situationen)`
                  : `Verständnis prüfen (${total} Fragen)`}
            </button>
          </>
        )}

        {(step === 'quiz' || step === 'result') && (
          <>
            {!passage.examLength && (
              <button
                type="button"
                className="btn-ghost"
                style={{ width: 'fit-content', paddingLeft: 0 }}
                onClick={() => setShowTextInQuiz((v) => !v)}
              >
                {showTextInQuiz ? <EyeOff size={15} /> : <Eye size={15} />}
                <span>{showTextInQuiz ? 'Text wieder ausblenden' : 'Text nochmal ansehen'}</span>
              </button>
            )}

            {textVisible && (
              <div className="ticket-box" style={{ lineHeight: 1.6, fontSize: '0.94rem', whiteSpace: 'pre-line' }}>
                {passage.textIt}
              </div>
            )}

            <div className="stack" style={{ gap: 10 }}>
              <div className="eyebrow">
                {passage.task === 'cloze'
                  ? 'Welches Wort passt?'
                  : passage.task === 'matching'
                    ? 'Welcher Text passt?'
                    : 'Verständnisfragen'}
              </div>
              {passage.questions.map((q, qi) => {
                const picked = answers[q.id];
                const isCorrect = picked === q.answer;
                return (
                  <div key={q.id} className="ticket-box">
                    <strong style={{ fontSize: '0.92rem' }}>
                      {qi + 1}. {q.questionDe}
                    </strong>
                    <div className="row-wrap">
                      {(passage.task === 'matching' ? q.choices : seededShuffle(q.choices, q.id)).map((c) => (
                        <button
                          key={c}
                          type="button"
                          className={`chip ${
                            picked ? (c === q.answer ? 'sage' : c === picked ? 'wrong' : '') : ''
                          }`}
                          disabled={Boolean(picked)}
                          onClick={() => handlePickAnswer(q.id, c, q.answer)}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                    {picked && (
                      <div className="muted" style={{ fontSize: '0.82rem' }}>
                        {isCorrect ? '✓ Richtig! ' : `✗ Richtig wäre: ${q.answer}. `}
                        {q.explanationDe}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {step === 'result' && (
              <div
                className="ticket-box"
                style={{
                  borderColor: pct >= 66 ? 'var(--sage, #16a34a)' : 'var(--accent)',
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>
                    {score} von {total} richtig ({pct} %) — {verdict}
                  </div>
                  <div className="muted" style={{ fontSize: '0.82rem', marginTop: 2 }}>
                    {pct >= 66
                      ? generatedPassage
                        ? 'Zählt für dein Tagesziel ✓'
                        : 'Als verstanden gespeichert ✓'
                      : `Ab ${Math.ceil(total * 0.66)} von ${total} richtigen Antworten gilt der Text als bestanden.`}
                  </div>
                </div>
                <div className="row-wrap">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setAnswers({});
                      setShowTextInQuiz(false);
                      setStep('read');
                    }}
                  >
                    <RotateCcw size={15} /> Nochmal lesen
                  </button>
                  <button type="button" className="btn-primary" onClick={handleNext}>
                    <span>Nächster Text</span>
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </article>
    </div>
  );
}
