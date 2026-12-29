import { useState } from 'react';
import { Coffee, Eye, EyeOff, Trash2 } from 'lucide-react';
import { ORDER_MODIFIERS } from '../data/defaultCafeMenu';
import { CafeMenuItem, OrderExercise, OrderPlace } from '../types/italian';
import { formatEur, getPlaceLabel } from '../utils/orderGenerator';
import { SpeakButton } from './SpeakButton';

interface OrderTaskPanelProps {
  order: OrderExercise;
  menu: CafeMenuItem[];
  showTranscript: boolean;
  nextLabel: string;
  onChecked: (ok: boolean) => void;
  onNext: () => void;
}

/** Eine Bestellung anhören und als Ticket aufnehmen. Für eine neue Bestellung `key` wechseln. */
export function OrderTaskPanel({
  order,
  menu,
  showTranscript,
  nextLabel,
  onChecked,
  onNext,
}: OrderTaskPanelProps) {
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>([]);
  const [selectedModIds, setSelectedModIds] = useState<string[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<OrderPlace | null>(null);
  const [showText, setShowText] = useState(showTranscript || order.difficulty === 'A1');
  const [result, setResult] = useState<{ ok: boolean; notes: string[] } | null>(null);

  const activeItems = menu.filter((m) => m.active);
  const pool = activeItems.length > 0 ? activeItems : menu;

  const toggleItem = (id: string) => {
    if (result) return;
    setSelectedItemIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleMod = (id: string) => {
    if (result) return;
    setSelectedModIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const checkTicket = () => {
    const expectedItemIds = order.lines.map((l) => l.item.id).sort();
    const gotItemIds = [...selectedItemIds].sort();
    const itemsOk =
      expectedItemIds.length === gotItemIds.length &&
      expectedItemIds.every((id, i) => id === gotItemIds[i]);

    const expectedModIds = order.lines.flatMap((l) => l.modifiers.map((m) => m.id)).sort();
    const gotModIds = [...selectedModIds].sort();
    const modsOk =
      expectedModIds.length === gotModIds.length &&
      expectedModIds.every((id, i) => id === gotModIds[i]);

    const placeOk = selectedPlace === order.place;
    const notes: string[] = [];
    if (!itemsOk) notes.push('Produkte auf dem Ticket stimmen noch nicht ganz.');
    if (!modsOk) notes.push('Prüfe den Sonderwunsch (z. B. Hafermilch, laktosefrei, Schaum).');
    if (!placeOk) notes.push(`Ort war: ${getPlaceLabel(order.place).de} (${getPlaceLabel(order.place).it}).`);

    const ok = itemsOk && modsOk && placeOk;
    setResult({ ok, notes });
    onChecked(ok);
  };

  const ticketTotal = selectedItemIds.reduce((sum, id) => {
    const found = pool.find((m) => m.id === id);
    return sum + (found?.priceEur ?? 0);
  }, 0);

  return (
    <>
      <section className="card stack">
        <div className="row-wrap">
          <SpeakButton text={order.spokenScriptIt} speed="normal" label="Normal anhören" />
          <SpeakButton text={order.spokenScriptIt} speed="slow" label="Langsam (0.7×)" />
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setShowText((s) => !s)}
          >
            {showText ? <EyeOff size={16} /> : <Eye size={16} />}
            <span>{showText ? 'Text verstecken' : 'Text zeigen'}</span>
          </button>
        </div>

        {showText ? (
          <div className="feedback-box">
            <strong style={{ color: 'var(--accent)' }}>{order.spokenScriptIt}</strong>
            <span className="muted" style={{ fontSize: '0.84rem' }}>{order.spokenScriptDe}</span>
          </div>
        ) : (
          <p className="muted" style={{ margin: 0, fontSize: '0.88rem' }}>
            {order.difficulty === 'A1'
              ? 'A1-Basis: 1 Getränk mit optionalem Wunsch. Hör zu und tippe das Ticket zusammen.'
              : order.difficulty === 'A2'
                ? 'A2-Kombi: 1–2 Produkte mit Sonderwunsch & Preisfrage.'
                : `${order.difficulty}-Niveau: 2 Produkte mit Sonderwunsch, höflich formuliert und mit Zahlungswunsch.`}
          </p>
        )}
      </section>

      <section className="card stack">
        <div className="eyebrow">1. Getränke &amp; Speisen wählen</div>
        <div className="row-wrap">
          {pool.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`chip ${selectedItemIds.includes(item.id) ? 'active' : ''}`}
              onClick={() => toggleItem(item.id)}
            >
              <Coffee size={13} />
              <span>{item.nameDe}</span>
              <span className="muted" style={{ fontSize: '0.72rem' }}>{formatEur(item.priceEur)}</span>
            </button>
          ))}
        </div>

        <div className="eyebrow" style={{ marginTop: 6 }}>2. Sonderwünsche (optional)</div>
        <div className="row-wrap">
          {ORDER_MODIFIERS.map((mod) => (
            <button
              key={mod.id}
              type="button"
              className={`chip ${selectedModIds.includes(mod.id) ? 'active' : ''}`}
              onClick={() => toggleMod(mod.id)}
            >
              {mod.labelDe}
            </button>
          ))}
        </div>

        <div className="eyebrow" style={{ marginTop: 6 }}>3. Hier oder zum Mitnehmen?</div>
        <div className="row-wrap">
          {(['al_banco', 'al_tavolo', 'da_portare_via'] as OrderPlace[]).map((p) => (
            <button
              key={p}
              type="button"
              className={`chip ${selectedPlace === p ? 'active' : ''}`}
              onClick={() => !result && setSelectedPlace(p)}
            >
              {getPlaceLabel(p).de} · <span className="muted">{getPlaceLabel(p).it}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="ticket-box">
        <div className="space-between">
          <strong>Dein Barista-Ticket</strong>
          <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{formatEur(ticketTotal)}</strong>
        </div>
        <div className="muted" style={{ fontSize: '0.86rem' }}>
          {selectedItemIds.length === 0
            ? 'Noch nichts ausgewählt.'
            : selectedItemIds
                .map((id) => pool.find((m) => m.id === id)?.nameDe ?? id)
                .join(' · ')}
          {selectedModIds.length > 0 &&
            ` | ${selectedModIds
              .map((id) => ORDER_MODIFIERS.find((m) => m.id === id)?.labelDe ?? id)
              .join(', ')}`}
          {selectedPlace && ` | ${getPlaceLabel(selectedPlace).de}`}
        </div>

        {!result ? (
          <div className="row-wrap" style={{ marginTop: 4 }}>
            <button
              type="button"
              className="btn-primary"
              disabled={selectedItemIds.length === 0 || !selectedPlace}
              onClick={checkTicket}
            >
              Ticket prüfen
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                setSelectedItemIds([]);
                setSelectedModIds([]);
                setSelectedPlace(null);
              }}
            >
              <Trash2 size={15} /> Leeren
            </button>
          </div>
        ) : (
          <div className={`feedback-box ${result.ok ? 'correct' : 'wrong'}`} style={{ marginTop: 6 }}>
            <strong>{result.ok ? 'Perfekt aufgenommen!' : 'Fast — schau dir die Lösung an:'}</strong>
            <span>
              <strong>Gast sagte:</strong> {order.spokenScriptIt}
            </span>
            <span className="muted">{order.spokenScriptDe}</span>
            <span>
              <strong>Gesamtpreis:</strong> {formatEur(order.totalEur)}
            </span>
            {result.notes.map((n) => (
              <span key={n} style={{ fontSize: '0.84rem' }}>• {n}</span>
            ))}
            <button
              type="button"
              className="btn-primary"
              style={{ marginTop: 6, alignSelf: 'flex-start' }}
              onClick={onNext}
            >
              {nextLabel}
            </button>
          </div>
        )}
      </section>
    </>
  );
}
