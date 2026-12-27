import { useCallback, useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { stopSpeaking } from './tts';

export type RecorderStatus = 'idle' | 'starting' | 'recording' | 'ready';

/** Nach dieser Zeit stoppt die Aufnahme von selbst, damit sie nicht unbemerkt weiterläuft. */
const MAX_SECONDS = 300;

function describeError(error: unknown): string {
  const name = error instanceof DOMException ? error.name : '';
  if (name === 'NotFoundError') return 'Es wurde kein Mikrofon gefunden. Du kannst trotzdem laut mitsprechen.';
  if (Capacitor.isNativePlatform()) {
    return 'Kein Zugriff auf das Mikrofon. Dafür brauchst du die neueste App-Version aus dem App-Hub und musst das Mikrofon erlauben. Du kannst auch ohne Aufnahme üben.';
  }
  return 'Kein Zugriff auf das Mikrofon. Erlaube es in den Einstellungen des Browsers. Du kannst auch ohne Aufnahme üben.';
}

/** Nimmt die eigene Stimme auf. Die Aufnahme bleibt im Arbeitsspeicher und wird nie hochgeladen. */
export function useVoiceRecorder() {
  const [status, setStatus] = useState<RecorderStatus>('idle');
  const [seconds, setSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const urlRef = useRef<string | null>(null);
  // Jede Aufnahme bekommt eine Nummer, damit verspätete Ergebnisse einer alten nicht mehr zählen.
  const runRef = useRef(0);

  const release = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    recorderRef.current = null;
  }, []);

  const dropAudio = useCallback(() => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    setAudioUrl(null);
  }, []);

  const stop = useCallback(() => {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== 'inactive') recorder.stop();
  }, []);

  const reset = useCallback(() => {
    runRef.current += 1;
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    release();
    dropAudio();
    setStatus('idle');
    setSeconds(0);
    setError(null);
  }, [dropAudio, release]);

  const start = useCallback(async () => {
    reset();
    const run = runRef.current;
    if (typeof MediaRecorder === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setError('Dieses Gerät unterstützt keine Aufnahme. Du kannst trotzdem laut mitsprechen.');
      return;
    }
    stopSpeaking();
    setStatus('starting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (run !== runRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;
      const chunks: Blob[] = [];
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        if (run !== runRef.current) return;
        release();
        if (chunks.length === 0) {
          setStatus('idle');
          setError('Die Aufnahme ist leer. Versuch es noch einmal.');
          return;
        }
        const url = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType }));
        urlRef.current = url;
        setAudioUrl(url);
        setStatus('ready');
      };
      recorder.start();
      const startedAt = Date.now();
      setStatus('recording');
      timerRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startedAt) / 1000);
        setSeconds(elapsed);
        if (elapsed >= MAX_SECONDS) stop();
      }, 250);
    } catch (e) {
      if (run !== runRef.current) return;
      release();
      setStatus('idle');
      setError(describeError(e));
    }
  }, [release, reset, stop]);

  useEffect(
    () => () => {
      runRef.current += 1;
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== 'inactive') recorder.stop();
      release();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    },
    [release],
  );

  return { status, seconds, audioUrl, error, start, stop, reset };
}
