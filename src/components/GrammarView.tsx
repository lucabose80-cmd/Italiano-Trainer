import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, RefreshCw } from 'lucide-react';
import { GRAMMAR_BANK } from '../data/grammarBank';
import { VERB_BANK } from '../data/verbBank';
import { CoreCefrLevel, LevelFocus, VerbPronoun } from '../types/italian';
import { evaluateItalianAnswer } from '../utils/italianEvaluator';
import { SpeakButton } from './SpeakButton';

interface GrammarViewProps {
  defaultLevelFocus?: LevelFocus;
  onRecordAnswer: (srsKey: string, isCorrect: boolean) => void;
}

const PRONOUN_LABELS: Record<VerbPronoun, string> = {
  io: 'io (ich)',
  tu: 'tu (du)',
  lui_lei: 'lui / lei / Lei (er/sie/Sie)',
  noi: 'noi (wir)',
  voi: 'voi (ihr)',
  loro: 'loro (sie)',
};

const PRONOUNS: VerbPronoun[] = ['io', 'tu', 'lui_lei', 'noi', 'voi', 'loro'];

export function GrammarView({
  defaultLevelFocus = 'A1_A2',
  onRecordAnswer,
}: GrammarViewProps) {
  const [tab, setTab] = useState<'rules' | 'verbs'>('rules');
  const [level, setLevel] = useState<'ALL' | CoreCefrLevel>(
    defaultLevelFocus === 'A1' ? 'A1' : defaultLevelFocus === 'A2' ? 'A2' : 'ALL',
  );
  const [openId, setOpenId] = useState<string | null>(GRAMMAR_BANK[0]?.id ?? null);
  const [drillResults, setDrillResults] = useState<Record<string, boolean>>({});

  // Verb trainer state
  const [verbIdx, setVerbIdx] = useState(0);
  const [pronounIdx, setPronounIdx] = useState(0);
  const [verbTyped, setVerbTyped] = useState('');
  const [verbChecked, setVerbChecked] = useState<{ ok: boolean; hint?: string } | null>(null);

  const cards = useMemo(
    () => (level === 'ALL' ? GRAMMAR_BANK : GRAMMAR_BANK.filter((g) => g.level === level)),
    [level],
  );
  const verbPool = useMemo(() => {
    const filtered = level === 'ALL' ? VERB_BANK : VERB_BANK.filter((v) => v.level === level);
    return filtered.length > 0 ? filtered : VERB_BANK;
  }, [level]);

  const currentVerb = verbPool[verbIdx % verbPool.length];
  const currentPronoun = PRONOUNS[pronounIdx % PRONOUNS.length];
  const expectedVerbForm = currentVerb.presente[currentPronoun];

  const checkVerb = () => {
    if (!verbTyped.trim() || verbChecked) return;
    const res = evaluateItalianAnswer(verbTyped, [expectedVerbForm]);
    setVerbChecked({ ok: res.correct, hint: res.accentWarning });
    onRecordAnswer(`verb:${currentVerb.id}`, res.correct);
  };

  const nextVerb = () => {
    setVerbIdx((i) => i + 1);
    setPronounIdx((p) => (p + 1 + Math.floor(Math.random() * 4)) % PRONOUNS.length);
    setVerbTyped('');
    setVerbChecked(null);
  };

  return (
    <div className="stack">
      <div>
        <span className="eyebrow">Auf Deutsch erklärt · Aktiv üben</span>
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
        {(['ALL', 'A1', 'A2'] as const).map((lv) => (
          <button
            key={lv}
            type="button"
            className={`chip ${level === lv ? 'active' : ''}`}
            onClick={() => {
              setLevel(lv);
              setVerbIdx(0);
              setVerbTyped('');
              setVerbChecked(null);
            }}
          >
            {lv === 'ALL' ? 'Alle Stufen' : `Stufe ${lv}`}
          </button>
        ))}
      </div>

      {tab === 'rules' && (
        <div className="stack">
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
                    <h2 style={{ fontSize: '1.08rem' }}>{card.title}</h2>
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
                            {drill.choices && (
                              <div className="row-wrap">
                                {drill.choices.map((c) => (
                                  <button
                                    key={c}
                                    type="button"
                                    className={`chip ${
                                      answered !== undefined && c === drill.answer ? 'sage' : ''
                                    }`}
                                    onClick={() => {
                                      const ok = c.toLowerCase() === drill.answer.toLowerCase();
                                      setDrillResults((prev) => ({ ...prev, [drill.id]: ok }));
                                      onRecordAnswer(`grammar:${drill.id}`, ok);
                                    }}
                                  >
                                    {c}
                                  </button>
                                ))}
                              </div>
                            )}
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
          <div className="space-between">
            <div className="row-wrap" style={{ gap: 6 }}>
              <span className="badge accent">{currentVerb.level}</span>
              {currentVerb.irregular && <span className="badge crema">Unregelmäßig</span>}
              <span className="badge">Presente</span>
            </div>
            <button type="button" className="btn-ghost" onClick={nextVerb}>
              <RefreshCw size={15} /> Überspringen
            </button>
          </div>

          <div>
            <h2 style={{ fontSize: '1.35rem' }}>
              {currentVerb.infinitive} <span className="muted">({currentVerb.meaningDe})</span>
            </h2>
            <p className="muted" style={{ margin: '4px 0 0' }}>
              Konjugiere für: <strong style={{ color: 'var(--ink)' }}>{PRONOUN_LABELS[currentPronoun]}</strong>
            </p>
          </div>

          <input
            type="text"
            className="text-input"
            placeholder="z. B. sono, prendo, faccio…"
            value={verbTyped}
            disabled={Boolean(verbChecked)}
            onChange={(e) => setVerbTyped(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && verbTyped.trim()) checkVerb();
            }}
          />

          {!verbChecked ? (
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
                {verbChecked.ok
                  ? `Perfetto! ${currentPronoun === 'lui_lei' ? 'Lei' : currentPronoun} ${expectedVerbForm}`
                  : `Richtig ist: ${expectedVerbForm}`}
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

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 6, marginTop: 4 }}>
            {PRONOUNS.map((p) => (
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
                <div className="muted" style={{ fontSize: '0.72rem' }}>{p === 'lui_lei' ? 'lui/lei/Lei' : p}</div>
                <strong>{p === currentPronoun && !verbChecked ? '???' : currentVerb.presente[p]}</strong>
              </div>
            ))}
          </div>

          {currentVerb.passatoProssimo && (
            <div className="ticket-box" style={{ fontSize: '0.82rem' }}>
              <strong>A2-Zeiten-Spickzettel:</strong>{' '}
              Passato prossimo: <em>{currentVerb.passatoProssimo.aux} + {currentVerb.passatoProssimo.participle}</em> ·{' '}
              Imperfetto: <em>{currentVerb.imperfettoIo}</em> ·{' '}
              Futuro: <em>{currentVerb.futuroIo}</em> ·{' '}
              Condizionale: <em>{currentVerb.condizionaleIo}</em>
            </div>
          )}
        </article>
      )}
    </div>
  );
}
