import { useCallback, useEffect, useRef, useState } from 'react';
import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import { stripAccents } from './italianEvaluator';
import { stopSpeaking } from './tts';

interface NativeSpeechPlugin {
  isAvailable(): Promise<{ available: boolean }>;
  /** Endet nach einer Sprechpause oder mit `stop`. */
  start(options: { lang: string }): Promise<{ text: string }>;
  stop(): Promise<void>;
  addListener(event: 'partial', listener: (data: { text: string }) => void): Promise<PluginListenerHandle>;
}

const NativeSpeech = registerPlugin<NativeSpeechPlugin>('NativeSpeech');

/** Nur der benutzte Teil der Web Speech API; TypeScript kennt sie nicht, weil sie kein Standard ist. */
interface WebRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

function getWebRecognition(): (new () => WebRecognition) | undefined {
  // In der Android-App gibt es die Schnittstelle zwar, sie liefert dort aber nie ein Ergebnis.
  if (typeof window === 'undefined' || Capacitor.isNativePlatform()) return undefined;
  const w = window as unknown as Record<string, (new () => WebRecognition) | undefined>;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

function hasNativePlugin(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('NativeSpeech');
}

function describeError(code: string): string {
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Kein Zugriff auf das Mikrofon. Erlaube es in den Einstellungen.';
    case 'network':
      return 'Die Erkennung braucht gerade eine Internetverbindung.';
    case 'no-speech':
      return 'Es war nichts zu hören. Versuch es noch einmal.';
    case 'audio-capture':
      return 'Es wurde kein Mikrofon gefunden.';
    case 'language-not-supported':
      return 'Dieses Gerät erkennt kein Italienisch. In den Android-Einstellungen kannst du die Sprache für die Spracheingabe laden.';
    default:
      return 'Die Erkennung hat nicht geklappt. Versuch es noch einmal.';
  }
}

/** Schreibt mit, was auf Italienisch gesprochen wird. `supported` ist false, wo es keine Erkennung gibt. */
export function useSpeechRecognition() {
  const [supported, setSupported] = useState(() => Boolean(getWebRecognition()));
  const [listening, setListening] = useState(false);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  // Jeder Versuch bekommt eine Nummer, damit verspätete Ergebnisse eines alten nicht mehr zählen.
  const runRef = useRef(0);
  const webRef = useRef<WebRecognition | null>(null);

  useEffect(() => {
    if (!hasNativePlugin()) return;
    let active = true;
    NativeSpeech.isAvailable()
      .then(({ available }) => active && setSupported(available))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const cancel = useCallback(() => {
    runRef.current += 1;
    webRef.current?.abort();
    webRef.current = null;
    if (hasNativePlugin()) void NativeSpeech.stop().catch(() => undefined);
  }, []);

  useEffect(() => cancel, [cancel]);

  const reset = useCallback(() => {
    cancel();
    setListening(false);
    setText('');
    setError(null);
  }, [cancel]);

  const stop = useCallback(() => {
    webRef.current?.stop();
    if (hasNativePlugin()) void NativeSpeech.stop().catch(() => undefined);
  }, []);

  /** `keep`: weiter an den schon erkannten Text anhängen. */
  const start = useCallback(
    async ({ long = false, keep = '' }: { long?: boolean; keep?: string } = {}) => {
      cancel();
      const run = runRef.current;
      const isCurrent = () => run === runRef.current;
      const show = (heard: string) => isCurrent() && setText([keep, heard].filter(Boolean).join(' '));
      const fail = (code: string) => isCurrent() && setError(describeError(code));
      stopSpeaking();
      setText(keep);
      setError(null);
      setListening(true);

      if (hasNativePlugin()) {
        let handle: PluginListenerHandle | undefined;
        try {
          handle = await NativeSpeech.addListener('partial', (data) => show(data.text));
          if (!isCurrent()) return;
          const { text: heard } = await NativeSpeech.start({ lang: 'it-IT' });
          if (heard) show(heard);
          else fail('no-speech');
        } catch (e) {
          fail(e instanceof Error ? e.message : '');
        } finally {
          void handle?.remove();
          if (isCurrent()) setListening(false);
        }
        return;
      }

      const Recognition = getWebRecognition();
      if (!Recognition) {
        setListening(false);
        return;
      }
      const recognition = new Recognition();
      webRef.current = recognition;
      recognition.lang = 'it-IT';
      recognition.continuous = long;
      recognition.interimResults = true;
      recognition.onresult = (e) => show(Array.from(e.results, (r) => r[0].transcript.trim()).join(' '));
      recognition.onerror = (e) => e.error !== 'aborted' && fail(e.error);
      recognition.onend = () => isCurrent() && setListening(false);
      try {
        recognition.start();
      } catch {
        fail('');
        setListening(false);
      }
    },
    [cancel],
  );

  return { supported, listening, text, error, start, stop, reset };
}

const toWords = (text: string) => text.match(/[\p{L}\p{N}]+/gu) ?? [];
const toKey = (word: string) => stripAccents(word.toLowerCase());

export interface HeardWord {
  word: string;
  heard: boolean;
}

/** Welche Wörter des Zielsatzes in der richtigen Reihenfolge verstanden wurden (längste gemeinsame Folge). */
export function compareSpoken(target: string, spoken: string): HeardWord[] {
  const words = toWords(target);
  const a = words.map(toKey);
  const b = toWords(spoken).map(toKey);
  const best = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i -= 1) {
    for (let j = b.length - 1; j >= 0; j -= 1) {
      best[i][j] = a[i] === b[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);
    }
  }
  let j = 0;
  return words.map((word, i) => {
    while (j < b.length && a[i] !== b[j] && best[i][j + 1] === best[i][j]) j += 1;
    const heard = j < b.length && a[i] === b[j];
    if (heard) j += 1;
    return { word, heard };
  });
}

/** Ob ein Hilfs-Baustein wie „Vorrei …“ im Gesagten vorkommt. */
export function usesPhrase(spoken: string, phrase: string): boolean {
  const said = ` ${toWords(spoken).map(toKey).join(' ')} `;
  // „andato/a“ steht für beide Endungen, „caldo / freddo“ für zwei Möglichkeiten.
  return [phrase.replace(/\/\p{L}+/gu, ''), phrase.replace(/\p{L}\/(\p{L}+)/gu, '$1')]
    .flatMap((variant) => variant.split(' / '))
    .some((option) => {
      const parts = option
        .split(/…|\.\.\./)
        .map((part) => toWords(part).map(toKey).join(' '))
        .filter(Boolean);
      return parts.length > 0 && parts.every((part) => said.includes(` ${part} `));
    });
}
