import { TtsSpeed } from '../types/italian';

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function pickItalianVoice(): SpeechSynthesisVoice | null {
  if (!isTtsSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => v.lang.toLowerCase() === 'it-it' && v.localService) ||
    voices.find((v) => v.lang.toLowerCase() === 'it-it') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('it')) ||
    null
  );
}

export function stopSpeaking(): void {
  if (!isTtsSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore speech cancel errors
  }
}

export function speakItalian(
  text: string,
  speed: TtsSpeed = 'normal',
  onEnd?: () => void,
): boolean {
  if (!isTtsSupported() || !text.trim()) return false;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'it-IT';
    const voice = pickItalianVoice();
    if (voice) utterance.voice = voice;
    utterance.rate = speed === 'slow' ? 0.72 : 0.98;
    utterance.pitch = 1.0;
    if (onEnd) {
      utterance.onend = () => onEnd();
      utterance.onerror = () => onEnd();
    }
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
