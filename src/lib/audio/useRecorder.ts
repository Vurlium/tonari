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
  onComplete?: (blob: Blob, durationMs: number) => void;
  onError?: (error: AppError) => void;
}

function micError(code: MicErrorCode, messageJa: string): AppError {
  return { code, messageJa, recoverable: code !== "unsupported-browser" };
}

export function useRecorder(options: UseRecorderOptions = {}) {
  const { maxDurationMs = 15000, onComplete, onError } = options;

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

  const cleanup = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (timerRef.current) window.clearInterval(timerRef.current);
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
    setAmplitude(Math.min(1, rms * 4));

    rafRef.current = requestAnimationFrame(tickAmplitude);
  }, []);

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
        cleanup();
        setAmplitude(0);
        setElapsedMs(0);
        setState("processing");

        if (durationMs < 400) {
          onError?.(micError("too-short", "もう少し長く話してください"));
          setState("idle");
          return;
        }

        onComplete?.(blob, durationMs);
      };

      recorder.start(100);
      startTimeRef.current = Date.now();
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
  }, [cleanup, maxDurationMs, onComplete, onError, state, tickAmplitude]);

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
