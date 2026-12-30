import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Award, BookOpenCheck, CheckCircle2, Eye, EyeOff, RotateCcw, Square, Volume2 } from 'lucide-react';
import { CefrLevel, SessionExercise, SessionExerciseKind, SrsEntry, TtsSpeed } from '../types/italian';
import { getCatchUpLabel } from '../utils/catchUp';
import { evaluateItalianAnswer } from '../utils/italianEvaluator';
import { shuffle } from '../utils/shuffle';
import { getItemStage } from '../utils/srsEngine';
import { evaluateTypedAnswer, TypoQuestion } from '../utils/typoCheck';
import { getTtsBackend, speakItalian, speakItalianDialogue, stopSpeaking, unlockWebTts } from '../utils/tts';
import { CatchUpSummary } from './CatchUpSummary';
import { OwnSentencePanel } from './OwnSentencePanel';
import { ShadowingCard } from './ShadowingCard';
import { SpeakButton } from './SpeakButton';
import { StageNote } from './StageNote';
import { SpeakingTaskPanel, type SpeakingChecks } from './SpeakingTaskPanel';
import { TypoPrompt } from './TypoPrompt';
import { WritingTaskPanel } from './WritingTaskPanel';

interface DailyMixSessionViewProps {
  title: string;
  exercises: SessionExercise[];
  srs: Record<string, SrsEntry>;
  ttsSpeed: TtsSpeed;
  autoSpeak: boolean;
  isLevelCheck?: CefrLevel;
  /** Aufhol-Runde nach einer Pause: so viel ist danach noch zu prüfen. */
  catchUp?: { pendingCount: number; onContinue: () => void };
  /** `isRepeat`: Wiederholung nach einem Fehler, sie zählt nur als Übung. */
  onRecordAnswer: (srsKey: string, isCorrect: boolean, isRepeat: boolean) => void;
  onMarkKnown?: (srsKey: string) => void;
  /** Lernkarte angesehen; zählt auch, wenn die Session vor der Abfrage endet. */
  onIntroduced: (srsKey: string) => void;
  onCompleteCheck?: (level: CefrLevel, passed: boolean) => void;
  showTranscript: boolean;
  hapticsEnabled: boolean;
  /** Hör-, Schreib- und Sprechaufgaben gelten damit auch im Praxis-Studio als erledigt. */
  onCompletePractice: (key: string, score: number, total: number) => void;
  onExit: () => void;
}

const KIND_LABELS: Partial<Record<SessionExerciseKind, string>> = {
  dialogue_reply: 'Dialog-Reaktion',
  reading_comprehension: 'Leseverstehen',
  phrase_builder: 'Satz-Puzzle',
  vocab_type: 'Aktiv schreiben',
  vocab_it_de: 'Italienisch → Deutsch',
  vocab_de_it: 'Deutsch → Italienisch',
  grammar_drill: 'Grammatik',
  own_sentence: 'Eigener Satz',
  listening: 'Hörverstehen',
  shadowing: 'Nachsprechen',
  writing: 'Text schreiben',
  speaking: 'Sprechen',
};

const ACCENTS = ['à', 'è', 'é', 'ì', 'ò', 'ù', "'"];

function getCardAppearSpeakText(ex: SessionExercise | undefined): string | null {
  if (!ex) return null;
  switch (ex.kind) {
    case 'learn_vocab':
      return ex.speakText ?? ex.promptIt ?? null;
    case 'learn_grammar':
      return ex.exampleIt ?? ex.speakText ?? null;
    case 'vocab_it_de':
      return ex.speakText ?? ex.promptIt ?? null;
    case 'dialogue_reply':
      return ex.speakText ?? ex.promptIt ?? null;
    case 'listening':
      return ex.speakText ?? null;
    default:
      // Do not spoil the answer on vocab_de_it, vocab_type, phrase_builder, grammar_drill, reading_comprehension
      return null;
  }
}

function getAnswerFeedbackSpeakText(ex: SessionExercise | undefined): string | null {
  if (!ex) return null;
  switch (ex.kind) {
    case 'vocab_it_de':
      return ex.promptIt ?? ex.speakText ?? null;
    case 'vocab_de_it':
    case 'vocab_type':
    case 'phrase_builder':
    case 'dialogue_reply':
      return ex.answer;
    case 'grammar_drill':
      if (ex.speakText) return ex.speakText;
      if (ex.promptIt) return ex.promptIt.replace(/_{2,}/g, ex.answer);
      return ex.answer;
    case 'reading_comprehension':
      return null;
    default:
      return null;
  }
}

export function DailyMixSessionView({
  title,
  exercises,
  srs,
  ttsSpeed,
  autoSpeak,
  isLevelCheck,
  catchUp,
  onRecordAnswer,
  onMarkKnown,
  onIntroduced,
  onCompleteCheck,
  showTranscript,
  hapticsEnabled,
  onCompletePractice,
  onExit,
}: DailyMixSessionViewProps) {
  const [index, setIndex] = useState(0);
  /** Falsch Beantwortetes kommt am Ende der Runde einmal wieder. */
  const [repeats, setRepeats] = useState<SessionExercise[]>([]);
  const [skippedKeys, setSkippedKeys] = useState<string[]>([]);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [builtChunks, setBuiltChunks] = useState<string[]>([]);
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState<{ correct: boolean; hint?: string } | null>(null);
  const [typoQuestion, setTypoQuestion] = useState<TypoQuestion | null>(null);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [quizCount, setQuizCount] = useState(0);
  const [forgotten, setForgotten] = useState<string[]>([]);
  const [checkReported, setCheckReported] = useState(false);
  const [showSpokenText, setShowSpokenText] = useState(false);
  const [playingLines, setPlayingLines] = useState(false);
  const [speakingChecks, setSpeakingChecks] = useState<SpeakingChecks>([false, false, false]);
  /** Ein beanstandeter eigener Satz zählt erst bei „Weiter“ oder beim Verlassen der Session. */
  const pendingWrongRef = useRef(false);
  const playRunRef = useRef(0);
  const lastAutoSpokenIdRef = useRef<string | null>(null);

  const firstRound = useMemo(
    () =>
      exercises.filter(
        (item) =>
          item.kind === 'learn_vocab' ||
          item.kind === 'learn_grammar' ||
          !skippedKeys.includes(item.srsKey),
      ),
    [exercises, skippedKeys],
  );

  const activeExercises = useMemo(() => [...firstRound, ...repeats], [firstRound, repeats]);
  const isRepeat = index >= firstRound.length;

  const done = index >= activeExercises.length;
  const ex = activeExercises[index];
  const stage = ex ? getItemStage(srs, ex.srsKey) : null;
  const isTeachCard = ex?.kind === 'learn_vocab' || ex?.kind === 'learn_grammar';

  useEffect(() => {
    unlockWebTts();
    return () => {
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (done || !ex) return;
    if (!(autoSpeak || isTeachCard)) return;
    if (lastAutoSpokenIdRef.current === ex.id) return;
    const text = getCardAppearSpeakText(ex);
    if (text) {
      lastAutoSpokenIdRef.current = ex.id;
      speakItalian(text, ttsSpeed);
    }
  }, [autoSpeak, isTeachCard, done, ex, ttsSpeed]);

  useEffect(() => {
    if (done && isLevelCheck && !checkReported && onCompleteCheck && exercises.length > 0) {
      const pct = Math.round((sessionCorrect / Math.max(1, quizCount)) * 100);
      setCheckReported(true);
      onCompleteCheck(isLevelCheck, pct >= 80);
    }
  }, [done, isLevelCheck, checkReported, onCompleteCheck, sessionCorrect, quizCount, exercises.length]);

  const countAnswer = (correct: boolean) => {
    if (!ex) return;
    onRecordAnswer(ex.srsKey, correct, isRepeat);
    // Für das Ergebnis zählt nur der erste Versuch.
    if (isRepeat) return;
    setQuizCount((q) => q + 1);
    if (correct) {
      setSessionCorrect((c) => c + 1);
      return;
    }
    setForgotten((prev) => Array.from(new Set([...prev, getCatchUpLabel(ex.srsKey)])));
    if (isLevelCheck || catchUp || ex.kind === 'own_sentence' || ex.kind === 'shadowing') return;
    setRepeats((prev) => [...prev, { ...ex, id: `${ex.id}-again`, choices: ex.choices && shuffle(ex.choices) }]);
  };

  const stopLines = () => {
    // Das Ende einer gestoppten Ausgabe kann verspätet kommen und darf die nächste nicht beenden.
    playRunRef.current += 1;
    stopSpeaking();
    setPlayingLines(false);
  };

  const playLines = (speed: TtsSpeed) => {
    if (!ex?.spokenLines) return;
    playRunRef.current += 1;
    const run = playRunRef.current;
    setPlayingLines(true);
    speakItalianDialogue(ex.spokenLines, speed, () => {
      if (run === playRunRef.current) setPlayingLines(false);
    });
  };

  const settle = (correct: boolean, hint?: string) => {
    if (!ex || checked) return;
    setTypoQuestion(null);
    setChecked({ correct, hint });
    countAnswer(correct);

    if (autoSpeak) {
      const feedbackText = getAnswerFeedbackSpeakText(ex);
      if (feedbackText) {
        speakItalian(feedbackText, ttsSpeed);
      }
    }
  };

  const submitTyped = () => {
    if (!ex || checked || typoQuestion || !typed.trim()) return;
    const res = evaluateTypedAnswer(typed, ex.acceptedAnswers, {
      formMatters: ex.kind === 'grammar_drill',
    });
    if (res.ask) setTypoQuestion(res.ask);
    else settle(res.correct, res.hint);
  };

  const submitAnswer = (raw: string) => {
    if (!ex || checked) return;
    const isDirectChoice =
      ex.kind === 'vocab_it_de' || ex.kind === 'reading_comprehension' || ex.kind === 'listening';
    const evalRes: { correct: boolean; accentWarning?: string } = isDirectChoice
      ? { correct: raw.trim().toLowerCase() === ex.answer.trim().toLowerCase() }
      : evaluateItalianAnswer(raw, ex.acceptedAnswers);
    settle(evalRes.correct, evalRes.accentWarning);
    // Bei langen Hörtexten steht im Schlüssel die einzelne Frage, erledigt ist damit noch nicht der ganze Text.
    if (ex.kind === 'listening' && !ex.spokenLines && !isRepeat) onCompletePractice(ex.srsKey, evalRes.correct ? 1 : 0, 1);
  };

  const handleExit = () => {
    if (pendingWrongRef.current) countAnswer(false);
    pendingWrongRef.current = false;
    stopSpeaking();
    onExit();
  };

  const next = (justSkippedKey?: string) => {
    if (isTeachCard && ex.srsKey !== justSkippedKey) onIntroduced(ex.srsKey);
    // Gerade als bekannt markierte Wörter werden nicht mehr abgefragt und auch nicht vorgelesen.
    const upcoming = activeExercises
      .slice(index + 1)
      .find(
        (item) =>
          item.kind === 'learn_vocab' ||
          item.kind === 'learn_grammar' ||
          item.srsKey !== justSkippedKey,
      );
    setIndex((i) => i + 1);
    setSelectedChoice(null);
    setBuiltChunks([]);
    setTyped('');
    setChecked(null);
    setTypoQuestion(null);
    setShowSpokenText(false);
    setSpeakingChecks([false, false, false]);
    if (playingLines) stopLines();

    if (upcoming) {
      const upcomingIsTeach =
        upcoming.kind === 'learn_vocab' || upcoming.kind === 'learn_grammar';
      if (autoSpeak || upcomingIsTeach) {
        const text = getCardAppearSpeakText(upcoming);
        if (text) {
          lastAutoSpokenIdRef.current = upcoming.id;
          speakItalian(text, ttsSpeed);
        }
      }
    }
  };

  if (done && catchUp) {
    return (
      <CatchUpSummary
        answered={quizCount}
        correct={sessionCorrect}
        forgotten={forgotten}
        pendingCount={catchUp.pendingCount}
        onContinue={() => {
          stopSpeaking();
          catchUp.onContinue();
        }}
        onExit={handleExit}
      />
    );
  }

  if (done) {
    const totalQ = Math.max(1, quizCount);
    const pct = quizCount > 0 ? Math.round((sessionCorrect / totalQ) * 100) : 100;
    const passed = isLevelCheck ? pct >= 80 : true;
    const checkTitle = passed
      ? `Stufe ${isLevelCheck} bestanden!`
      : pct >= 60
        ? `Fast geschafft (${isLevelCheck}-Check)`
        : `Noch nicht bestanden (${isLevelCheck}-Check)`;
    const lessonTitle =
      pct >= 80
        ? 'Perfetto! Lektion geschafft.'
        : pct >= 50
          ? 'Gut gemacht! Lektion beendet.'
          : 'Lektion beendet. Übung macht den Meister!';
    return (
      <div className="card stack" style={{ textAlign: 'center', alignItems: 'center', padding: 32 }}>
        {isLevelCheck ? (
          <Award size={50} color={passed ? 'var(--sage)' : 'var(--crema)'} />
        ) : (
          <CheckCircle2 size={46} color="var(--sage)" />
        )}
        <h2 className="display-title">
          {isLevelCheck ? checkTitle : lessonTitle}
        </h2>
        <p className="muted" style={{ margin: 0 }}>
          {quizCount > 0
            ? `${sessionCorrect} von ${quizCount} Aufgaben richtig (${pct}%)`
            : 'Alle Karten durchgesehen'}
          {isLevelCheck
            ? passed
              ? ' · Meilenstein gespeichert!'
              : ' · Ab 80% gilt die Stufe als bestanden. Probier es gerne nochmal!'
            : ' · Lernstand wurde gespeichert.'}
        </p>
        <div className="row-wrap" style={{ justifyContent: 'center', marginTop: 8 }}>
          <button type="button" className="btn-primary" onClick={handleExit}>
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
          <button type="button" className="btn-ghost" onClick={handleExit}>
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

          {ex.breakdown && (
            <div className="ticket-box" style={{ borderLeft: '3px solid var(--sage)' }}>
              <div className="eyebrow" style={{ color: 'var(--sage)' }}>Aufbau (Wort für Wort)</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{ex.breakdown}</div>
            </div>
          )}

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
            <button type="button" className="btn-primary" onClick={() => next()}>
              Verstanden — weiter
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                onMarkKnown?.(ex.srsKey);
                setSkippedKeys((prev) => [...prev, ex.srsKey]);
                next(ex.srsKey);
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
          <button type="button" className="btn-ghost" onClick={handleExit}>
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
              <BookOpenCheck size={12} /> {ex.badge ?? 'Regel lernen'}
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

          {ex.grammarTable && ex.grammarTable.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {ex.grammarTable.map((row) => (
                <div
                  key={row.pronoun}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 10,
                    background: 'var(--surface-2)',
                    fontSize: '0.84rem',
                  }}
                >
                  <div className="muted" style={{ fontSize: '0.74rem' }}>{row.pronoun}</div>
                  <strong>{row.form}</strong>
                  {row.note && (
                    <div className="muted" style={{ fontSize: '0.72rem', marginTop: 2 }}>{row.note}</div>
                  )}
                </div>
              ))}
            </div>
          )}

          {!ex.exampleIt && ex.speakText && (
            <div className="row-wrap">
              <SpeakButton text={ex.speakText} speed="normal" label="Formen anhören" />
              <SpeakButton text={ex.speakText} speed="slow" label="Langsam" />
            </div>
          )}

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

          <button type="button" className="btn-primary" style={{ alignSelf: 'flex-start' }} onClick={() => next()}>
            Verstanden — jetzt üben
          </button>
        </article>
      </div>
    );
  }

  if (ex.kind === 'shadowing') {
    return (
      <div className="stack">
        <div className="space-between">
          <button type="button" className="btn-ghost" onClick={handleExit}>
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
            <span className="badge">{KIND_LABELS[ex.kind]}</span>
          </div>
          <h2 style={{ fontSize: '1.2rem' }}>{ex.promptDe}</h2>
          <ShadowingCard
            key={ex.id}
            sentences={[{ it: ex.answer, de: ex.exampleDe ?? '' }]}
            onSentenceDone={countAnswer}
            onComplete={() => next()}
          />
        </article>
      </div>
    );
  }

  if (ex.writingTask || ex.speakingTask) {
    const checkedCount = speakingChecks.filter(Boolean).length;
    const completeTask = (score: number) => {
      countAnswer(true);
      onCompletePractice(ex.srsKey, score, 3);
      next();
    };
    const skipButton = (
      <button type="button" className="btn-ghost" onClick={() => next()}>
        Heute überspringen
      </button>
    );
    return (
      <div className="stack">
        <div className="space-between">
          <button type="button" className="btn-ghost" onClick={handleExit}>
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
          <div className="space-between" style={{ gap: 8, flexWrap: 'wrap' }}>
            <div className="row-wrap" style={{ gap: 6 }}>
              <span className="badge accent">{ex.level}</span>
              <span className="badge">{KIND_LABELS[ex.kind]}</span>
            </div>
            {skipButton}
          </div>
          <h2 style={{ fontSize: '1.2rem' }}>{ex.promptDe}</h2>
          {(ex.writingTask ?? ex.speakingTask) && (
            <p className="muted" style={{ margin: 0, fontSize: '0.9rem' }}>
              {(ex.writingTask ?? ex.speakingTask)!.promptDe}
            </p>
          )}

          {ex.writingTask && (
            <WritingTaskPanel
              key={ex.id}
              task={ex.writingTask}
              hapticsEnabled={hapticsEnabled}
              saveLabel="Geschafft, weiter"
              savedLabel="Gespeichert ✓"
              onSave={completeTask}
            />
          )}
          {ex.speakingTask && (
            <SpeakingTaskPanel key={ex.id} task={ex.speakingTask} checks={speakingChecks} onChangeChecks={setSpeakingChecks}>
              {checkedCount < 2 && (
                <div className="muted" style={{ fontSize: '0.82rem' }}>Zum Abschließen brauchst du zwei abgehakte Punkte.</div>
              )}
              <button
                type="button"
                className="btn-primary"
                style={{ alignSelf: 'flex-start' }}
                disabled={checkedCount < 2}
                onClick={() => completeTask(checkedCount)}
              >
                Geschafft, weiter
              </button>
            </SpeakingTaskPanel>
          )}
        </article>
      </div>
    );
  }

  const spokenTextVisible =
    ex.kind === 'listening' &&
    (showSpokenText || showTranscript || Boolean(checked) || getTtsBackend() === 'unavailable');
  const useBuilder = Boolean(ex.chunks && ex.chunks.length > 0);
  const useChoices = !useBuilder && Boolean(ex.choices && ex.choices.length > 0);
  const topSpeakText =
    getCardAppearSpeakText(ex) ?? (ex.kind === 'reading_comprehension' ? ex.speakText ?? null : null);
  const feedbackSpeakText = getAnswerFeedbackSpeakText(ex);

  return (
    <div className="stack">
      <div className="space-between">
        <button type="button" className="btn-ghost" onClick={handleExit}>
          <ArrowLeft size={16} />
          <span>{title}</span>
        </button>
        <div style={{ textAlign: 'right' }}>
          <span className="muted" style={{ fontSize: '0.84rem', fontWeight: 700 }}>
            {index + 1} / {activeExercises.length}
          </span>
          {stage !== null && <StageNote stage={stage} subject={getCatchUpLabel(ex.srsKey)} />}
        </div>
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
            {ex.badge ?? KIND_LABELS[ex.kind]}
          </span>
          {isRepeat && <span className="badge crema">Noch einmal</span>}
        </div>

        <h2 style={{ fontSize: '1.2rem' }}>{ex.promptDe}</h2>
        {ex.promptIt && (
          <div style={{ fontSize: '1.06rem', fontWeight: 600, color: 'var(--accent)', lineHeight: 1.45 }}>
            {ex.promptIt}
          </div>
        )}

        {topSpeakText && (
          <div className="row-wrap">
            <SpeakButton text={topSpeakText} speed="normal" label="Anhören" />
            <SpeakButton text={topSpeakText} speed="slow" label="Langsam" />
          </div>
        )}

        {ex.kind === 'listening' && (
          <div className="ticket-box">
            <div className="row-wrap">
              {ex.spokenLines &&
                (playingLines ? (
                  <button type="button" className="btn-secondary" onClick={stopLines}>
                    <Square size={15} /> Stoppen
                  </button>
                ) : (
                  <>
                    <button type="button" className="btn-secondary" onClick={() => playLines('normal')}>
                      <Volume2 size={16} /> Anhören
                    </button>
                    <button type="button" className="btn-secondary" onClick={() => playLines('slow')}>
                      <Volume2 size={15} /> Langsam
                    </button>
                  </>
                ))}
              {!spokenTextVisible && (
                <button type="button" className="btn-ghost" onClick={() => setShowSpokenText(true)}>
                  <Eye size={15} /> Text zeigen
                </button>
              )}
              {spokenTextVisible && showSpokenText && !checked && (
                <button type="button" className="btn-ghost" onClick={() => setShowSpokenText(false)}>
                  <EyeOff size={15} /> Text verbergen
                </button>
              )}
            </div>
            {spokenTextVisible &&
              (ex.spokenLines ?? [{ speaker: '', it: ex.speakText ?? '' }]).map((line, i) => (
                <div key={i} style={{ fontSize: '0.94rem', lineHeight: 1.55 }}>
                  {line.speaker && <strong>{line.speaker}: </strong>}
                  {line.it}
                </div>
              ))}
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
                    onClick={() => {
                      if (autoSpeak) speakItalian(c, ttsSpeed);
                      setBuiltChunks((prev) => [...prev, c]);
                    }}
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

        {ex.ownSentence && (
          <OwnSentencePanel
            key={ex.id}
            exercise={ex}
            accents={ACCENTS}
            nextLabel={index + 1 >= activeExercises.length ? 'Ergebnis ansehen' : 'Weiter'}
            onSettle={(correct) => {
              pendingWrongRef.current = false;
              countAnswer(correct);
            }}
            onPending={() => {
              pendingWrongRef.current = true;
            }}
            onNext={() => next()}
          />
        )}

        {!useChoices && !useBuilder && !ex.ownSentence && (
          <div className="stack">
            <input
              type="text"
              className="text-input"
              placeholder="Antwort auf Italienisch eintippen…"
              value={typed}
              disabled={Boolean(checked || typoQuestion)}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submitTyped();
              }}
            />
            <div className="accent-bar">
              {ACCENTS.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  className="accent-key"
                  disabled={Boolean(checked || typoQuestion)}
                  onClick={() => setTyped((t) => `${t}${ch}`)}
                >
                  {ch}
                </button>
              ))}
            </div>
            {typoQuestion && (
              <TypoPrompt question={typoQuestion} onDecide={settle} />
            )}
            {!checked && !typoQuestion && (
              <button
                type="button"
                className="btn-primary"
                disabled={!typed.trim()}
                onClick={submitTyped}
              >
                Prüfen
              </button>
            )}
          </div>
        )}

        {catchUp && !checked && !typoQuestion && (
          <button type="button" className="btn-secondary" onClick={() => settle(false)}>
            Weiß ich nicht mehr
          </button>
        )}

        {checked && (
          <div className={`feedback-box ${checked.correct ? 'correct' : 'wrong'}`}>
            <strong>{checked.correct ? 'Richtig!' : `Richtige Antwort: ${ex.answer}`}</strong>
            {checked.hint && <span>{checked.hint}</span>}
            <span className="muted">{ex.explanationDe}</span>
            {ex.tip && <span style={{ fontSize: '0.84rem' }}>Tipp: {ex.tip}</span>}
            <div className="row-wrap" style={{ marginTop: 8 }}>
              {feedbackSpeakText && (
                <>
                  <SpeakButton text={feedbackSpeakText} speed="normal" label="Anhören" />
                  <SpeakButton text={feedbackSpeakText} speed="slow" label="Langsam" />
                </>
              )}
              <button type="button" className="btn-primary" onClick={() => next()}>
                {index + 1 >= activeExercises.length ? 'Ergebnis ansehen' : 'Weiter'}
              </button>
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
