"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AppError, MicErrorCode } from "@/lib/types";

export type VoiceActivityState = "idle" | "requesting" | "listening" | "speaking";

interface UseVoiceActivityOptions {
  enabled?: boolean;
  /** RMS threshold — speech when above this. */
  speechThreshold?: number;
  /** Sustained speech before onSpeechStart (ms). */
  speechStartDebounceMs?: number;
  /** Trailing silence after speech before utterance ends (ms). */
  hangoverMs?: number;
  minRecordingMs?: number;
  minSpeechRms?: number;
  /** When true, ignore mic input (partner is speaking). */
  suppressed?: boolean;
  onUtterance?: (blob: Blob, durationMs: number) => void;
  onSpeechStart?: () => void;
  onError?: (error: AppError) => void;
}

function micError(code: MicErrorCode, messageJa: string): AppError {
  return { code, messageJa, recoverable: code !== "unsupported-browser" };
}

export function useVoiceActivity(options: UseVoiceActivityOptions = {}) {
  const {
    enabled = true,
    speechThreshold = 0.018,
    speechStartDebounceMs = 180,
    hangoverMs = 850,
    minRecordingMs = 700,
    minSpeechRms = 0.018,
    suppressed = false,
    onUtterance,
    onSpeechStart,
    onError,
  } = options;

  const [state, setState] = useState<VoiceActivityState>("idle");
  const [amplitude, setAmplitude] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const rafRef = useRef<number | null>(null);
  const speechStartRef = useRef<number | null>(null);
  const hangoverTimerRef = useRef<number | null>(null);
  const recordingStartRef = useRef<number>(0);
  const peakRmsRef = useRef(0);
  const speakingRef = useRef(false);
  const suppressedRef = useRef(suppressed);

  const callbacksRef = useRef({ onUtterance, onSpeechStart, onError });
  callbacksRef.current = { onUtterance, onSpeechStart, onError };

  useEffect(() => {
    suppressedRef.current = suppressed;
  }, [suppressed]);

  const clearHangover = useCallback(() => {
    if (hangoverTimerRef.current != null) {
      window.clearTimeout(hangoverTimerRef.current);
      hangoverTimerRef.current = null;
    }
  }, []);

  const stopRecordingSlice = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state !== "recording") return;
    recorder.stop();
  }, []);

  const startRecordingSlice = useCallback(() => {
    const stream = streamRef.current;
    if (!stream) return;

    const mimeType = MediaRecorder.isTypeSupported("audio/webm")
      ? "audio/webm"
      : "audio/mp4";
    const recorder = new MediaRecorder(stream, { mimeType });
    mediaRecorderRef.current = recorder;
    chunksRef.current = [];
    peakRmsRef.current = 0;
    recordingStartRef.current = Date.now();

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    recorder.onstop = () => {
      const durationMs = Date.now() - recordingStartRef.current;
      const blob = new Blob(chunksRef.current, { type: mimeType });

      if (
        durationMs >= minRecordingMs &&
        peakRmsRef.current >= minSpeechRms
      ) {
        callbacksRef.current.onUtterance?.(blob, durationMs);
      }

      speakingRef.current = false;
      setIsSpeaking(false);
      speechStartRef.current = null;
    };

    recorder.start(100);
  }, [minRecordingMs, minSpeechRms]);

  const cleanup = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    clearHangover();
    mediaRecorderRef.current?.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    void audioContextRef.current?.close();
    mediaRecorderRef.current = null;
    streamRef.current = null;
    analyserRef.current = null;
    audioContextRef.current = null;
    rafRef.current = null;
    speakingRef.current = false;
    setIsSpeaking(false);
    setAmplitude(0);
  }, [clearHangover]);

  const tick = useCallback(() => {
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

    if (suppressedRef.current) {
      rafRef.current = requestAnimationFrame(tick);
      return;
    }

    const above = rms >= speechThreshold;

    if (above) {
      peakRmsRef.current = Math.max(peakRmsRef.current, rms);
      clearHangover();

      if (!speakingRef.current) {
        if (speechStartRef.current == null) {
          speechStartRef.current = Date.now();
        } else if (
          Date.now() - speechStartRef.current >= speechStartDebounceMs
        ) {
          speakingRef.current = true;
          setIsSpeaking(true);
          callbacksRef.current.onSpeechStart?.();
          startRecordingSlice();
        }
      }
    } else if (speakingRef.current) {
      if (hangoverTimerRef.current == null) {
        hangoverTimerRef.current = window.setTimeout(() => {
          hangoverTimerRef.current = null;
          stopRecordingSlice();
        }, hangoverMs);
      }
    } else {
      speechStartRef.current = null;
    }

    rafRef.current = requestAnimationFrame(tick);
  }, [
    clearHangover,
    hangoverMs,
    speechStartDebounceMs,
    speechThreshold,
    startRecordingSlice,
    stopRecordingSlice,
  ]);

  const start = useCallback(async () => {
    if (!enabled || state === "listening" || state === "requesting") return;

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      callbacksRef.current.onError?.(
        micError("unsupported-browser", "このブラウザでは録音が使えません"),
      );
      return;
    }

    setState("requesting");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;

      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      setState("listening");
      rafRef.current = requestAnimationFrame(tick);
    } catch (err) {
      cleanup();
      setState("idle");
      const denied =
        err instanceof DOMException &&
        (err.name === "NotAllowedError" || err.name === "PermissionDeniedError");
      callbacksRef.current.onError?.(
        micError(
          denied ? "permission-denied" : "no-device",
          denied
            ? "マイクの使用が許可されていません"
            : "マイクが見つかりません",
        ),
      );
    }
  }, [cleanup, enabled, state, tick]);

  const stop = useCallback(() => {
    cleanup();
    setState("idle");
  }, [cleanup]);

  useEffect(() => {
    if (enabled) {
      void start();
    } else {
      stop();
    }
    return () => cleanup();
  }, [enabled]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    state,
    amplitude,
    isSpeaking,
    start,
    stop,
    suppressed,
  };
}
