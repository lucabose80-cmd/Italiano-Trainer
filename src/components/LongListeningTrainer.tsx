import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, ChevronRight, Eye, EyeOff, RotateCcw, Sparkles, Square, Volume2 } from 'lucide-react';
import { LONG_LISTENING_BANK, type LongListeningExercise } from '../data/longListeningBank';
import { LevelFocus, ReadingPassageProgress, TtsSpeed } from '../types/italian';
import { createListeningTask } from '../utils/examEngine';
import { nextFromHistory } from '../utils/examStorage';
import { triggerHaptic } from '../utils/haptics';
import { seededShuffle } from '../utils/shuffle';
import { speakItalianDialogue, stopSpeaking } from '../utils/tts';

interface LongListeningTrainerProps {
  defaultLevelFocus: LevelFocus;
  readingProgress: Record<string, ReadingPassageProgress>;
  hapticsEnabled: boolean;
  onRecordAnswer: (srsKey: string, isCorrect: boolean) => void;
  onCompleteListening: (key: string, score: number, total: number) => void;
}

const LEVEL_FILTERS = ['ALL', 'A1', 'A2', 'B1'] as const;
type ListeningLevel = (typeof LEVEL_FILTERS)[number];

export function LongListeningTrainer({
  defaultLevelFocus,
  readingProgress,
  hapticsEnabled,
  onRecordAnswer,
  onCompleteListening,
}: LongListeningTrainerProps) {
  const [level, setLevel] = useState<ListeningLevel>(defaultLevelFocus === 'B2' ? 'B1' : defaultLevelFocus);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [generated, setGenerated] = useState<LongListeningExercise | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showTranscript, setShowTranscript] = useState(false);
  const [playing, setPlaying] = useState(false);

  // Das Ende einer gestoppten Ausgabe kann verspätet kommen und darf die nächste nicht beenden.
  const playRun = useRef(0);

  useEffect(() => () => stopSpeaking(), []);

  const pool = useMemo(
    () => (level === 'ALL' ? LONG_LISTENING_BANK : LONG_LISTENING_BANK.filter((i) => i.level === level)),
    [level],
  );
  const currentIdx = Math.max(0, pool.findIndex((i) => i.id === selectedId));
  const item = generated ?? pool[currentIdx];
  const progressKey = `listen:${item.id}`;
  const saved = readingProgress[progressKey];
  const total = item.questions.length;
  const finished = Object.keys(answers).length === total;
  const score = item.questions.filter((q, i) => answers[i] === q.answer).length;

  const stop = () => {
    playRun.current += 1;
    stopSpeaking();
    setPlaying(false);
  };

  const play = (speed: TtsSpeed) => {
    playRun.current += 1;
    const run = playRun.current;
    setPlaying(true);
    speakItalianDialogue(item.lines, speed, () => {
      if (run === playRun.current) setPlaying(false);
    });
  };

  const selectItem = (id: string | null) => {
    stop();
    setGenerated(null);
    setSelectedId(id);
    setAnswers({});
    setShowTranscript(false);
  };

  const generateFresh = () => {
    selectItem(selectedId);
    setGenerated(nextFromHistory((history) => createListeningTask(level === 'ALL' ? 'A2' : level, history)));
  };

  // „Nochmal“ bleibt beim selben Text, auch wenn er neu erzeugt wurde.
  const retry = () => {
    stop();
    setAnswers({});
    setShowTranscript(false);
  };

  const pick = (index: number, choice: string) => {
    if (answers[index]) return;
    const ok = choice === item.questions[index].answer;
    const next = { ...answers, [index]: choice };
    setAnswers(next);
    triggerHaptic(ok ? 'success' : 'error', hapticsEnabled);
    onRecordAnswer(`${progressKey}:${index + 1}`, ok);
    if (Object.keys(next).length === total) {
      onCompleteListening(progressKey, item.questions.filter((q, i) => next[i] === q.answer).length, total);
    }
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
              selectItem(null);
            }}
          >
            {lv === 'ALL' ? 'Alle' : lv}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
        {pool.map((p, idx) => {
          const rp = readingProgress[`listen:${p.id}`];
          return (
            <button
              key={p.id}
              type="button"
              className={`chip ${!generated && p.id === item.id ? 'active' : rp?.passed ? 'sage' : ''}`}
              style={{ whiteSpace: 'nowrap' }}
              onClick={() => selectItem(p.id)}
            >
              Hörtext {idx + 1}
              {rp ? ` · ${rp.passed ? '✓ ' : ''}${rp.bestScore}/${rp.total}` : ''}
            </button>
          );
        })}
      </div>

      <button type="button" className="btn-secondary" style={{ alignSelf: 'flex-start' }} onClick={generateFresh}>
        <Sparkles size={15} /> Neuer Hörtext
      </button>

      <article className="card stack">
        <div>
          <div className="row-wrap" style={{ gap: 6, marginBottom: 4 }}>
            <span className="badge accent">{item.level}</span>
            <span className="badge crema">Prüfungslänge</span>
            {saved?.passed && (
              <span className="badge sage">
                <CheckCircle2 size={12} /> Bestanden ({saved.bestScore}/{saved.total})
              </span>
            )}
          </div>
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{item.titleDe}</h2>
          <p className="muted" style={{ margin: '4px 0 0', fontSize: '0.88rem' }}>
            {item.situationDe} In der Prüfung hörst du den Text zweimal. Lies zuerst die Fragen.
          </p>
        </div>

        <div className="ticket-box" style={{ gap: 12 }}>
          <div className="row-wrap">
            {playing ? (
              <button type="button" className="btn-primary" onClick={stop}>
                <Square size={15} /> Stoppen
              </button>
            ) : (
              <>
                <button type="button" className="btn-primary" onClick={() => play('normal')}>
                  <Volume2 size={16} /> Anhören
                </button>
                <button type="button" className="btn-secondary" onClick={() => play('slow')}>
                  <Volume2 size={15} /> Langsam
                </button>
              </>
            )}
            <button type="button" className="btn-ghost" onClick={() => setShowTranscript((v) => !v)}>
              {showTranscript ? <EyeOff size={15} /> : <Eye size={15} />}
              <span>{showTranscript ? 'Text verbergen' : 'Text zeigen'}</span>
            </button>
          </div>
          {showTranscript && (
            <div className="stack" style={{ gap: 6, fontSize: '0.94rem', lineHeight: 1.55 }}>
              {item.lines.map((l, i) => (
                <div key={i}>
                  <strong>{l.speaker}:</strong> {l.it}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="stack" style={{ gap: 10 }}>
          {item.questions.map((q, qi) => {
            const picked = answers[qi];
            const isStatement = q.choices.length === 2;
            const choices = isStatement ? q.choices : seededShuffle(q.choices, `${item.id}-${qi}`);
            return (
              <div key={q.questionDe} className="ticket-box">
                <strong style={{ fontSize: '0.92rem' }}>
                  {qi + 1}. {q.questionDe}
                </strong>
                <div className="row-wrap">
                  {choices.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`chip ${picked ? (c === q.answer ? 'sage' : c === picked ? 'wrong' : '') : ''}`}
                      style={{ textAlign: 'left' }}
                      disabled={Boolean(picked)}
                      onClick={() => pick(qi, c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                {picked && (
                  <div className="muted" style={{ fontSize: '0.82rem' }}>
                    {picked === q.answer ? '✓ Richtig! ' : `✗ Richtig wäre: ${q.answer}. `}
                    {q.explanationDe}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {finished && (
          <div className="ticket-box" style={{ gap: 10 }}>
            <strong>
              {score} von {total} richtig.{' '}
              {score / total >= 0.66 ? 'Gut verstanden!' : 'Hör den Text am besten noch einmal mit Text.'}
            </strong>
            <div className="row-wrap">
              <button type="button" className="btn-secondary" onClick={retry}>
                <RotateCcw size={15} /> Nochmal
              </button>
              <button type="button" className="btn-primary" onClick={() => (generated ? generateFresh() : selectItem(pool[(currentIdx + 1) % pool.length].id))}>
                Nächster Hörtext <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
