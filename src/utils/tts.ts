import { Capacitor, registerPlugin } from '@capacitor/core';
import { TtsSpeed } from '../types/italian';

interface NativeTtsPlugin {
  speak(options: {
    text: string;
    lang?: string;
    rate?: number;
    pitch?: number;
  }): Promise<{ ok: boolean; interrupted?: boolean }>;
  stop(): Promise<{ ok: boolean }>;
  isAvailable(): Promise<{ ready: boolean; failed: boolean; italianAvailable: boolean }>;
}

const NativeTts = registerPlugin<NativeTtsPlugin>('NativeTts');

export type TtsBackend = 'native' | 'web' | 'needs_apk_update' | 'unavailable';

let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerAttached = false;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let pendingSpeakTimer: ReturnType<typeof setTimeout> | null = null;

function isWebSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

function isNativeTtsAvailable(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('NativeTts');
}

export function getTtsBackend(): TtsBackend {
  if (isNativeTtsAvailable()) return 'native';
  if (Capacitor.isNativePlatform()) {
    return isWebSpeechSupported() ? 'web' : 'needs_apk_update';
  }
  return isWebSpeechSupported() ? 'web' : 'unavailable';
}

export function isTtsSupported(): boolean {
  const backend = getTtsBackend();
  return backend === 'native' || backend === 'web';
}

export function cleanTextForTts(raw: string): string {
  return raw
    .replace(/_{2,}/g, ' ')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

function refreshVoices(): SpeechSynthesisVoice[] {
  if (!isWebSpeechSupported()) return [];
  try {
    const list = window.speechSynthesis.getVoices();
    if (list && list.length > 0) {
      cachedVoices = list;
    }
    if (!voicesListenerAttached && typeof window.speechSynthesis.addEventListener === 'function') {
      voicesListenerAttached = true;
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        try {
          const updated = window.speechSynthesis.getVoices();
          if (updated && updated.length > 0) cachedVoices = updated;
        } catch {
          // ignore
        }
      });
    }
  } catch {
    // ignore
  }
  return cachedVoices;
}

/** Zweite Stimme für Dialoge, falls das Gerät mehr als eine italienische Stimme hat. */
function pickSecondItalianVoice(): SpeechSynthesisVoice | null {
  const first = pickItalianVoice();
  const isItalian = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().startsWith('it');
  const others = refreshVoices().filter((v) => isItalian(v) && v !== first);
  return others.find((v) => v.localService) ?? others[0] ?? null;
}

function pickItalianVoice(): SpeechSynthesisVoice | null {
  const voices = refreshVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => v.lang.toLowerCase() === 'it-it' && v.localService) ||
    voices.find((v) => v.lang.toLowerCase() === 'it-it') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('it')) ||
    null
  );
}

export function unlockWebTts(): void {
  if (isNativeTtsAvailable() || !isWebSpeechSupported()) return;
  try {
    refreshVoices();
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
  } catch {
    // ignore
  }
}

export function stopSpeaking(): void {
  dialogueRun += 1;
  if (pendingSpeakTimer) {
    clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
  if (isNativeTtsAvailable()) {
    void NativeTts.stop().catch(() => undefined);
    return;
  }
  if (!isWebSpeechSupported()) return;
  try {
    activeUtterance = null;
    window.speechSynthesis.cancel();
  } catch {
    // ignore speech cancel errors
  }
}

function speakWithWebSpeech(
  cleaned: string,
  rate: number,
  onEnd?: () => void,
  secondVoice = false,
): boolean {
  if (!isWebSpeechSupported()) return false;
  try {
    if (pendingSpeakTimer) {
      clearTimeout(pendingSpeakTimer);
      pendingSpeakTimer = null;
    }

    const doSpeak = () => {
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        const utterance = new SpeechSynthesisUtterance(cleaned);
        utterance.lang = 'it-IT';
        const second = secondVoice ? pickSecondItalianVoice() : null;
        const voice = second ?? pickItalianVoice();
        if (voice) utterance.voice = voice;
        utterance.rate = rate;
        utterance.pitch = secondVoice && !second ? SECOND_VOICE_PITCH : 1.0;

        activeUtterance = utterance;
        utterance.onend = () => {
          if (activeUtterance === utterance) activeUtterance = null;
          onEnd?.();
        };
        utterance.onerror = () => {
          if (activeUtterance === utterance) activeUtterance = null;
          onEnd?.();
        };

        window.speechSynthesis.speak(utterance);
      } catch {
        activeUtterance = null;
        onEnd?.();
      }
    };

    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
      pendingSpeakTimer = setTimeout(() => {
        pendingSpeakTimer = null;
        doSpeak();
      }, 40);
    } else {
      doSpeak();
    }
    return true;
  } catch {
    onEnd?.();
    return false;
  }
}

/** Ohne zweite Stimme klingt der andere Sprecher wenigstens tiefer. */
const SECOND_VOICE_PITCH = 0.72;

let dialogueRun = 0;
let speechRequestId = 0;

/** Kennung der zuletzt gestarteten Ausgabe, damit niemand fremde Ausgaben abbricht. */
export function getSpeechRequestId(): number {
  return speechRequestId;
}

export function speakItalian(
  text: string,
  speed: TtsSpeed = 'normal',
  onEnd?: () => void,
  secondVoice = false,
): boolean {
  speechRequestId += 1;
  const cleaned = cleanTextForTts(text);
  if (!cleaned) {
    onEnd?.();
    return false;
  }

  const rate = speed === 'slow' ? 0.72 : 0.96;

  if (isNativeTtsAvailable()) {
    void NativeTts.speak({
      text: cleaned,
      lang: 'it-IT',
      rate,
      pitch: secondVoice ? SECOND_VOICE_PITCH : 1.0,
    })
      .catch(() => undefined)
      .finally(() => {
        onEnd?.();
      });
    return true;
  }

  if (isWebSpeechSupported()) {
    return speakWithWebSpeech(cleaned, rate, onEnd, secondVoice);
  }

  onEnd?.();
  return false;
}

/** Kurze Stücke, weil manche Browser lange Ausgaben nach etwa 15 Sekunden abbrechen. */
export function splitSentences(text: string): string[] {
  return (text.match(/[^.!?]+(?:[.!?]+|$)/g) ?? [text]).map((s) => s.trim()).filter(Boolean);
}

/**
 * Liest einen Dialog Satz für Satz für Zeile mit zwei Stimmen vor. Startet woanders eine Ausgabe
 * oder wird gestoppt, endet der Dialog sofort; onEnd kommt in jedem Fall genau einmal.
 */
export function speakItalianDialogue(
  lines: { voice: 'A' | 'B'; it: string }[],
  speed: TtsSpeed = 'normal',
  onEnd?: () => void,
): void {
  stopSpeaking();
  const run = dialogueRun;
  const parts = lines.flatMap((l) => splitSentences(l.it).map((it) => ({ voice: l.voice, it })));
  const speakLine = (index: number) => {
    if (index >= parts.length) {
      onEnd?.();
      return;
    }
    const requestId = speechRequestId + 1;
    speakItalian(
      parts[index].it,
      speed,
      () => {
        if (run === dialogueRun && requestId === speechRequestId) speakLine(index + 1);
        else onEnd?.();
      },
      parts[index].voice === 'B',
    );
  };
  speakLine(0);
}

export async function testItalianTts(
  speed: TtsSpeed = 'normal',
): Promise<{ ok: boolean; backend: TtsBackend; message: string }> {
  const sample = 'Buongiorno! Un caffè macchiato, per favore.';
  const backend = getTtsBackend();

  if (backend === 'needs_apk_update') {
    return {
      ok: false,
      backend,
      message:
        'Bitte installiere das neueste APK-Update über den App-Hub, damit die native Android-Sprachausgabe (it-IT) aktiv wird.',
    };
  }

  if (backend === 'unavailable') {
    return {
      ok: false,
      backend,
      message: 'Dieser Browser unterstützt keine Sprachausgabe (Web Speech API).',
    };
  }

  if (backend === 'native') {
    try {
      const avail = await NativeTts.isAvailable();
      await NativeTts.speak({
        text: sample,
        lang: 'it-IT',
        rate: speed === 'slow' ? 0.72 : 0.96,
        pitch: 1.0,
      });
      if (!avail.italianAvailable) {
        return {
          ok: true,
          backend,
          message:
            'Audio gesendet, aber ggf. fehlt die italienische Stimme (Android-Einstellungen → Sprachausgabe → Italienisch herunterladen).',
        };
      }
      return {
        ok: true,
        backend,
        message: 'Native Android-Sprachausgabe (it-IT) läuft einwandfrei.',
      };
    } catch {
      return {
        ok: false,
        backend,
        message:
          'Native Sprachausgabe fehlgeschlagen. Prüfe in Android die Text-zu-Sprache-Einstellungen (Google Speech Services, Italienisch).',
      };
    }
  }

  const ok = speakItalian(sample, speed);
  return {
    ok,
    backend,
    message: ok
      ? 'Browser-Sprachausgabe (it-IT) wurde gestartet.'
      : 'Sprachausgabe konnte im Browser nicht gestartet werden.',
  };
}
