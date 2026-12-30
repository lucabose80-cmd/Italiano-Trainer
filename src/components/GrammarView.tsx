import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, RefreshCw, Search } from 'lucide-react';
import { GRAMMAR_BANK } from '../data/grammarBank';
import { getVerbAcceptedForms, getVerbForm, getVerbPersons, VERB_BANK } from '../data/verbBank';
import { CefrLevel, LevelFocus, SrsEntry, TtsSpeed, VerbPronoun, VerbTense } from '../types/italian';
import { evaluateItalianAnswer } from '../utils/italianEvaluator';
import { evaluateTypedAnswer, TypoQuestion } from '../utils/typoCheck';
import { getDrillRequirement } from '../utils/wordKnowledge';
import { NewWordsHint } from './NewWordsHint';
import { TypoPrompt } from './TypoPrompt';
import { scrambleChunks, seededShuffle } from '../utils/shuffle';
import { speakItalian } from '../utils/tts';
import { SpeakButton } from './SpeakButton';

interface GrammarViewProps {
  srs: Record<string, SrsEntry>;
  defaultLevelFocus?: LevelFocus;
  isBeginner?: boolean;
  autoSpeak?: boolean;
  ttsSpeed?: TtsSpeed;
  onRecordAnswer: (srsKey: string, isCorrect: boolean) => void;
}

const PRONOUN_LABELS: Record<VerbPronoun, string> = {
  io: 'io (ich)',
  tu: 'tu (du)',
  lui_lei: 'lui / lei / Lei',
  noi: 'noi (wir)',
  voi: 'voi (ihr)',
  loro: 'loro (sie)',
};

const PRONOUNS: VerbPronoun[] = ['io', 'tu', 'lui_lei', 'noi', 'voi', 'loro'];

const TENSE_LABELS: Record<VerbTense, string> = {
  presente: 'A1: Presente',
  passatoProssimo: 'A2: Passato prossimo',
  imperfetto: 'A2: Imperfetto',
  futuro: 'A2: Futuro semplice',
  condizionale: 'A2: Condizionale presente',
  imperativo: 'A2/B1: Imperativo',
  trapassatoProssimo: 'B1: Trapassato prossimo',
  congiuntivoPresente: 'B1: Congiuntivo presente',
  condizionalePassato: 'B1: Condizionale passato',
  congiuntivoImperfetto: 'B1/B2: Congiuntivo imperfetto',
  passatoRemoto: 'B2: Passato remoto',
};

function getPersonLabel(person: VerbPronoun, tense: VerbTense): string {
  if (tense === 'imperativo' && person === 'lui_lei') return 'Lei (Sie)';
  if (tense === 'congiuntivoPresente' || tense === 'congiuntivoImperfetto') {
    return `che ${PRONOUN_LABELS[person]}`;
  }
  return PRONOUN_LABELS[person];
}

export function GrammarView({
  srs,
  defaultLevelFocus = 'ALL',
  isBeginner = false,
  autoSpeak = true,
  ttsSpeed = 'normal',
  onRecordAnswer,
}: GrammarViewProps) {
  const [tab, setTab] = useState<'rules' | 'verbs'>('rules');
  const [level, setLevel] = useState<'ALL' | CefrLevel>(
    defaultLevelFocus === 'ALL' ? 'ALL' : defaultLevelFocus,
  );
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(GRAMMAR_BANK[0]?.id ?? null);
  const [drillResults, setDrillResults] = useState<Record<string, boolean>>({});
  const [drillPicked, setDrillPicked] = useState<Record<string, string>>({});
  const [drillBuilt, setDrillBuilt] = useState<Record<string, string[]>>({});

  // Verb trainer state
  const [tense, setTense] = useState<VerbTense>('presente');
  const [learnMode, setLearnMode] = useState<boolean>(isBeginner);
  const [verbIdx, setVerbIdx] = useState(0);
  const [pronounIdx, setPronounIdx] = useState(0);
  const [verbTyped, setVerbTyped] = useState('');
  const [verbChecked, setVerbChecked] = useState<{ ok: boolean; hint?: string } | null>(null);
  const [typoQuestion, setTypoQuestion] = useState<TypoQuestion | null>(null);

  const cards = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GRAMMAR_BANK.filter(
      (g) =>
        (level === 'ALL' || g.level === level) &&
        (!q ||
          g.title.toLowerCase().includes(q) ||
          g.summary.toLowerCase().includes(q) ||
          g.formation.toLowerCase().includes(q)),
    );
  }, [level, query]);

  const verbPool = useMemo(() => {
    const usable = VERB_BANK.filter((v) => getVerbPersons(v, tense).length > 0);
    const filtered = level === 'ALL' ? usable : usable.filter((v) => v.level === level);
    return filtered.length > 0 ? filtered : usable;
  }, [level, tense]);

  const currentVerb = verbPool[verbIdx % verbPool.length];
  const currentPersons = getVerbPersons(currentVerb, tense);
  const currentPronoun = currentPersons[pronounIdx % currentPersons.length];

  const expected = {
    label: getPersonLabel(currentPronoun, tense),
    form: getVerbForm(currentVerb, tense, currentPronoun),
  };

  const settleVerb = (ok: boolean, hint?: string) => {
    setTypoQuestion(null);
    setVerbChecked({ ok, hint });
    onRecordAnswer(`verb:${currentVerb.id}:${tense}`, ok);
    if (autoSpeak) {
      speakItalian(expected.form, ttsSpeed);
    }
  };

  const checkVerb = () => {
    if (!verbTyped.trim() || verbChecked || typoQuestion) return;
    const res = evaluateTypedAnswer(verbTyped, getVerbAcceptedForms(currentVerb, expected.form), {
      formMatters: true,
    });
    if (res.ask) setTypoQuestion(res.ask);
    else settleVerb(res.correct, res.hint);
  };

  const nextVerb = () => {
    const nextIdx = verbIdx + 1;
    const nextItem = verbPool[nextIdx % verbPool.length];
    setVerbIdx(nextIdx);
    setPronounIdx((p) => (p + 1 + Math.floor(Math.random() * 4)) % PRONOUNS.length);
    setVerbTyped('');
    setVerbChecked(null);
    setTypoQuestion(null);
    if (autoSpeak && nextItem) {
      speakItalian(nextItem.infinitive, ttsSpeed);
    }
  };

  return (
    <div className="stack">
      <div>
        <span className="eyebrow">Auf Deutsch erklärt · A1 bis B2</span>
        <h1 className="display-title" style={{ fontSize: '1.6rem' }}>
          Grammatik &amp; Verben
        </h1>
      </div>

      <div className="tablist" role="tablist" aria-label="Grammatik-Bereiche">
        <button
          type="button"
          role="tab"
          className="tab-btn"
          aria-selected={tab === 'rules'}
          onClick={() => setTab('rules')}
        >
          Regeln ({cards.length})
        </button>
        <button
          type="button"
          role="tab"
          className="tab-btn"
          aria-selected={tab === 'verbs'}
          onClick={() => setTab('verbs')}
        >
          Verb-Trainer ({verbPool.length})
        </button>
      </div>

      <div className="row-wrap">
        {(['ALL', 'A1', 'A2', 'B1', 'B2'] as const).map((lv) => (
          <button
            key={lv}
            type="button"
            className={`chip ${level === lv ? 'active' : ''}`}
            onClick={() => {
              setLevel(lv);
              setVerbIdx(0);
              setVerbTyped('');
              setVerbChecked(null);
              setTypoQuestion(null);
            }}
          >
            {lv === 'ALL' ? 'Alle' : lv}
          </button>
        ))}
      </div>

      {tab === 'rules' && (
        <div className="stack">
          <div style={{ position: 'relative' }}>
            <Search
              size={16}
              color="var(--ink-muted)"
              style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="search"
              className="text-input"
              style={{ paddingLeft: 36 }}
              placeholder="Regel suchen (z. B. Congiuntivo, Passato, Artikel, Lei)…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {cards.map((card) => {
            const isOpen = openId === card.id;
            return (
              <article key={card.id} className="card stack" style={{ gap: 10 }}>
                <button
                  type="button"
                  className="space-between"
                  style={{
                    border: 'none',
                    background: 'transparent',
                    padding: 0,
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                  onClick={() => setOpenId(isOpen ? null : card.id)}
                >
                  <div>
                    <div className="row-wrap" style={{ gap: 6, marginBottom: 4 }}>
                      <span className="badge accent">{card.level}</span>
                      {card.registerNote && <span className="badge crema">{card.registerNote}</span>}
                    </div>
                    <h2 style={{ fontSize: '1.05rem' }}>{card.title}</h2>
                    <p className="muted" style={{ margin: '2px 0 0', fontSize: '0.84rem' }}>
                      {card.summary}
                    </p>
                  </div>
                  {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>

                {isOpen && (
                  <div className="stack" style={{ paddingTop: 6, borderTop: '1px solid var(--border)' }}>
                    <div className="ticket-box">
                      <div className="eyebrow">Bildung / Muster</div>
                      <strong style={{ fontSize: '0.92rem' }}>{card.formation}</strong>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.92rem', lineHeight: 1.55 }}>{card.ruleDe}</p>

                    {card.table && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                        {card.table.map((row) => (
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
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="stack" style={{ gap: 6 }}>
                      <div className="eyebrow">Beispiele</div>
                      {card.examples.map((ex) => (
                        <div key={ex.it} className="space-between">
                          <div>
                            <div style={{ fontWeight: 600 }}>{ex.it}</div>
                            <div className="muted" style={{ fontSize: '0.82rem' }}>{ex.de}</div>
                          </div>
                          <SpeakButton text={ex.it} compact />
                        </div>
                      ))}
                    </div>

                    <div className="stack" style={{ gap: 8, paddingTop: 6 }}>
                      <div className="eyebrow">Kurz-Übungen</div>
                      {card.drills.map((drill) => {
                        const answered = drillResults[drill.id];
                        return (
                          <div key={drill.id} className="ticket-box">
                            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{drill.promptDe}</div>
                            {drill.sentenceIt && (
                              <div style={{ color: 'var(--accent)', fontWeight: 600 }}>
                                {drill.sentenceIt}
                              </div>
                            )}
                            <NewWordsHint
                              requirement={getDrillRequirement(card, { ...drill, answer: '', choices: undefined })}
                              srs={srs}
                              focus={defaultLevelFocus}
                            />
                            {drill.choices && (
                              <div className="row-wrap">
                                {seededShuffle(drill.choices, drill.id).map((c) => (
                                  <button
                                    key={c}
                                    type="button"
                                    className={`chip ${
                                      answered === undefined
                                        ? ''
                                        : c === drill.answer
                                          ? 'sage'
                                          : c === drillPicked[drill.id]
                                            ? 'wrong'
                                            : ''
                                    }`}
                                    disabled={answered !== undefined}
                                    onClick={() => {
                                      const ok = c.toLowerCase() === drill.answer.toLowerCase();
                                      setDrillPicked((prev) => ({ ...prev, [drill.id]: c }));
                                      setDrillResults((prev) => ({ ...prev, [drill.id]: ok }));
                                      onRecordAnswer(`grammar:${drill.id}`, ok);
                                      if (autoSpeak) {
                                        const text = drill.sentenceIt
                                          ? drill.sentenceIt.replace(/___+/g, drill.answer)
                                          : drill.answer;
                                        speakItalian(text, ttsSpeed);
                                      }
                                    }}
                                  >
                                    {c}
                                  </button>
                                ))}
                              </div>
                            )}
                            {!drill.choices && drill.chunks && drill.chunks.length > 0 && (() => {
                              const built = drillBuilt[drill.id] ?? [];
                              return (
                                <div className="stack" style={{ gap: 6 }}>
                                  <div
                                    className="row-wrap"
                                    style={{
                                      minHeight: 36,
                                      padding: '6px 8px',
                                      borderRadius: 10,
                                      background: 'var(--surface-2)',
                                    }}
                                  >
                                    {built.length === 0 ? (
                                      <span className="muted" style={{ fontSize: '0.8rem' }}>
                                        Bausteine in der richtigen Reihenfolge antippen…
                                      </span>
                                    ) : (
                                      built.map((chunk, i) => (
                                        <button
                                          key={`${chunk}-${i}`}
                                          type="button"
                                          className="chip active"
                                          disabled={answered !== undefined}
                                          onClick={() =>
                                            setDrillBuilt((prev) => ({
                                              ...prev,
                                              [drill.id]: (prev[drill.id] ?? []).filter(
                                                (_, idx) => idx !== i,
                                              ),
                                            }))
                                          }
                                        >
                                          {chunk}
                                        </button>
                                      ))
                                    )}
                                  </div>
                                  <div className="row-wrap">
                                    {scrambleChunks(drill.chunks, drill.id).map((chunk, i) => {
                                      const usedCount = built.filter((b) => b === chunk).length;
                                      const totalCount = drill.chunks!.filter((x) => x === chunk).length;
                                      const disabled = answered !== undefined || usedCount >= totalCount;
                                      return (
                                        <button
                                          key={`${chunk}-pool-${i}`}
                                          type="button"
                                          className="chip"
                                          disabled={disabled}
                                          style={disabled ? { opacity: 0.4 } : undefined}
                                          onClick={() => {
                                            if (autoSpeak) speakItalian(chunk, ttsSpeed);
                                            setDrillBuilt((prev) => ({
                                              ...prev,
                                              [drill.id]: [...(prev[drill.id] ?? []), chunk],
                                            }));
                                          }}
                                        >
                                          {chunk}
                                        </button>
                                      );
                                    })}
                                  </div>
                                  {answered === undefined && (
                                    <div className="row-wrap">
                                      <button
                                        type="button"
                                        className="btn-primary"
                                        style={{ minHeight: 36, fontSize: '0.84rem' }}
                                        disabled={built.length === 0}
                                        onClick={() => {
                                          const evalRes = evaluateItalianAnswer(
                                            built.join(' '),
                                            drill.acceptedAnswers ?? [drill.answer],
                                          );
                                          setDrillResults((prev) => ({
                                            ...prev,
                                            [drill.id]: evalRes.correct,
                                          }));
                                          onRecordAnswer(`grammar:${drill.id}`, evalRes.correct);
                                          if (autoSpeak) speakItalian(drill.answer, ttsSpeed);
                                        }}
                                      >
                                        Prüfen
                                      </button>
                                      <button
                                        type="button"
                                        className="btn-ghost"
                                        style={{ minHeight: 36, fontSize: '0.84rem' }}
                                        onClick={() =>
                                          setDrillBuilt((prev) => ({ ...prev, [drill.id]: [] }))
                                        }
                                      >
                                        Zurücksetzen
                                      </button>
                                    </div>
                                  )}
                                </div>
                              );
                            })()}
                            {answered !== undefined && (
                              <div className="muted" style={{ fontSize: '0.82rem' }}>
                                {answered ? '✓ Richtig! ' : `✗ Lösung: ${drill.answer}. `}
                                {drill.explanationDe}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {tab === 'verbs' && (
        <article className="card stack">
          <div className="space-between" style={{ flexWrap: 'wrap', gap: 8 }}>
            <div className="row-wrap" style={{ gap: 6 }}>
              <span className="badge accent">{currentVerb.level}</span>
              {currentVerb.irregular && <span className="badge crema">Unregelmäßig</span>}
            </div>
            <div className="row-wrap" style={{ gap: 6 }}>
              <button
                type="button"
                className="pill-toggle"
                aria-pressed={learnMode}
                onClick={() => setLearnMode((m) => !m)}
              >
                {learnMode ? 'Lern-Modus (Tabelle an)' : 'Test-Modus (abgedeckt)'}
              </button>
              <button type="button" className="btn-ghost" onClick={nextVerb}>
                <RefreshCw size={15} /> Nächstes
              </button>
            </div>
          </div>

          <select
            className="text-input"
            aria-label="Zeitform wählen"
            value={tense}
            onChange={(e) => {
              setTense(e.target.value as VerbTense);
              setVerbTyped('');
              setVerbChecked(null);
              setTypoQuestion(null);
            }}
          >
            {(Object.keys(TENSE_LABELS) as VerbTense[]).map((t) => (
              <option key={t} value={t}>{TENSE_LABELS[t]}</option>
            ))}
          </select>

          <div>
            <div className="row-wrap" style={{ alignItems: 'center', gap: 8 }}>
              <h2 style={{ fontSize: '1.35rem', margin: 0 }}>
                {currentVerb.infinitive} <span className="muted">({currentVerb.meaningDe})</span>
              </h2>
              <SpeakButton text={currentVerb.infinitive} compact />
            </div>
            <p className="muted" style={{ margin: '4px 0 0' }}>
              Konjugiere für: <strong style={{ color: 'var(--ink)' }}>{expected.label}</strong>
            </p>
          </div>

          <input
            type="text"
            className="text-input"
            placeholder="Antwort eintippen…"
            value={verbTyped}
            disabled={Boolean(verbChecked || typoQuestion)}
            onChange={(e) => setVerbTyped(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && verbTyped.trim()) checkVerb();
            }}
          />

          {typoQuestion ? (
            <TypoPrompt question={typoQuestion} onDecide={settleVerb} />
          ) : !verbChecked ? (
            <button
              type="button"
              className="btn-primary"
              disabled={!verbTyped.trim()}
              onClick={checkVerb}
              style={{ alignSelf: 'flex-start' }}
            >
              Prüfen
            </button>
          ) : (
            <div className={`feedback-box ${verbChecked.ok ? 'correct' : 'wrong'}`}>
              <strong>
                {verbChecked.ok ? `Perfetto! ${expected.form}` : `Richtig ist: ${expected.form}`}
              </strong>
              {verbChecked.hint && <span>{verbChecked.hint}</span>}
              <div className="muted" style={{ fontSize: '0.84rem' }}>
                Beispiel: {currentVerb.exampleIt} — {currentVerb.exampleDe}
              </div>
              <div className="row-wrap" style={{ marginTop: 4 }}>
                <SpeakButton text={currentVerb.exampleIt} speed="normal" label="Beispiel anhören" />
                <button type="button" className="btn-primary" onClick={nextVerb}>
                  Nächstes Verb
                </button>
              </div>
            </div>
          )}

          {(learnMode || verbChecked) && (
            <div className="stack" style={{ gap: 8 }}>
              <div className="eyebrow">{TENSE_LABELS[tense].replace(/^.*: /, '')}: alle Personen</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 6 }}>
                {currentPersons.map((p) => (
                  <div
                    key={p}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 10,
                      background: 'var(--surface-2)',
                      fontSize: '0.82rem',
                      border: p === currentPronoun ? '1px solid var(--accent)' : '1px solid transparent',
                    }}
                  >
                    <div className="muted" style={{ fontSize: '0.72rem' }}>{getPersonLabel(p, tense).replace(/ \(.*\)$/, '')}</div>
                    <strong>{getVerbForm(currentVerb, tense, p)}</strong>
                  </div>
                ))}
              </div>
              <p className="ticket-box" style={{ display: 'block', margin: 0, fontSize: '0.82rem', lineHeight: 1.6 }}>
                <strong>Alle Zeiten im Überblick (io):</strong>{' '}
                Pres.: <em>{currentVerb.presente.io}</em> ·{' '}
                Pass. pross.: <em>{currentVerb.passatoProssimo.ioForm}</em> ·{' '}
                Imperf.: <em>{currentVerb.imperfetto.io}</em> ·{' '}
                Futuro: <em>{currentVerb.futuro.io}</em> ·{' '}
                Condiz.: <em>{currentVerb.condizionale.io}</em> ·{' '}
                Gerundio: <em>{currentVerb.gerundio}</em> ·{' '}
                Cong. pres.: <em>{currentVerb.congiuntivoPresente.io}</em> ·{' '}
                Cong. imp.: <em>{currentVerb.congiuntivoImperfetto.io}</em> ·{' '}
                Pass. rem.: <em>{currentVerb.passatoRemoto.io}</em>
              </p>
            </div>
          )}
        </article>
      )}
    </div>
  );
}
