import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Award, BookOpenCheck, CheckCircle2, RotateCcw } from 'lucide-react';
import { CefrLevel, SessionExercise, TtsSpeed } from '../types/italian';
import { evaluateItalianAnswer } from '../utils/italianEvaluator';
import { speakItalian } from '../utils/tts';
import { SpeakButton } from './SpeakButton';

interface DailyMixSessionViewProps {
  title: string;
  exercises: SessionExercise[];
  ttsSpeed: TtsSpeed;
  autoSpeak: boolean;
  isLevelCheck?: CefrLevel;
  onRecordAnswer: (srsKey: string, isCorrect: boolean) => void;
  onMarkKnown?: (srsKey: string) => void;
  onCompleteCheck?: (level: CefrLevel, passed: boolean) => void;
  onExit: () => void;
}

const ACCENTS = ['à', 'è', 'é', 'ì', 'ò', 'ù', "'"];

export function DailyMixSessionView({
  title,
  exercises,
  ttsSpeed,
  autoSpeak,
  isLevelCheck,
  onRecordAnswer,
  onMarkKnown,
  onCompleteCheck,
  onExit,
}: DailyMixSessionViewProps) {
  const [index, setIndex] = useState(0);
  const [skippedKeys, setSkippedKeys] = useState<string[]>([]);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [builtChunks, setBuiltChunks] = useState<string[]>([]);
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState<{ correct: boolean; accentWarning?: string } | null>(null);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [quizCount, setQuizCount] = useState(0);
  const [checkReported, setCheckReported] = useState(false);

  const activeExercises = useMemo(
    () =>
      exercises.filter(
        (item) =>
          item.kind === 'learn_vocab' ||
          item.kind === 'learn_grammar' ||
          !skippedKeys.includes(item.srsKey),
      ),
    [exercises, skippedKeys],
  );

  const done = index >= activeExercises.length;
  const ex = activeExercises[index];
  const isTeachCard = ex?.kind === 'learn_vocab' || ex?.kind === 'learn_grammar';

  useEffect(() => {
    if ((autoSpeak || isTeachCard) && ex?.speakText && !done) {
      speakItalian(ex.speakText, ttsSpeed);
    }
  }, [autoSpeak, isTeachCard, done, ex, ttsSpeed]);

  useEffect(() => {
    if (done && isLevelCheck && !checkReported && onCompleteCheck && exercises.length > 0) {
      const pct = Math.round((sessionCorrect / Math.max(1, quizCount)) * 100);
      setCheckReported(true);
      onCompleteCheck(isLevelCheck, pct >= 80);
    }
  }, [done, isLevelCheck, checkReported, onCompleteCheck, sessionCorrect, quizCount, exercises.length]);

  const submitAnswer = (raw: string) => {
    if (!ex || checked) return;
    const isDirectChoice =
      ex.kind === 'vocab_it_de' || ex.kind === 'reading_comprehension';
    const evalRes: { correct: boolean; accentWarning?: string } = isDirectChoice
      ? { correct: raw.trim().toLowerCase() === ex.answer.trim().toLowerCase() }
      : evaluateItalianAnswer(raw, ex.acceptedAnswers);
    setChecked({ correct: evalRes.correct, accentWarning: evalRes.accentWarning });
    setQuizCount((q) => q + 1);
    if (evalRes.correct) setSessionCorrect((c) => c + 1);
    onRecordAnswer(ex.srsKey, evalRes.correct);
  };

  const next = () => {
    setIndex((i) => i + 1);
    setSelectedChoice(null);
    setBuiltChunks([]);
    setTyped('');
    setChecked(null);
  };

  if (done) {
    const totalQ = Math.max(1, quizCount);
    const pct = quizCount > 0 ? Math.round((sessionCorrect / totalQ) * 100) : 100;
    const passed = isLevelCheck ? pct >= 80 : true;
    return (
      <div className="card stack" style={{ textAlign: 'center', alignItems: 'center', padding: 32 }}>
        {isLevelCheck ? (
          <Award size={50} color={passed ? 'var(--sage)' : 'var(--crema)'} />
        ) : (
          <CheckCircle2 size={46} color="var(--sage)" />
        )}
        <h2 className="display-title">
          {isLevelCheck
            ? passed
              ? `Stufe ${isLevelCheck} bestanden!`
              : `Fast geschafft (${isLevelCheck}-Check)`
            : 'Perfetto! Lektion geschafft.'}
        </h2>
        <p className="muted" style={{ margin: 0 }}>
          {quizCount > 0
            ? `${sessionCorrect} von ${quizCount} Aufgaben richtig (${pct}%)`
            : 'Alle neuen Karten als bekannt markiert'}
          {isLevelCheck
            ? passed
              ? ' · Meilenstein gespeichert!'
              : ' · Ab 80% gilt die Stufe als bestanden. Probier es gerne nochmal!'
            : ' · Lernstand wurde gespeichert.'}
        </p>
        <div className="row-wrap" style={{ justifyContent: 'center', marginTop: 8 }}>
          <button type="button" className="btn-primary" onClick={onExit}>
            Zur Übersicht
          </button>
        </div>
      </div>
    );
  }

  const pct = Math.round((index / Math.max(1, activeExercises.length)) * 100);

  if (ex.kind === 'learn_vocab') {
    return (
      <div className="stack">
        <div className="space-between">
          <button type="button" className="btn-ghost" onClick={onExit}>
            <ArrowLeft size={16} />
            <span>{title}</span>
          </button>
          <span className="muted" style={{ fontSize: '0.84rem', fontWeight: 700 }}>
            {index + 1} / {activeExercises.length}
          </span>
        </div>
        <div className="progress-track">
          <div className="progress-fill sage" style={{ width: `${pct}%` }} />
        </div>

        <article className="card stack" style={{ padding: 22 }}>
          <div className="row-wrap" style={{ gap: 6 }}>
            <span className="badge sage">
              <BookOpenCheck size={12} /> Neu lernen
            </span>
            <span className="badge accent">{ex.level}</span>
            {ex.register !== 'neutral' && (
              <span className="badge crema">
                {ex.register === 'lei' ? 'Lei (Sie-Form)' : 'tu (Du-Form)'}
              </span>
            )}
          </div>

          <div style={{ padding: '8px 0' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.85rem', fontWeight: 700, color: 'var(--accent)', lineHeight: 1.15 }}>
              {ex.promptIt}
            </div>
            <div style={{ fontSize: '1.15rem', fontWeight: 600, marginTop: 6 }}>
              {ex.promptDe}
            </div>
          </div>

          <div className="row-wrap">
            <SpeakButton text={ex.promptIt ?? ''} speed="normal" label="Anhören" />
            <SpeakButton text={ex.promptIt ?? ''} speed="slow" label="Langsam (0.7×)" />
          </div>

          {ex.exampleIt && (
            <div className="ticket-box">
              <div className="eyebrow">Beispiel im Kontext</div>
              <div style={{ fontWeight: 700 }}>{ex.exampleIt}</div>
              <div className="muted" style={{ fontSize: '0.86rem' }}>{ex.exampleDe}</div>
              <div style={{ marginTop: 4 }}>
                <SpeakButton text={ex.exampleIt} speed="normal" label="Beispiel anhören" />
              </div>
            </div>
          )}

          {ex.tip && (
            <div className="feedback-box" style={{ fontSize: '0.86rem' }}>
              <strong>Tipp:</strong> {ex.tip}
            </div>
          )}

          <div className="row-wrap" style={{ marginTop: 6 }}>
            <button type="button" className="btn-primary" onClick={next}>
              Verstanden — weiter
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                onMarkKnown?.(ex.srsKey);
                setSkippedKeys((prev) => [...prev, ex.srsKey]);
                next();
              }}
            >
              Kann ich schon
            </button>
          </div>
        </article>
      </div>
    );
  }

  if (ex.kind === 'learn_grammar') {
    return (
      <div className="stack">
        <div className="space-between">
          <button type="button" className="btn-ghost" onClick={onExit}>
            <ArrowLeft size={16} />
            <span>{title}</span>
          </button>
          <span className="muted" style={{ fontSize: '0.84rem', fontWeight: 700 }}>
            {index + 1} / {activeExercises.length}
          </span>
        </div>
        <div className="progress-track">
          <div className="progress-fill sage" style={{ width: `${pct}%` }} />
        </div>

        <article className="card stack" style={{ padding: 22 }}>
          <div className="row-wrap" style={{ gap: 6 }}>
            <span className="badge sage">
              <BookOpenCheck size={12} /> Regel lernen
            </span>
            <span className="badge accent">{ex.level}</span>
          </div>

          <h2 style={{ fontSize: '1.35rem' }}>{ex.promptDe}</h2>
          <p className="muted" style={{ margin: 0 }}>{ex.promptIt}</p>

          {ex.formation && (
            <div className="ticket-box">
              <div className="eyebrow">Muster / Bildung</div>
              <strong style={{ fontSize: '0.94rem' }}>{ex.formation}</strong>
            </div>
          )}

          <p style={{ margin: 0, lineHeight: 1.55 }}>{ex.ruleDe}</p>

          {ex.exampleIt && (
            <div className="ticket-box">
              <div className="eyebrow">Beispiel</div>
              <div style={{ fontWeight: 700 }}>{ex.exampleIt}</div>
              <div className="muted" style={{ fontSize: '0.86rem' }}>{ex.exampleDe}</div>
              <div style={{ marginTop: 4 }}>
                <SpeakButton text={ex.exampleIt} speed="normal" label="Anhören" />
              </div>
            </div>
          )}

          <button type="button" className="btn-primary" style={{ alignSelf: 'flex-start' }} onClick={next}>
            Verstanden — jetzt üben
          </button>
        </article>
      </div>
    );
  }

  const useBuilder = Boolean(ex.chunks && ex.chunks.length > 0);
  const useChoices = !useBuilder && Boolean(ex.choices && ex.choices.length > 0);

  return (
    <div className="stack">
      <div className="space-between">
        <button type="button" className="btn-ghost" onClick={onExit}>
          <ArrowLeft size={16} />
          <span>{title}</span>
        </button>
        <span className="muted" style={{ fontSize: '0.84rem', fontWeight: 700 }}>
          {index + 1} / {activeExercises.length}
        </span>
      </div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>

      <article className="card stack">
        <div className="row-wrap" style={{ gap: 6 }}>
          <span className="badge accent">{ex.level}</span>
          {ex.register !== 'neutral' && (
            <span className="badge crema">
              {ex.register === 'lei' ? 'Lei (Sie-Form)' : 'tu (Du-Form)'}
            </span>
          )}
          <span className="badge">
            {ex.kind === 'grammar_drill'
              ? 'Grammatik'
              : ex.kind === 'dialogue_reply'
                ? 'Dialog-Reaktion'
                : ex.kind === 'reading_comprehension'
                  ? 'Leseverstehen'
                  : ex.kind === 'phrase_builder'
                    ? 'Satz-Puzzle'
                    : ex.kind === 'vocab_type'
                      ? 'Aktiv schreiben'
                      : ex.kind === 'vocab_it_de'
                        ? 'Italienisch → Deutsch'
                        : 'Deutsch → Italienisch'}
          </span>
        </div>

        <h2 style={{ fontSize: '1.2rem' }}>{ex.promptDe}</h2>
        {ex.promptIt && (
          <div style={{ fontSize: '1.06rem', fontWeight: 600, color: 'var(--accent)', lineHeight: 1.45 }}>
            {ex.promptIt}
          </div>
        )}

        {ex.speakText && (
          <div className="row-wrap">
            <SpeakButton text={ex.speakText} speed="normal" label="Anhören" />
            <SpeakButton text={ex.speakText} speed="slow" label="Langsam" />
          </div>
        )}

        {useChoices && ex.choices && (
          <div className="choice-list">
            {ex.choices.map((choice) => {
              let cls = 'choice-btn';
              if (checked) {
                if (choice.toLowerCase() === ex.answer.toLowerCase()) cls += ' correct';
                else if (choice === selectedChoice) cls += ' wrong';
              } else if (choice === selectedChoice) {
                cls += ' selected';
              }
              return (
                <button
                  key={choice}
                  type="button"
                  className={cls}
                  disabled={Boolean(checked)}
                  onClick={() => {
                    setSelectedChoice(choice);
                    submitAnswer(choice);
                  }}
                >
                  {choice}
                </button>
              );
            })}
          </div>
        )}

        {useBuilder && ex.chunks && (
          <div className="stack">
            <div className="ticket-box" style={{ minHeight: 54 }}>
              <div className="row-wrap">
                {builtChunks.length === 0 ? (
                  <span className="muted" style={{ fontSize: '0.86rem' }}>
                    Tippe die Bausteine in der richtigen Reihenfolge an…
                  </span>
                ) : (
                  builtChunks.map((c, i) => (
                    <button
                      key={`${c}-${i}`}
                      type="button"
                      className="chip active"
                      disabled={Boolean(checked)}
                      onClick={() => setBuiltChunks((prev) => prev.filter((_, idx) => idx !== i))}
                    >
                      {c}
                    </button>
                  ))
                )}
              </div>
            </div>
            <div className="row-wrap">
              {ex.chunks.map((c, i) => {
                const usedCount = builtChunks.filter((b) => b === c).length;
                const totalCount = ex.chunks!.filter((x) => x === c).length;
                const disabled = Boolean(checked) || usedCount >= totalCount;
                return (
                  <button
                    key={`${c}-pool-${i}`}
                    type="button"
                    className="chip"
                    disabled={disabled}
                    style={disabled ? { opacity: 0.4 } : undefined}
                    onClick={() => setBuiltChunks((prev) => [...prev, c])}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
            {!checked && (
              <div className="row-wrap">
                <button
                  type="button"
                  className="btn-primary"
                  disabled={builtChunks.length === 0}
                  onClick={() => submitAnswer(builtChunks.join(' '))}
                >
                  Prüfen
                </button>
                <button type="button" className="btn-ghost" onClick={() => setBuiltChunks([])}>
                  <RotateCcw size={15} /> Zurücksetzen
                </button>
              </div>
            )}
          </div>
        )}

        {!useChoices && !useBuilder && (
          <div className="stack">
            <input
              type="text"
              className="text-input"
              placeholder="Antwort auf Italienisch eintippen…"
              value={typed}
              disabled={Boolean(checked)}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && typed.trim()) submitAnswer(typed);
              }}
            />
            <div className="accent-bar">
              {ACCENTS.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  className="accent-key"
                  disabled={Boolean(checked)}
                  onClick={() => setTyped((t) => `${t}${ch}`)}
                >
                  {ch}
                </button>
              ))}
            </div>
            {!checked && (
              <button
                type="button"
                className="btn-primary"
                disabled={!typed.trim()}
                onClick={() => submitAnswer(typed)}
              >
                Prüfen
              </button>
            )}
          </div>
        )}

        {checked && (
          <div className={`feedback-box ${checked.correct ? 'correct' : 'wrong'}`}>
            <strong>{checked.correct ? 'Richtig!' : `Richtige Antwort: ${ex.answer}`}</strong>
            {checked.accentWarning && <span>{checked.accentWarning}</span>}
            <span className="muted">{ex.explanationDe}</span>
            {ex.tip && <span style={{ fontSize: '0.84rem' }}>Tipp: {ex.tip}</span>}
            <button
              type="button"
              className="btn-primary"
              style={{ marginTop: 8, alignSelf: 'flex-start' }}
              onClick={next}
            >
              {index + 1 >= activeExercises.length ? 'Ergebnis ansehen' : 'Weiter'}
            </button>
          </div>
        )}
      </article>
    </div>
  );
}
