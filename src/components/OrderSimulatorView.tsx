import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { CafeMenuItem, CoreCefrLevel, OrderExercise, TtsSpeed } from '../types/italian';
import { generateOrderExercise } from '../utils/orderGenerator';
import { speakItalian, stopSpeaking } from '../utils/tts';
import { OrderTaskPanel } from './OrderTaskPanel';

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

  useEffect(() => {
    if (autoSpeak && order?.spokenScriptIt) {
      speakItalian(order.spokenScriptIt, defaultTtsSpeed);
    }
    return () => {
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const newOrder = (nextDiff: CoreCefrLevel = difficulty) => {
    const next = generateOrderExercise(menu, nextDiff);
    setOrder(next);
    if (autoSpeak) speakItalian(next.spokenScriptIt, defaultTtsSpeed);
  };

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

      <OrderTaskPanel
        key={order.id}
        order={order}
        menu={menu}
        showTranscript={showTranscriptDefault}
        nextLabel="Nächste Bestellung"
        onChecked={(ok) => onRecordAnswer('sim:order', ok)}
        onNext={() => newOrder()}
      />
    </div>
  );
}
