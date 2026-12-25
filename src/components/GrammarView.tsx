import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { GRAMMAR_BANK } from '../data/grammarBank';
import { CefrLevel } from '../types/italian';
import { SpeakButton } from './SpeakButton';

interface GrammarViewProps {
  onRecordAnswer: (srsKey: string, isCorrect: boolean) => void;
}

export function GrammarView({ onRecordAnswer }: GrammarViewProps) {
  const [level, setLevel] = useState<'ALL' | CefrLevel>('ALL');
  const [openId, setOpenId] = useState<string | null>(GRAMMAR_BANK[0]?.id ?? null);
  const [drillResults, setDrillResults] = useState<Record<string, boolean>>({});

  const cards = level === 'ALL' ? GRAMMAR_BANK : GRAMMAR_BANK.filter((g) => g.level === level);

  return (
    <div className="stack">
      <div>
        <span className="eyebrow">Auf Deutsch erklärt · Aktiv üben</span>
        <h1 className="display-title" style={{ fontSize: '1.6rem' }}>
          Grammatik &amp; Verben
        </h1>
      </div>

      <div className="row-wrap">
        {(['ALL', 'A1', 'A2', 'B1'] as const).map((lv) => (
          <button
            key={lv}
            type="button"
            className={`chip ${level === lv ? 'active' : ''}`}
            onClick={() => setLevel(lv)}
          >
            {lv === 'ALL' ? 'Alle Level' : lv}
          </button>
        ))}
      </div>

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
    </div>
  );
}
