import { useState } from 'react';
import { Eye } from 'lucide-react';
import { SpeakButton } from './SpeakButton';
import { SpeechCheck } from './SpeechCheck';

export interface ShadowingSentence {
  it: string;
  de: string;
}

interface ShadowingCardProps {
  sentences: ShadowingSentence[];
  /** `wentWell` ist die eigene Einschätzung. */
  onSentenceDone: (wentWell: boolean) => void;
  onComplete: () => void;
}

/** Einen Satz hören und mitsprechen. Für eine neue Runde `key` wechseln. */
export function ShadowingCard({ sentences, onSentenceDone, onComplete }: ShadowingCardProps) {
  const [queue, setQueue] = useState(sentences);
  const [index, setIndex] = useState(0);
  const [showText, setShowText] = useState(false);
  const sentence = queue[index];
  if (!sentence) return null;
  const isRepeat = index >= sentences.length;
  const canRepeat = sentences.length > 1 && !isRepeat;

  const next = (wentWell: boolean) => {
    onSentenceDone(wentWell);
    const again = !wentWell && canRepeat;
    if (again) setQueue((prev) => [...prev, sentence]);
    setShowText(false);
    setIndex((i) => i + 1);
    if (index + 1 >= queue.length + (again ? 1 : 0)) onComplete();
  };

  return (
    <div className="stack" style={{ gap: 14 }}>
      {sentences.length > 1 && (
        <span className="eyebrow">
          Satz {index + 1} / {queue.length}
          {isRepeat && ' · noch einmal'}
        </span>
      )}
      <ol className="muted" style={{ margin: 0, paddingLeft: 20, fontSize: '0.88rem', display: 'grid', gap: 2 }}>
        <li>Hör dir den Satz an, ohne den Text zu lesen.</li>
        <li>Spiel ihn noch einmal ab und sprich laut mit, möglichst im selben Rhythmus.</li>
        <li>Zeig den Text und sprich ihn ein letztes Mal.</li>
      </ol>
      <div key={index} className="row-wrap">
        <SpeakButton text={sentence.it} speed="normal" label="Anhören" />
        <SpeakButton text={sentence.it} speed="slow" label="Langsam" />
      </div>
      {showText ? (
        <>
          <div className="ticket-box">
            <strong style={{ fontSize: '1.15rem', lineHeight: 1.5 }}>{sentence.it}</strong>
            <div className="muted">{sentence.de}</div>
          </div>
          <SpeechCheck key={`check-${index}`} targetIt={sentence.it} />
          <div className="row-wrap">
            <button type="button" className="btn-secondary" onClick={() => next(false)}>
              {canRepeat ? 'Noch schwer, später noch mal' : 'Noch schwer'}
            </button>
            <button type="button" className="btn-primary" onClick={() => next(true)}>
              Ging gut
            </button>
          </div>
        </>
      ) : (
        <button type="button" className="btn-primary" style={{ alignSelf: 'flex-start' }} onClick={() => setShowText(true)}>
          <Eye size={16} /> Text zeigen
        </button>
      )}
    </div>
  );
}
