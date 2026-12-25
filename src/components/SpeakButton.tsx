import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { TtsSpeed } from '../types/italian';
import { isTtsSupported, speakItalian } from '../utils/tts';

interface SpeakButtonProps {
  text: string;
  speed?: TtsSpeed;
  label?: string;
  compact?: boolean;
}

export function SpeakButton({ text, speed = 'normal', label, compact = false }: SpeakButtonProps) {
  const [speaking, setSpeaking] = useState(false);

  if (!isTtsSupported()) return null;

  const handleSpeak = () => {
    setSpeaking(true);
    const ok = speakItalian(text, speed, () => setSpeaking(false));
    if (!ok) setSpeaking(false);
  };

  if (compact) {
    return (
      <button
        type="button"
        className="icon-btn"
        aria-label={`Vorlesen: ${text}`}
        onClick={handleSpeak}
        title={speed === 'slow' ? 'Langsam vorlesen (it-IT)' : 'Vorlesen (it-IT)'}
      >
        <Volume2 size={18} color={speaking ? 'var(--accent)' : undefined} />
      </button>
    );
  }

  return (
    <button
      type="button"
      className="btn-secondary"
      onClick={handleSpeak}
      aria-label={`Vorlesen: ${text}`}
      style={{ minHeight: 38, padding: '0 12px', fontSize: '0.84rem' }}
    >
      <Volume2 size={16} color={speaking ? 'var(--accent)' : undefined} />
      <span>{label ?? (speed === 'slow' ? 'Langsam' : 'Anhören')}</span>
    </button>
  );
}
