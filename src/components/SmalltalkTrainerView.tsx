import { useEffect, useState } from 'react';
import { DIALOGUE_BANK } from '../data/dialogueBank';
import { CoreCefrLevel, LevelFocus, SrsEntry, TtsSpeed } from '../types/italian';
import { evaluateItalianAnswer } from '../utils/italianEvaluator';
import { evaluateTypedAnswer, TypoQuestion } from '../utils/typoCheck';
import { NewWordsHint } from './NewWordsHint';
import { TypoPrompt } from './TypoPrompt';
import { scrambleChunks, seededShuffle } from '../utils/shuffle';
import { speakItalian, stopSpeaking } from '../utils/tts';
import { SpeakButton } from './SpeakButton';

interface SmalltalkTrainerViewProps {
  srs: Record<string, SrsEntry>;
  defaultLevelFocus?: LevelFocus;
  autoSpeak?: boolean;
  ttsSpeed?: TtsSpeed;
  onRecordAnswer: (srsKey: string, isCorrect: boolean) => void;
}

type FilterTrack = 'all' | 'smalltalk' | 'alltag';
type ReplyMode = 'choice' | 'builder' | 'type';

export function SmalltalkTrainerView({
  srs,
  defaultLevelFocus = 'ALL',
  autoSpeak = true,
  ttsSpeed = 'normal',
  onRecordAnswer,
}: SmalltalkTrainerViewProps) {
  const [levelFilter, setLevelFilter] = useState<'ALL' | CoreCefrLevel>(
    defaultLevelFocus === 'ALL' ? 'ALL' : defaultLevelFocus,
  );
  const [filter, setFilter] = useState<FilterTrack>('all');
  const [mode, setMode] = useState<ReplyMode>('choice');
  const [idx, setIdx] = useState(0);
  const [built, setBuilt] = useState<string[]>([]);
  const [typed, setTyped] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const [checked, setChecked] = useState<{ ok: boolean; hint?: string } | null>(null);
  const [typoQuestion, setTypoQuestion] = useState<TypoQuestion | null>(null);

  const list = DIALOGUE_BANK.filter(
    (d) =>
      (levelFilter === 'ALL' || d.level === levelFilter) &&
      (filter === 'all' || d.track === filter),
  );
  const pool = list.length > 0 ? list : DIALOGUE_BANK;
  const scenario = pool[idx % pool.length];
  const choices = seededShuffle([scenario.bestReplyIt, ...scenario.distractors], scenario.id);

  useEffect(() => {
    if (autoSpeak && scenario?.speakerLineIt) {
      speakItalian(scenario.speakerLineIt, ttsSpeed);
    }
    return () => {
      stopSpeaking();
    };
  }, [autoSpeak, scenario?.id, scenario?.speakerLineIt, ttsSpeed]);

  const settle = (ok: boolean, hint?: string) => {
    if (checked) return;
    setTypoQuestion(null);
    setChecked({ ok, hint });
    onRecordAnswer(`dlg:${scenario.id}`, ok);
    if (autoSpeak) {
      speakItalian(scenario.bestReplyIt, ttsSpeed);
    }
  };

  const submit = (answer: string) => {
    const res = evaluateItalianAnswer(answer, scenario.acceptedReplies);
    settle(res.correct, res.accentWarning);
  };

  const submitTyped = () => {
    if (checked || typoQuestion || !typed.trim()) return;
    const res = evaluateTypedAnswer(typed, scenario.acceptedReplies);
    if (res.ask) setTypoQuestion(res.ask);
    else settle(res.correct, res.hint);
  };

  const next = () => {
    setIdx((i) => i + 1);
    setBuilt([]);
    setTyped('');
    setChecked(null);
    setTypoQuestion(null);
  };

  return (
    <div className="stack">
      <div className="space-between" style={{ flexWrap: 'wrap', gap: 8 }}>
        <div className="row-wrap">
          {(['ALL', 'A1', 'A2', 'B1', 'B2'] as const).map((lv) => (
            <button
              key={lv}
              type="button"
              className={`chip ${levelFilter === lv ? 'active' : ''}`}
              onClick={() => {
                setLevelFilter(lv);
                setIdx(0);
                setBuilt([]);
                setTyped('');
                setChecked(null);
                setTypoQuestion(null);
              }}
            >
              {lv === 'ALL' ? 'Alle Stufen' : lv}
            </button>
          ))}
          {([
            ['all', 'Alle Themen'],
            ['smalltalk', 'Smalltalk'],
            ['alltag', 'Alltag'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`chip ${filter === id ? 'active' : ''}`}
              onClick={() => {
                setFilter(id);
                setIdx(0);
                setBuilt([]);
                setTyped('');
                setChecked(null);
                setTypoQuestion(null);
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="segmented">
          {([
            ['choice', 'Auswahl'],
            ['builder', 'Puzzle'],
            ['type', 'Tippen'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={mode === id ? 'active' : ''}
              onClick={() => {
                setMode(id);
                setBuilt([]);
                setTyped('');
                setChecked(null);
                setTypoQuestion(null);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <article className="card stack">
        <div className="row-wrap">
          <span className="badge accent">{scenario.level}</span>
          <span className="badge crema">
            {scenario.register === 'lei' ? 'Lei (Sie-Form)' : 'tu (Du-Form)'}
          </span>
          <span className="muted" style={{ fontSize: '0.8rem' }}>
            {scenario.title} ({(idx % pool.length) + 1}/{pool.length})
          </span>
        </div>
        <p className="muted" style={{ margin: 0, fontSize: '0.88rem' }}>{scenario.contextDe}</p>

        <div className="ticket-box">
          <div style={{ fontSize: '1.08rem', fontWeight: 700 }}>{scenario.speakerLineIt}</div>
          <div className="muted" style={{ fontSize: '0.85rem' }}>{scenario.speakerLineDe}</div>
          <div className="row-wrap" style={{ marginTop: 4 }}>
            <SpeakButton text={scenario.speakerLineIt} speed="normal" label="Anhören" />
            <SpeakButton text={scenario.speakerLineIt} speed="slow" label="Langsam" />
          </div>
        </div>

        <NewWordsHint
          requirement={{ texts: [scenario.speakerLineIt, ...choices], level: scenario.level }}
          srs={srs}
          focus={defaultLevelFocus}
        />

        {mode === 'choice' && (
          <div className="choice-list">
            {choices.map((c) => {
              let cls = 'choice-btn';
              if (checked && c === scenario.bestReplyIt) cls += ' correct';
              else if (checked && c === picked) cls += ' wrong';
              return (
                <button
                  key={c}
                  type="button"
                  className={cls}
                  disabled={Boolean(checked)}
                  onClick={() => {
                    setPicked(c);
                    submit(c);
                  }}
                >
                  {c}
                </button>
              );
            })}
          </div>
        )}

        {mode === 'builder' && (
          <div className="stack">
            <div className="ticket-box" style={{ minHeight: 52 }}>
              <div className="row-wrap">
                {built.length === 0 ? (
                  <span className="muted" style={{ fontSize: '0.86rem' }}>
                    Baue die passende Antwort zusammen…
                  </span>
                ) : (
                  built.map((chunk, i) => (
                    <button
                      key={`${chunk}-${i}`}
                      type="button"
                      className="chip active"
                      onClick={() => !checked && setBuilt((b) => b.filter((_, j) => j !== i))}
                    >
                      {chunk}
                    </button>
                  ))
                )}
              </div>
            </div>
            <div className="row-wrap">
              {scrambleChunks(scenario.chunks, scenario.id).map((chunk) => (
                <button
                  key={chunk}
                  type="button"
                  className="chip"
                  disabled={Boolean(checked) || built.includes(chunk)}
                  style={built.includes(chunk) ? { opacity: 0.4 } : undefined}
                  onClick={() => {
                    if (autoSpeak) speakItalian(chunk, ttsSpeed);
                    setBuilt((b) => [...b, chunk]);
                  }}
                >
                  {chunk}
                </button>
              ))}
            </div>
            {!checked && (
              <button
                type="button"
                className="btn-primary"
                disabled={built.length === 0}
                onClick={() => submit(built.join(' '))}
              >
                Antwort prüfen
              </button>
            )}
          </div>
        )}

        {mode === 'type' && (
          <div className="stack">
            <input
              type="text"
              className="text-input"
              placeholder="Schreibe deine Antwort auf Italienisch…"
              value={typed}
              disabled={Boolean(checked || typoQuestion)}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submitTyped();
              }}
            />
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
                Antwort prüfen
              </button>
            )}
          </div>
        )}

        {checked && (
          <div className={`feedback-box ${checked.ok ? 'correct' : 'wrong'}`}>
            <strong>{checked.ok ? 'Super reagiert!' : 'Beste Antwort:'}</strong>
            <span>{scenario.bestReplyIt}</span>
            <span className="muted">{scenario.bestReplyDe}</span>
            {checked.hint && <span>{checked.hint}</span>}
            <span style={{ fontSize: '0.84rem' }}>Tipp: {scenario.tipDe}</span>
            <div className="row-wrap" style={{ marginTop: 6 }}>
              <SpeakButton text={scenario.bestReplyIt} speed="normal" label="Antwort anhören" />
              <button type="button" className="btn-primary" onClick={next}>
                Nächste Situation
              </button>
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
