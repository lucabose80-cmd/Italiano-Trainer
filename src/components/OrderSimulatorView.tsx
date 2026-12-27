import { useEffect, useState } from 'react';
import { Coffee, Eye, EyeOff, RefreshCw, Trash2 } from 'lucide-react';
import { ORDER_MODIFIERS } from '../data/defaultCafeMenu';
import { CafeMenuItem, CoreCefrLevel, OrderExercise, OrderPlace, TtsSpeed } from '../types/italian';
import { formatEur, generateOrderExercise, getPlaceLabel } from '../utils/orderGenerator';
import { speakItalian, stopSpeaking } from '../utils/tts';
import { SpeakButton } from './SpeakButton';

interface OrderSimulatorViewProps {
  menu: CafeMenuItem[];
  defaultTtsSpeed: TtsSpeed;
  showTranscriptDefault: boolean;
  initialDifficulty?: CoreCefrLevel;
  autoSpeak?: boolean;
  onRecordAnswer: (srsKey: string, isCorrect: boolean) => void;
}

export function OrderSimulatorView({
  menu,
  defaultTtsSpeed,
  showTranscriptDefault,
  initialDifficulty = 'A1',
  autoSpeak = true,
  onRecordAnswer,
}: OrderSimulatorViewProps) {
  const [difficulty, setDifficulty] = useState<CoreCefrLevel>(initialDifficulty);
  const [order, setOrder] = useState<OrderExercise>(() =>
    generateOrderExercise(menu, initialDifficulty),
  );
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>([]);
  const [selectedModIds, setSelectedModIds] = useState<string[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<OrderPlace | null>(null);
  const [showText, setShowText] = useState(
    showTranscriptDefault || initialDifficulty === 'A1',
  );
  const [result, setResult] = useState<{ ok: boolean; notes: string[] } | null>(null);

  useEffect(() => {
    setShowText(showTranscriptDefault || difficulty === 'A1');
  }, [showTranscriptDefault, difficulty]);

  useEffect(() => {
    if (autoSpeak && order?.spokenScriptIt) {
      speakItalian(order.spokenScriptIt, defaultTtsSpeed);
    }
    return () => {
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeItems = menu.filter((m) => m.active);
  const pool = activeItems.length > 0 ? activeItems : menu;

  const newOrder = (nextDiff: CoreCefrLevel = difficulty) => {
    const next = generateOrderExercise(menu, nextDiff);
    setOrder(next);
    setSelectedItemIds([]);
    setSelectedModIds([]);
    setSelectedPlace(null);
    setResult(null);
    if (autoSpeak) speakItalian(next.spokenScriptIt, defaultTtsSpeed);
  };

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
    onRecordAnswer('sim:order', ok);
  };

  const ticketTotal = selectedItemIds.reduce((sum, id) => {
    const found = pool.find((m) => m.id === id);
    return sum + (found?.priceEur ?? 0);
  }, 0);

  return (
    <div className="stack">
      <div className="space-between" style={{ flexWrap: 'wrap' }}>
        <div>
          <span className="eyebrow">Hörverstehen · Live aus eurer Karte</span>
          <h1 className="display-title" style={{ fontSize: '1.6rem' }}>
            Bestell-Simulator
          </h1>
        </div>
        <div className="row-wrap">
          <div className="segmented" role="group" aria-label="Schwierigkeit">
            {(['A1', 'A2', 'B1', 'B2'] as const).map((lv) => (
              <button
                key={lv}
                type="button"
                className={difficulty === lv ? 'active' : ''}
                onClick={() => {
                  setDifficulty(lv);
                  newOrder(lv);
                }}
              >
                {lv}
              </button>
            ))}
          </div>
          <button type="button" className="btn-secondary" onClick={() => newOrder()}>
            <RefreshCw size={16} />
            <span>Neu</span>
          </button>
        </div>
      </div>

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
            {difficulty === 'A1'
              ? 'A1-Basis: 1 Getränk mit optionalem Wunsch. Hör zu und tippe das Ticket zusammen.'
              : difficulty === 'A2'
                ? 'A2-Kombi: 1–2 Produkte mit Sonderwunsch & Preisfrage.'
                : `${difficulty}-Niveau: 2 Produkte mit Sonderwunsch, höflich formuliert und mit Zahlungswunsch.`}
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
              onClick={() => newOrder()}
            >
              Nächste Bestellung
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
