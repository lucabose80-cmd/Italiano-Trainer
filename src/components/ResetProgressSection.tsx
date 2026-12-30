import { RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface ResetProgressSectionProps {
  signedIn: boolean;
  onExportBackup: () => void;
  onReset: () => void;
}

/** Löschen erst nach einem zweiten, deutlich beschrifteten Schritt. */
export function ResetProgressSection({ signedIn, onExportBackup, onReset }: ResetProgressSectionProps) {
  const [asking, setAsking] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (asking) panelRef.current?.scrollIntoView({ block: 'nearest' });
  }, [asking]);

  return (
    <div className="stack" style={{ gap: 8 }}>
      <div className="eyebrow">Von vorne anfangen</div>
      {!asking ? (
        <button type="button" className="btn-secondary" style={{ justifyContent: 'center' }} onClick={() => setAsking(true)}>
          <RotateCcw size={16} /> Fortschritt zurücksetzen
        </button>
      ) : (
        <div ref={panelRef} className="reset-panel stack" role="group" aria-label="Fortschritt zurücksetzen" style={{ gap: 12 }}>
          <div>
            <strong>Wirklich von vorne anfangen?</strong>
            <p className="muted" style={{ fontSize: '0.84rem', margin: '4px 0 0' }}>
              Gelöscht werden Vokabeln, Grammatik, Lese- und Hörübungen, Prüfungen, Tagesserie und Statistik. Deine Einstellungen bleiben.{' '}
              {signedIn
                ? 'Das gilt für alle Geräte, auf denen du angemeldet bist.'
                : 'Meldest du dich später an, gilt es auch für den Stand in der Cloud.'}
            </p>
          </div>
          <button type="button" className="btn-secondary" style={{ justifyContent: 'center' }} onClick={onExportBackup}>
            Vorher Backup speichern
          </button>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setAsking(false)}>
              Abbrechen
            </button>
            <button
              type="button"
              className="btn-primary"
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => {
                setAsking(false);
                onReset();
              }}
            >
              Alles löschen
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
