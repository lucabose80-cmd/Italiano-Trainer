import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { VOCAB_BANK } from '../data/vocabBank';
import { SrsEntry } from '../types/italian';
import { isItemKnown } from '../utils/srsEngine';
import { SpeakButton } from './SpeakButton';

interface VocabReferenceViewProps {
  srs: Record<string, SrsEntry>;
  onToggleVocabKnown: (vocabId: string, known: boolean) => void;
}

export function VocabReferenceView({ srs, onToggleVocabKnown }: VocabReferenceViewProps) {
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'ALL' | 'A1' | 'A2' | 'B1' | 'B2'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'all' | 'learning' | 'known'>('all');
  const [sort, setSort] = useState<'default' | 'alpha' | 'weak'>('default');
  const [visibleCount, setVisibleCount] = useState(60);

  const knownCount = useMemo(
    () => VOCAB_BANK.filter((v) => isItemKnown(srs[`vocab:${v.id}`])).length,
    [srs],
  );

  const filteredVocab = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = VOCAB_BANK.filter((v) => {
      if (levelFilter !== 'ALL' && v.level !== levelFilter) return false;
      const isKnown = isItemKnown(srs[`vocab:${v.id}`]);
      if (statusFilter === 'known' && !isKnown) return false;
      if (statusFilter === 'learning' && isKnown) return false;
      if (
        q &&
        !v.it.toLowerCase().includes(q) &&
        !v.de.toLowerCase().includes(q) &&
        !v.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
    if (sort === 'alpha') {
      list = [...list].sort((a, b) => a.it.localeCompare(b.it));
    } else if (sort === 'weak') {
      list = [...list].sort(
        (a, b) => (srs[`vocab:${a.id}`]?.box ?? 0) - (srs[`vocab:${b.id}`]?.box ?? 0),
      );
    }
    return list;
  }, [query, levelFilter, statusFilter, sort, srs]);

  return (
    <div className="stack">
      <div>
        <span className="eyebrow">Nachschlagen</span>
        <h1 className="display-title" style={{ fontSize: '1.6rem' }}>
          Alle Wörter
        </h1>
      </div>

      <div className="row-wrap">
        {(['ALL', 'A1', 'A2', 'B1', 'B2'] as const).map((lv) => (
          <button
            key={lv}
            type="button"
            className={`chip ${levelFilter === lv ? 'active' : ''}`}
            onClick={() => {
              setLevelFilter(lv);
              setVisibleCount(60);
            }}
          >
            {lv === 'ALL' ? 'Alle' : lv}
          </button>
        ))}
      </div>
      <div className="row-wrap">
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search
            size={16}
            color="var(--ink-muted)"
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="search"
            className="text-input"
            style={{ paddingLeft: 36 }}
            placeholder="Suchen (z. B. Familie, mangiare, Reisen)…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleCount(60);
            }}
          />
        </div>
        <div className="segmented">
          {([
            ['default', 'Alle'],
            ['alpha', 'A–Z'],
            ['weak', 'Üben'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={sort === id ? 'active' : ''}
              onClick={() => setSort(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="row-wrap" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="row-wrap">
          {([
            ['all', 'Alle'],
            ['learning', 'Lernend'],
            ['known', 'Bekannt'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`chip ${statusFilter === id ? 'active' : ''}`}
              onClick={() => {
                setStatusFilter(id);
                setVisibleCount(60);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="muted" style={{ fontSize: '0.8rem' }}>
          {knownCount} von {VOCAB_BANK.length} Wörtern bekannt
        </span>
      </div>

      <div className="stack" style={{ gap: 8 }}>
        {filteredVocab.slice(0, visibleCount).map((item) => {
          const isKnown = isItemKnown(srs[`vocab:${item.id}`]);
          return (
            <div key={item.id} className="card space-between" style={{ padding: '12px 14px', gap: 10 }}>
              <div style={{ minWidth: 0 }}>
                <div className="row-wrap" style={{ gap: 6, marginBottom: 2 }}>
                  <span className="badge accent">{item.level}</span>
                  <span className="badge">{item.category}</span>
                  {item.register !== 'neutral' && (
                    <span className="badge crema">{item.register === 'lei' ? 'Lei' : 'tu'}</span>
                  )}
                </div>
                <div style={{ fontWeight: 700 }}>{item.it}</div>
                <div className="muted" style={{ fontSize: '0.84rem' }}>{item.de}</div>
                {item.breakdown && (
                  <div style={{ fontSize: '0.76rem', color: 'var(--sage)', marginTop: 2 }}>
                    Aufbau: {item.breakdown}
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                <button
                  type="button"
                  className={`chip ${isKnown ? 'sage' : ''}`}
                  style={{ fontSize: '0.76rem', padding: '5px 10px', whiteSpace: 'nowrap' }}
                  onClick={() => onToggleVocabKnown(item.id, !isKnown)}
                  title={isKnown ? 'Wieder als lernend markieren' : 'Als bekannt abhaken'}
                >
                  {isKnown ? '✓ Kann ich' : 'Kann ich'}
                </button>
                <SpeakButton text={item.it} compact />
              </div>
            </div>
          );
        })}
        {filteredVocab.length > visibleCount && (
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setVisibleCount((c) => c + 60)}
          >
            Mehr anzeigen ({filteredVocab.length - visibleCount} weitere)
          </button>
        )}
      </div>
    </div>
  );
}
