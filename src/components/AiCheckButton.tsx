import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Kopiert eine fertige Frage zum eigenen Satz für eine KI-App. Die App selbst schickt nichts ab.
 * Bei neuem Satz `key` wechseln. Liegt in Bunpou- und Italiano-Trainer als gleiche Kopie.
 */
export function AiCheckButton({ question }: { question: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');

  return (
    <div className="ai-check">
      <button
        type="button"
        className="btn-secondary"
        onClick={() => void copyText(question).then((ok) => setState(ok ? 'copied' : 'failed'))}
      >
        {state === 'copied' ? <Check size={16} /> : <Copy size={16} />} Mit KI prüfen
      </button>
      <span className="muted" role="status">
        {state === 'idle' && 'Kopiert Satz und Frage für eine KI-App.'}
        {state === 'copied' && 'Kopiert. Füge es jetzt in deine KI-App ein, zum Beispiel Claude oder Gemini.'}
        {state === 'failed' && 'Kopieren hat nicht geklappt. Markiere den Text und kopiere ihn selbst:'}
      </span>
      {state === 'failed' && (
        <textarea className="ai-check-text" aria-label="Frage an die KI" readOnly rows={6} value={question} onFocus={(e) => e.target.select()} />
      )}
    </div>
  );
}
