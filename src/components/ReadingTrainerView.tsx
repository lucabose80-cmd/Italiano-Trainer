import { useState } from 'react';
import { BookOpenCheck, ChevronRight } from 'lucide-react';
import { READING_BANK } from '../data/readingBank';
import { CefrLevel, LevelFocus } from '../types/italian';
import { SpeakButton } from './SpeakButton';

interface ReadingTrainerViewProps {
  defaultLevelFocus?: LevelFocus;
  onRecordAnswer: (srsKey: string, isCorrect: boolean) => void;
}

export function ReadingTrainerView({
  defaultLevelFocus = 'A1',
  onRecordAnswer,
}: ReadingTrainerViewProps) {
  const [level, setLevel] = useState<'ALL' | CefrLevel>(
    defaultLevelFocus === 'ALL' ? 'ALL' : defaultLevelFocus,
  );
  const [idx, setIdx] = useState(0);
  const [showGlossary, setShowGlossary] = useState(true);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const pool = level === 'ALL' ? READING_BANK : READING_BANK.filter((r) => r.level === level);
  const list = pool.length > 0 ? pool : READING_BANK;
  const passage = list[idx % list.length];

  return (
    <div className="stack">
      <div className="row-wrap">
        {(['ALL', 'A1', 'A2', 'B1', 'B2'] as const).map((lv) => (
          <button
            key={lv}
            type="button"
            className={`chip ${level === lv ? 'active' : ''}`}
            onClick={() => {
              setLevel(lv);
              setIdx(0);
              setAnswers({});
            }}
          >
            {lv === 'ALL' ? 'Alle' : lv}
          </button>
        ))}
      </div>

      <article className="card stack">
        <div className="space-between" style={{ flexWrap: 'wrap' }}>
          <div>
            <div className="row-wrap" style={{ gap: 6, marginBottom: 4 }}>
              <span className="badge accent">{passage.level}</span>
              <span className="badge">{passage.genreDe}</span>
              <span className="muted" style={{ fontSize: '0.78rem' }}>
                {(idx % list.length) + 1} / {list.length}
              </span>
            </div>
            <h2 style={{ fontSize: '1.2rem' }}>{passage.title}</h2>
            <p className="muted" style={{ margin: '2px 0 0', fontSize: '0.84rem' }}>
              {passage.summaryDe}
            </p>
          </div>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setIdx((i) => i + 1);
              setAnswers({});
            }}
          >
            <span>Nächster Text</span>
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="ticket-box" style={{ lineHeight: 1.65, fontSize: '1rem' }}>
          {passage.textIt}
          <div className="row-wrap" style={{ marginTop: 10 }}>
            <SpeakButton text={passage.textIt} speed="normal" label="Vorlesen (Normal)" />
            <SpeakButton text={passage.textIt} speed="slow" label="Langsam (0.7×)" />
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setShowGlossary((s) => !s)}
            >
              <BookOpenCheck size={16} />
              <span>{showGlossary ? 'Vokabelhilfe ausblenden' : 'Vokabelhilfe zeigen'}</span>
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

        <div className="stack" style={{ gap: 10 }}>
          <div className="eyebrow">Verständnisfragen</div>
          {passage.questions.map((q) => {
            const picked = answers[q.id];
            const isCorrect = picked === q.answer;
            return (
              <div key={q.id} className="ticket-box">
                <strong style={{ fontSize: '0.92rem' }}>{q.questionDe}</strong>
                <div className="row-wrap">
                  {q.choices.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`chip ${
                        picked ? (c === q.answer ? 'sage' : c === picked ? 'active' : '') : ''
                      }`}
                      onClick={() => {
                        if (picked) return;
                        setAnswers((prev) => ({ ...prev, [q.id]: c }));
                        onRecordAnswer(`read:${q.id}`, c === q.answer);
                      }}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                {picked && (
                  <div className="muted" style={{ fontSize: '0.82rem' }}>
                    {isCorrect ? '✓ Richtig! ' : `✗ Richtig: ${q.answer}. `}
                    {q.explanationDe}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </article>
    </div>
  );
}
