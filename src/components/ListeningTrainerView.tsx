import { useMemo, useState } from 'react';
import { CheckCircle2, ChevronRight, Eye, EyeOff, Sparkles, Volume2 } from 'lucide-react';
import { ITALIAN_LISTENING_BANK, ItalianListeningExercise } from '../data/listeningBank';
import { CefrLevel, LevelFocus, ReadingPassageProgress, SrsEntry } from '../types/italian';
import {
  assessItalianTextFit,
  getRecommendedItalianLevel,
  TextFitTier,
} from '../utils/comprehensibleInput';
import { triggerHaptic } from '../utils/haptics';
import { generateDifferent, generateItalianListening } from '../utils/practiceGenerators';
import { pickShadowingSentences } from '../utils/shadowing';
import { seededShuffle } from '../utils/shuffle';
import { speakItalian, stopSpeaking } from '../utils/tts';
import { LongListeningTrainer } from './LongListeningTrainer';
import { ShadowingCard } from './ShadowingCard';

interface ListeningTrainerViewProps {
  defaultLevelFocus: LevelFocus;
  srs: Record<string, SrsEntry>;
  readingProgress: Record<string, ReadingPassageProgress>;
  hapticsEnabled: boolean;
  onRecordAnswer: (srsKey: string, isCorrect: boolean) => void;
  onCompleteListening: (key: string, score: number, total: number) => void;
}

const SHADOWING_ROUND = 6;

const FIT_ORDER: Record<TextFitTier, number> = { fit: 0, stretch: 1, hard: 2 };

const FIT_BADGE_CLASS: Record<TextFitTier, string> = {
  fit: 'badge sage',
  stretch: 'badge crema',
  hard: 'badge accent',
};

export function ListeningTrainerView({
  defaultLevelFocus,
  srs,
  readingProgress,
  hapticsEnabled,
  onRecordAnswer,
  onCompleteListening,
}: ListeningTrainerViewProps) {
  const [level, setLevel] = useState<'ALL' | CefrLevel>(
    defaultLevelFocus,
  );
  const [mode, setMode] = useState<'short' | 'long' | 'shadowing'>('short');
  const [round, setRound] = useState(0);
  const [roundDone, setRoundDone] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [generatedItem, setGeneratedItem] = useState<ItalianListeningExercise | null>(null);
  const [genSeed, setGenSeed] = useState(1);
  const [picked, setPicked] = useState<string | null>(null);
  const [showTranscript, setShowTranscript] = useState(false);

  const recommendedLevel = useMemo(
    () => getRecommendedItalianLevel(srs, defaultLevelFocus),
    [srs, defaultLevelFocus],
  );

  const pool = useMemo(() => {
    const base =
      level === 'ALL'
        ? ITALIAN_LISTENING_BANK
        : ITALIAN_LISTENING_BANK.filter((i) => i.level === level);
    return base
      .map((i, idx) => ({
        i,
        idx,
        rank: FIT_ORDER[assessItalianTextFit(i.level, srs, defaultLevelFocus).tier],
      }))
      .sort((a, b) => a.rank - b.rank || a.idx - b.idx)
      .map((entry) => entry.i);
  }, [level, srs, defaultLevelFocus]);

  // Antworten ändern den Lernstand; die Sätze bleiben bis zur nächsten Runde dieselben.
  const sentences = useMemo(
    () => (mode === 'shadowing' ? pickShadowingSentences(srs, level, SHADOWING_ROUND) : []),
    [mode, level, round],
  );

  const currentIdx = Math.max(0, pool.findIndex((i) => i.id === selectedId));
  const item = generatedItem ?? pool[currentIdx] ?? pool[0];
  const fit = useMemo(
    () => assessItalianTextFit(item.level, srs, defaultLevelFocus),
    [item.level, srs, defaultLevelFocus],
  );
  const choices = useMemo(() => seededShuffle(item.choices, item.id), [item]);
  const progressKey = `listen:${item.id}`;
  const isDone = Boolean(readingProgress[progressKey]?.passed);
  const isCorrect = picked === item.answer;

  const selectItem = (id: string) => {
    setGeneratedItem(null);
    setSelectedId(id);
    setPicked(null);
    setShowTranscript(false);
  };

  const generateFresh = () => {
    const target: CefrLevel = level === 'ALL' ? recommendedLevel : level;
    setGeneratedItem((prev) =>
      generateDifferent((seed) => generateItalianListening(target, seed), Date.now() + genSeed, (x) => x.spokenIt, prev),
    );
    setGenSeed((s) => s + 1);
    setPicked(null);
    setShowTranscript(false);
  };

  const handleNext = () => {
    if (generatedItem) {
      generateFresh();
      return;
    }
    const next = pool[(currentIdx + 1) % pool.length];
    if (next) selectItem(next.id);
  };

  const handlePick = (choice: string) => {
    if (picked) return;
    const ok = choice === item.answer;
    setPicked(choice);
    setShowTranscript(true);
    triggerHaptic(ok ? 'success' : 'error', hapticsEnabled);
    onRecordAnswer(progressKey, ok);
    onCompleteListening(progressKey, ok ? 1 : 0, 1);
  };

  const modeSwitch = (
    <div className="row-wrap" role="group" aria-label="Art der Hörübung">
      {(['short', 'long', 'shadowing'] as const).map((m) => (
        <button
          key={m}
          type="button"
          className={`chip ${mode === m ? 'active' : ''}`}
          aria-pressed={mode === m}
          onClick={() => {
            stopSpeaking();
            setMode(m);
            setRoundDone(false);
          }}
        >
          {m === 'short' ? 'Kurze Texte' : m === 'long' ? 'Prüfungslänge' : 'Nachsprechen'}
        </button>
      ))}
    </div>
  );

  if (mode === 'long') {
    return (
      <div className="stack">
        {modeSwitch}
        <LongListeningTrainer
          defaultLevelFocus={defaultLevelFocus}
          readingProgress={readingProgress}
          hapticsEnabled={hapticsEnabled}
          onRecordAnswer={onRecordAnswer}
          onCompleteListening={onCompleteListening}
        />
      </div>
    );
  }

  const levelSwitch = (
    <div className="row-wrap">
      {(['ALL', 'A1', 'A2', 'B1', 'B2'] as const).map((lv) => (
        <button
          key={lv}
          type="button"
          className={`chip ${level === lv ? 'active' : ''}`}
          onClick={() => {
            setLevel(lv);
            setGeneratedItem(null);
            setSelectedId(null);
            setPicked(null);
            setShowTranscript(false);
            setRoundDone(false);
          }}
        >
          {lv === 'ALL' ? 'Alle' : lv}
        </button>
      ))}
    </div>
  );

  if (mode === 'shadowing') {
    return (
      <div className="stack">
        {modeSwitch}
        {levelSwitch}
        <article className="card stack">
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Sätze nachsprechen</h2>
          {sentences.length === 0 ? (
            <p className="muted" style={{ margin: 0 }}>
              Hier kommen Sätze mit Wörtern, die du schon gelernt hast. Mach zuerst eine Lektion oder wähle eine andere Stufe.
            </p>
          ) : roundDone ? (
            <>
              <p style={{ margin: 0 }}>Runde geschafft! Laut mitsprechen trainiert Aussprache und Hören zugleich.</p>
              <button
                type="button"
                className="btn-primary"
                style={{ alignSelf: 'flex-start' }}
                onClick={() => {
                  setRound((r) => r + 1);
                  setRoundDone(false);
                }}
              >
                Neue Sätze <ChevronRight size={16} />
              </button>
            </>
          ) : (
            <ShadowingCard
              key={`${level}-${round}`}
              sentences={sentences}
              onSentenceDone={(ok) => onRecordAnswer('shadow:gen-round', ok)}
              onComplete={() => setRoundDone(true)}
            />
          )}
        </article>
      </div>
    );
  }

  return (
    <div className="stack">
      {modeSwitch}
      <div className="row-wrap" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        {levelSwitch}
        <button type="button" className="btn-secondary" style={{ padding: '6px 11px', fontSize: '0.78rem' }} onClick={generateFresh}>
          <Sparkles size={13} /> Neu generieren
        </button>
      </div>

      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
        {pool.map((p, idx) => {
          const done = Boolean(readingProgress[`listen:${p.id}`]?.passed);
          const active = !generatedItem && p.id === item.id;
          return (
            <button
              key={p.id}
              type="button"
              className={`chip ${active ? 'active' : done ? 'sage' : ''}`}
              style={{ whiteSpace: 'nowrap' }}
              onClick={() => selectItem(p.id)}
            >
              {idx + 1} {done ? '✓' : ''}
            </button>
          );
        })}
      </div>

      <article className="card stack">
        <div>
          <div className="row-wrap" style={{ gap: 6, marginBottom: 4 }}>
            <span className="badge accent">{item.level}</span>
            <span
              className={FIT_BADGE_CLASS[fit.tier]}
            >
              {fit.labelDe}
            </span>
            <span className="muted" style={{ fontSize: '0.78rem' }}>{item.situationDe}</span>
            {isDone && (
              <span className="badge sage">
                <CheckCircle2 size={12} /> Gelöst
              </span>
            )}
          </div>
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{item.titleDe}</h2>
        </div>

        <div className="ticket-box" style={{ gap: 12 }}>
          <strong style={{ fontSize: '1rem' }}>{item.questionDe}</strong>
          <div className="row-wrap">
            <button
              type="button"
              className="btn-primary"
              onClick={() => speakItalian(item.spokenIt, 'normal')}
            >
              <Volume2 size={16} /> Anhören
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => speakItalian(item.spokenIt, 'slow')}
            >
              <Volume2 size={15} /> Langsam
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setShowTranscript((v) => !v)}
            >
              {showTranscript ? <EyeOff size={15} /> : <Eye size={15} />}
              <span>{showTranscript ? 'Text verbergen' : 'Text zeigen'}</span>
            </button>
          </div>
          {showTranscript && (
            <div className="muted" style={{ fontSize: '0.94rem', lineHeight: 1.55, paddingTop: 6, borderTop: '1px solid var(--border, rgba(128,128,128,0.18))' }}>
              {item.spokenIt}
            </div>
          )}
        </div>

        <div className="stack" style={{ gap: 8 }}>
          {choices.map((c) => (
            <button
              key={c}
              type="button"
              className={`chip ${picked ? (c === item.answer ? 'sage' : c === picked ? 'wrong' : '') : ''}`}
              style={{ textAlign: 'left', padding: '11px 14px' }}
              disabled={Boolean(picked)}
              onClick={() => handlePick(c)}
            >
              {c}
            </button>
          ))}
        </div>

        {picked && (
          <div className="space-between" style={{ gap: 10, flexWrap: 'wrap' }}>
            <div style={{ fontSize: '0.86rem' }}>
              <strong style={{ color: isCorrect ? 'var(--sage, #16a34a)' : 'var(--accent)' }}>
                {isCorrect ? '✓ Richtig! ' : `✗ Richtig wäre: ${item.answer}. `}
              </strong>
              <span className="muted">{item.explanationDe}</span>
            </div>
            <button type="button" className="btn-primary" onClick={handleNext}>
              <span>Nächste</span> <ChevronRight size={16} />
            </button>
          </div>
        )}
      </article>
    </div>
  );
}
