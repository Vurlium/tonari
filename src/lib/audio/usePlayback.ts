"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  isStaticFixtureAudioUrl,
  playbackSpeedToTtsRate,
  ttsApiUrl,
} from "@/lib/api/phoneme-map";
import { USE_LIVE_APIS } from "@/lib/config";

export type PlaybackSpeed = "normal" | "slow";

interface UsePlaybackOptions {
  rate?: number;
  slowRate?: number;
  /** Skip browser speechSynthesis — talk room partner lines only. */
  preferLiveTtsOnly?: boolean;
}

interface PlayTextOptions {
  speed?: PlaybackSpeed;
  ttsRate?: number;
  ttsVoice?: string;
  preferLiveTtsOnly?: boolean;
}

async function fetchTtsBlob(
  text: string,
  speed: PlaybackSpeed,
  ttsRate?: number,
  ttsVoice?: string,
): Promise<Blob | null> {
  if (!USE_LIVE_APIS || !text.trim()) return null;
  try {
    const rate = ttsRate ?? playbackSpeedToTtsRate(speed);
    const url = ttsApiUrl(text, rate, ttsVoice);
    const res = await fetch(url, { method: "GET" });
    if (!res.ok) {
      console.warn("[tonari:tts] proxy failed", res.status, await res.text().catch(() => ""));
      return null;
    }
    return res.blob();
  } catch (err) {
    console.warn("[tonari:tts] fetch failed:", err);
    return null;
  }
}

export function usePlayback(options: UsePlaybackOptions = {}) {
  const {
    rate = 1,
    slowRate = 0.75,
    preferLiveTtsOnly: defaultPreferLive = false,
  } = options;
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const playResolveRef = useRef<((ok: boolean) => void) | null>(null);

  const finishPlay = useCallback((ok: boolean) => {
    playResolveRef.current?.(ok);
    playResolveRef.current = null;
  }, []);

  const stop = useCallback(() => {
    const hadPlay = playResolveRef.current != null;
    audioRef.current?.pause();
    audioRef.current = null;
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    utteranceRef.current = null;
    setIsPlaying(false);
    setActiveId(null);
    if (hadPlay) finishPlay(false);
  }, [finishPlay]);

  useEffect(() => () => stop(), [stop]);

  const speak = useCallback(
    (text: string, id: string, speed: PlaybackSpeed = "normal"): Promise<boolean> => {
      if (typeof window === "undefined" || !window.speechSynthesis) {
        setPlaybackError("音声を再生できませんでした");
        return Promise.resolve(false);
      }
      stop();
      return new Promise((resolve) => {
        playResolveRef.current = resolve;
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = "en-US";
        utterance.rate = speed === "slow" ? slowRate : rate;
        utterance.onend = () => {
          setIsPlaying(false);
          setActiveId(null);
          finishPlay(true);
        };
        utterance.onerror = () => {
          setIsPlaying(false);
          setActiveId(null);
          setPlaybackError("音声を再生できませんでした");
          finishPlay(false);
        };
        utteranceRef.current = utterance;
        setActiveId(id);
        setIsPlaying(true);
        setPlaybackError(null);
        window.speechSynthesis.speak(utterance);
      });
    },
    [finishPlay, rate, slowRate, stop],
  );

  const playBlob = useCallback(
    (blob: Blob, id: string, speed: PlaybackSpeed = "normal"): Promise<boolean> => {
      stop();
      const url = URL.createObjectURL(blob);
      objectUrlRef.current = url;

      return new Promise((resolve) => {
        playResolveRef.current = resolve;
        const audio = new Audio(url);
        audio.playbackRate = speed === "slow" ? slowRate : rate;
        audioRef.current = audio;
        setActiveId(id);
        setIsPlaying(true);
        setPlaybackError(null);

        audio.onended = () => {
          setIsPlaying(false);
          setActiveId(null);
          finishPlay(true);
        };
        audio.onerror = () => {
          setIsPlaying(false);
          setActiveId(null);
          finishPlay(false);
        };
        void audio.play().catch(() => {
          setIsPlaying(false);
          setActiveId(null);
          finishPlay(false);
        });
      });
    },
    [finishPlay, rate, slowRate, stop],
  );

  const playUrl = useCallback(
    async (url: string, id: string, speed: PlaybackSpeed = "normal"): Promise<boolean> => {
      stop();
      return new Promise((resolve) => {
        playResolveRef.current = resolve;
        const audio = new Audio();
        audio.playbackRate = speed === "slow" ? slowRate : rate;
        audioRef.current = audio;
        setActiveId(id);
        setIsPlaying(true);
        setPlaybackError(null);

        let settled = false;
        const finish = (ok: boolean) => {
          if (settled) return;
          settled = true;
          if (!ok) {
            setIsPlaying(false);
            setActiveId(null);
          }
          finishPlay(ok);
        };

        audio.onended = () => {
          setIsPlaying(false);
          setActiveId(null);
          finish(true);
        };
        audio.onerror = () => finish(false);

        const start = () => {
          void audio.play().catch(() => finish(false));
        };

        audio.addEventListener("canplaythrough", start, { once: true });
        audio.src = url;
        audio.load();
      });
    },
    [finishPlay, rate, slowRate, stop],
  );

  const playText = useCallback(
    async (
      text: string,
      id: string,
      audioUrl?: string,
      playOptions: PlayTextOptions | PlaybackSpeed = "normal",
      legacyTtsRate?: number,
    ): Promise<boolean> => {
      const opts: PlayTextOptions =
        typeof playOptions === "string"
          ? { speed: playOptions, ttsRate: legacyTtsRate }
          : playOptions;

      const speed = opts.speed ?? "normal";
      const ttsRate = opts.ttsRate ?? legacyTtsRate;
      const preferLive = opts.preferLiveTtsOnly ?? defaultPreferLive;

      setPlaybackError(null);

      if (text.trim()) {
        const blob = await fetchTtsBlob(text, speed, ttsRate, opts.ttsVoice);
        if (blob && blob.size > 0) {
          const ok = await playBlob(blob, id, "normal");
          if (ok) return true;
        }
      }

      if (audioUrl && !isStaticFixtureAudioUrl(audioUrl)) {
        const ok = await playUrl(audioUrl, id, speed);
        if (ok) return true;
      }

      if (text.trim() && !preferLive) {
        return speak(text, id, speed);
      }

      if (preferLive && text.trim()) {
        setPlaybackError("ネイティブ音声を再生できませんでした");
      }
      return false;
    },
    [defaultPreferLive, playBlob, playUrl, speak],
  );

  const playSequence = useCallback(
    async (
      items: { id: string; text?: string; url?: string; speed?: PlaybackSpeed }[],
    ) => {
      for (const item of items) {
        if (item.url && !isStaticFixtureAudioUrl(item.url)) {
          await playUrl(item.url, item.id, item.speed ?? "normal");
          continue;
        }

        if (item.text) {
          const blob = await fetchTtsBlob(item.text, item.speed ?? "normal");
          if (blob && blob.size > 0) {
            await playBlob(blob, item.id, "normal");
          } else if (!defaultPreferLive) {
            await speak(item.text, item.id, item.speed);
          }
        }
      }
      setIsPlaying(false);
      setActiveId(null);
    },
    [defaultPreferLive, playBlob, playUrl, speak],
  );

  return {
    isPlaying,
    activeId,
    playbackError,
    playText,
    playUrl,
    playSequence,
    stop,
  };
}
