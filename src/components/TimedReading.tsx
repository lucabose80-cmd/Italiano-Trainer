import { ReactNode, useEffect, useRef, useState } from 'react';
import { Timer } from 'lucide-react';
import { perMinute, ReadTime } from '../utils/readSpeed';

interface TimedReadingProps {
  /** Länge des Texts in `unitDe`. */
  units: number;
  /** „Zeichen“ oder „Wörter“. */
  unitDe: string;
  /** Schneller kann niemand lesen; solche Zeiten zählen nicht. */
  maxPerMinute: number;
  times: ReadTime[] | undefined;
  onFinish: (sec: number) => void;
  /** Zum Beispiel, um den normalen Text so lange auszublenden. */
  onReadingChange?: (isReading: boolean) => void;
  children: ReactNode;
}

/** Ein schon verstandener Text noch einmal, diesmal auf Zeit. Diese Datei ist im Bunpou- und Italiano-Trainer gleich. */
export function TimedReading({ units, unitDe, maxPerMinute, times, onFinish, onReadingChange, children }: TimedReadingProps) {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [result, setResult] = useState<{ sec: number; before?: number } | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const isReading = startedAt !== null;

  useEffect(() => {
    if (isReading) boxRef.current?.scrollIntoView({ block: 'nearest' });
  }, [isReading]);

  const toggle = (start: number | null) => {
    setStartedAt(start);
    onReadingChange?.(start !== null);
  };

  const finish = () => {
    if (startedAt === null) return;
    const sec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    toggle(null);
    setResult({ sec, before: times?.at(-1)?.sec });
    if (perMinute(units, sec) <= maxPerMinute) onFinish(sec);
  };

  const describe = (sec: number) => `${perMinute(units, sec)} ${unitDe} pro Minute`;
  const lastSec = times?.at(-1)?.sec;
  const tooFast = result !== null && perMinute(units, result.sec) > maxPerMinute;

  return (
    <div ref={boxRef} className="stack" style={{ gap: 12 }}>
      {isReading ? (
        <>
          {children}
          <button type="button" className="btn-primary" onClick={finish}>
            Fertig gelesen
          </button>
        </>
      ) : (
        <>
          <div role="status" style={{ fontSize: '0.92rem' }}>
            {result === null ? (
              <>
                Diesen Text kennst du schon. Lies ihn noch einmal zügig durch, ohne nachzuschlagen. Bekannte Texte schneller
                zu lesen macht dich flüssiger.
                {lastSec !== undefined && <strong> Letztes Mal: {describe(lastSec)}.</strong>}
              </>
            ) : tooFast ? (
              'Das war zu schnell zum Lesen, diese Zeit zählt nicht.'
            ) : (
              <>
                <strong>
                  {result.sec} Sekunden, {describe(result.sec)}.
                </strong>{' '}
                {result.before === undefined
                  ? 'Beim nächsten Mal siehst du, ob du schneller geworden bist.'
                  : result.sec < result.before
                    ? `Schneller als letztes Mal (${result.before} Sekunden)!`
                    : result.sec === result.before
                      ? 'Genauso schnell wie letztes Mal.'
                      : `Letztes Mal waren es ${result.before} Sekunden.`}
              </>
            )}
          </div>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setResult(null);
              toggle(Date.now());
            }}
          >
            <Timer size={16} /> {result ? 'Noch einmal auf Zeit' : 'Zeit starten'}
          </button>
        </>
      )}
    </div>
  );
}
