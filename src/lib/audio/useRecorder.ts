"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AppError, MicErrorCode } from "@/lib/types";

export type RecorderState =
  | "idle"
  | "requesting"
  | "listening"
  | "processing";

interface UseRecorderOptions {
  maxDurationMs?: number;
  /** When true, run browser SpeechRecognition in parallel (free STT fallback). */
  speechRecognition?: boolean;
  onComplete?: (blob: Blob, durationMs: number, browserTranscript?: string) => void;
  onError?: (error: AppError) => void;
}

function micError(code: MicErrorCode, messageJa: string): AppError {
  return { code, messageJa, recoverable: code !== "unsupported-browser" };
}

export function useRecorder(options: UseRecorderOptions = {}) {
  const { maxDurationMs = 15000, speechRecognition = true, onComplete, onError } = options;

  const [state, setState] = useState<RecorderState>("idle");
  const [amplitude, setAmplitude] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);
  const speechRef = useRef<{ stop: () => void; getTranscript: () => string } | null>(
    null,
  );
  const peakRmsRef = useRef(0);

  /** Reject clips with no meaningful voice energy (silence / tap only). */
  const MIN_SPEECH_RMS = 0.018;
  const MIN_RECORDING_MS = 700;

  const cleanup = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (timerRef.current) window.clearInterval(timerRef.current);
    speechRef.current?.stop();
    speechRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    void audioContextRef.current?.close();
    mediaRecorderRef.current = null;
    streamRef.current = null;
    analyserRef.current = null;
    audioContextRef.current = null;
    rafRef.current = null;
    timerRef.current = null;
  }, []);

  useEffect(() => cleanup, [cleanup]);

  const tickAmplitude = useCallback(() => {
    const analyser = analyserRef.current;
    if (!analyser) return;

    const data = new Uint8Array(analyser.fftSize);
    analyser.getByteTimeDomainData(data);

    let sum = 0;
    for (let i = 0; i < data.length; i++) {
      const v = (data[i] - 128) / 128;
      sum += v * v;
    }
    const rms = Math.sqrt(sum / data.length);
    peakRmsRef.current = Math.max(peakRmsRef.current, rms);
    setAmplitude(Math.min(1, rms * 4));

    rafRef.current = requestAnimationFrame(tickAmplitude);
  }, []);

  const startBrowserStt = useCallback((): { stop: () => void; getTranscript: () => string } => {
    const noop = { stop: () => {}, getTranscript: () => "" };
    if (!speechRecognition || typeof window === "undefined") return noop;

    type BrowserRecognition = {
      lang: string;
      interimResults: boolean;
      continuous: boolean;
      onresult: ((event: {
        resultIndex: number;
        results: { isFinal: boolean; [index: number]: { transcript: string } | undefined }[];
      }) => void) | null;
      onerror: (() => void) | null;
      start: () => void;
      stop: () => void;
    };

    const win = window as Window & {
      SpeechRecognition?: new () => BrowserRecognition;
      webkitSpeechRecognition?: new () => BrowserRecognition;
    };

    const SR = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!SR) return noop;

    const recognition = new SR();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = true;

    const parts: string[] = [];

    recognition.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result?.isFinal && result[0]?.transcript) {
          parts.push(result[0].transcript.trim());
        }
      }
    };

    recognition.onerror = () => {
      /* non-fatal — OpenRouter STT is primary */
    };

    try {
      recognition.start();
    } catch {
      return noop;
    }

    return {
      stop: () => {
        try {
          recognition.stop();
        } catch {
          /* already stopped */
        }
      },
      getTranscript: () => parts.join(" ").trim(),
    };
  }, [speechRecognition]);

  const start = useCallback(async () => {
    if (state === "listening" || state === "requesting") return;

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      onError?.(
        micError(
          "unsupported-browser",
          "このブラウザでは録音が使えません",
        ),
      );
      return;
    }

    setState("requesting");
    chunksRef.current = [];
    peakRmsRef.current = 0;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "audio/mp4";
      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const durationMs = Date.now() - startTimeRef.current;
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const browserTranscript = speechRef.current?.getTranscript() ?? "";
        cleanup();
        setAmplitude(0);
        setElapsedMs(0);

        if (durationMs < MIN_RECORDING_MS) {
          onError?.(micError("too-short", "もう少し長く話してください"));
          setState("idle");
          return;
        }

        if (peakRmsRef.current < MIN_SPEECH_RMS && !browserTranscript?.trim()) {
          onError?.(
            micError(
              "no-speech-detected",
              "音声が聞き取れませんでした。もう一度はっきり話してください。",
            ),
          );
          setState("idle");
          return;
        }

        setState("processing");
        onComplete?.(blob, durationMs, browserTranscript || undefined);
        setState("idle");
      };

      recorder.start(100);
      startTimeRef.current = Date.now();
      speechRef.current = startBrowserStt();
      setState("listening");
      setElapsedMs(0);
      tickAmplitude();

      timerRef.current = window.setInterval(() => {
        const elapsed = Date.now() - startTimeRef.current;
        setElapsedMs(elapsed);
        if (elapsed >= maxDurationMs) {
          recorder.stop();
        }
      }, 100);
    } catch (err) {
      cleanup();
      setState("idle");
      const denied =
        err instanceof DOMException &&
        (err.name === "NotAllowedError" || err.name === "PermissionDeniedError");
      onError?.(
        micError(
          denied ? "permission-denied" : "no-device",
          denied
            ? "マイクの使用が許可されていません"
            : "マイクが見つかりません",
        ),
      );
    }
  }, [cleanup, maxDurationMs, onComplete, onError, startBrowserStt, state, tickAmplitude]);

  const stop = useCallback(() => {
    if (state !== "listening") return;
    mediaRecorderRef.current?.stop();
  }, [state]);

  const reset = useCallback(() => {
    cleanup();
    setState("idle");
    setAmplitude(0);
    setElapsedMs(0);
  }, [cleanup]);

  const remainingMs = Math.max(0, maxDurationMs - elapsedMs);

  return {
    state,
    amplitude,
    elapsedMs,
    remainingMs,
    start,
    stop,
    reset,
    setState,
  };
}
