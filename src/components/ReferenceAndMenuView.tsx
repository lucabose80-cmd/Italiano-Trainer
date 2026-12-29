import { useMemo, useState } from 'react';
import { Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import { DEFAULT_CAFE_MENU } from '../data/defaultCafeMenu';
import { VOCAB_BANK } from '../data/vocabBank';
import { CafeCategory, CafeMenuItem, SrsEntry } from '../types/italian';
import { formatEur } from '../utils/orderGenerator';
import { isItemKnown } from '../utils/srsEngine';
import { SpeakButton } from './SpeakButton';

interface ReferenceAndMenuViewProps {
  cafeMenu: CafeMenuItem[];
  srs: Record<string, SrsEntry>;
  initialTab?: 'vocab' | 'menu';
  onUpdateCafeMenu: (next: CafeMenuItem[]) => void;
  onToggleVocabKnown: (vocabId: string, known: boolean) => void;
}

export function ReferenceAndMenuView({
  cafeMenu,
  srs,
  initialTab = 'vocab',
  onUpdateCafeMenu,
  onToggleVocabKnown,
}: ReferenceAndMenuViewProps) {
  const [tab, setTab] = useState<'vocab' | 'menu'>(initialTab);
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'ALL' | 'A1' | 'A2' | 'B1' | 'B2'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'all' | 'learning' | 'known'>('all');
  const [sort, setSort] = useState<'default' | 'alpha' | 'cafe' | 'weak'>('default');
  const [visibleCount, setVisibleCount] = useState(60);

  const [newDe, setNewDe] = useState('');
  const [newIt, setNewIt] = useState('');
  const [newPrice, setNewPrice] = useState('3.20');
  const [newCat, setNewCat] = useState<CafeCategory>('kaffee');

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
    } else if (sort === 'cafe') {
      list = [...list].sort((a, b) => (a.track === 'kaffeebar' ? -1 : 1) - (b.track === 'kaffeebar' ? -1 : 1));
    } else if (sort === 'weak') {
      list = [...list].sort(
        (a, b) => (srs[`vocab:${a.id}`]?.box ?? 0) - (srs[`vocab:${b.id}`]?.box ?? 0),
      );
    }
    return list;
  }, [query, levelFilter, statusFilter, sort, srs]);

  const addMenuItem = () => {
    if (!newDe.trim() || !newIt.trim()) return;
    const price = Number.parseFloat(newPrice.replace(',', '.'));
    const next: CafeMenuItem = {
      id: `menu-custom-${Date.now()}`,
      nameDe: newDe.trim(),
      nameIt: newIt.trim(),
      priceEur: Number.isFinite(price) && price >= 0 ? price : 0,
      category: newCat,
      active: true,
    };
    onUpdateCafeMenu([next, ...cafeMenu]);
    setNewDe('');
    setNewIt('');
    setNewPrice('3.20');
  };

  return (
    <div className="stack">
      <div>
        <span className="eyebrow">Spickzettel &amp; Eigene Kaffeebar</span>
        <h1 className="display-title" style={{ fontSize: '1.6rem' }}>
          Nachschlagewerk &amp; Karte
        </h1>
      </div>

      <div className="tablist" role="tablist" aria-label="Bereiche">
        <button
          type="button"
          role="tab"
          className="tab-btn"
          aria-selected={tab === 'vocab'}
          onClick={() => setTab('vocab')}
        >
          Spickzettel ({VOCAB_BANK.length})
        </button>
        <button
          type="button"
          role="tab"
          className="tab-btn"
          aria-selected={tab === 'menu'}
          onClick={() => setTab('menu')}
        >
          Unsere Kaffeebar ({cafeMenu.filter((m) => m.active).length} aktiv)
        </button>
      </div>

      {tab === 'vocab' && (
        <div className="stack">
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
                placeholder="Suchen (z. B. Hafermilch, schiuma, Lei, Congiuntivo)…"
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
                ['cafe', 'Kaffeebar'],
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
      )}

      {tab === 'menu' && (
        <div className="stack">
          <div className="card stack">
            <div className="eyebrow">Neues Produkt zur Speisekarte hinzufügen</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
              <input
                type="text"
                className="text-input"
                placeholder="Name auf Deutsch"
                value={newDe}
                onChange={(e) => setNewDe(e.target.value)}
              />
              <input
                type="text"
                className="text-input"
                placeholder="z. B. un espresso doppio"
                value={newIt}
                onChange={(e) => setNewIt(e.target.value)}
              />
              <input
                type="text"
                className="text-input"
                placeholder="Preis (€)"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
              />
              <select
                className="text-input"
                value={newCat}
                onChange={(e) => setNewCat(e.target.value as CafeCategory)}
              >
                <option value="kaffee">Kaffee</option>
                <option value="getraenk">Getränk</option>
                <option value="gebaeck">Gebäck</option>
                <option value="snack">Snack</option>
              </select>
            </div>
            <div className="row-wrap">
              <button type="button" className="btn-primary" onClick={addMenuItem}>
                <Plus size={16} /> Hinzufügen
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => onUpdateCafeMenu(DEFAULT_CAFE_MENU.map((m) => ({ ...m })))}
              >
                <RotateCcw size={15} /> Standardkarte laden
              </button>
            </div>
          </div>

          <div className="stack" style={{ gap: 8 }}>
            {cafeMenu.map((item) => (
              <div key={item.id} className="card space-between" style={{ padding: '12px 14px' }}>
                <div style={{ opacity: item.active ? 1 : 0.55 }}>
                  <div style={{ fontWeight: 700 }}>
                    {item.nameDe} <span className="muted">· {formatEur(item.priceEur)}</span>
                  </div>
                  <div className="muted" style={{ fontSize: '0.82rem' }}>{item.nameIt}</div>
                </div>
                <div className="row" style={{ gap: 6 }}>
                  <button
                    type="button"
                    className="pill-toggle"
                    aria-pressed={item.active}
                    onClick={() =>
                      onUpdateCafeMenu(
                        cafeMenu.map((m) => (m.id === item.id ? { ...m, active: !m.active } : m)),
                      )
                    }
                  >
                    {item.active ? 'Aktiv' : 'Aus'}
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`${item.nameDe} löschen`}
                    onClick={() => onUpdateCafeMenu(cafeMenu.filter((m) => m.id !== item.id))}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
