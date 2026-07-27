"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type PlaybackSpeed = "normal" | "slow";

interface UsePlaybackOptions {
  rate?: number;
  slowRate?: number;
}

export function usePlayback(options: UsePlaybackOptions = {}) {
  const { rate = 1, slowRate = 0.75 } = options;
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const stop = useCallback(() => {
    audioRef.current?.pause();
    audioRef.current = null;
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    utteranceRef.current = null;
    setIsPlaying(false);
    setActiveId(null);
  }, []);

  useEffect(() => () => stop(), [stop]);

  const speak = useCallback(
    (text: string, id: string, speed: PlaybackSpeed = "normal") => {
      if (typeof window === "undefined" || !window.speechSynthesis) return;
      stop();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = speed === "slow" ? slowRate : rate;
      utterance.onend = () => {
        setIsPlaying(false);
        setActiveId(null);
      };
      utteranceRef.current = utterance;
      setActiveId(id);
      setIsPlaying(true);
      window.speechSynthesis.speak(utterance);
    },
    [rate, slowRate, stop],
  );

  const playUrl = useCallback(
    async (url: string, id: string, speed: PlaybackSpeed = "normal") => {
      stop();
      try {
        const audio = new Audio(url);
        audio.playbackRate = speed === "slow" ? slowRate : rate;
        audioRef.current = audio;
        setActiveId(id);
        setIsPlaying(true);
        audio.onended = () => {
          setIsPlaying(false);
          setActiveId(null);
        };
        await audio.play();
      } catch {
        setIsPlaying(false);
        setActiveId(null);
      }
    },
    [rate, slowRate, stop],
  );

  const playText = useCallback(
    (text: string, id: string, audioUrl?: string, speed: PlaybackSpeed = "normal") => {
      if (audioUrl) {
        void playUrl(audioUrl, id, speed);
      } else {
        speak(text, id, speed);
      }
    },
    [playUrl, speak],
  );

  const playSequence = useCallback(
    async (
      items: { id: string; text?: string; url?: string; speed?: PlaybackSpeed }[],
    ) => {
      for (const item of items) {
        await new Promise<void>((resolve) => {
          if (item.url) {
            const audio = new Audio(item.url);
            audio.playbackRate =
              item.speed === "slow" ? slowRate : rate;
            setActiveId(item.id);
            setIsPlaying(true);
            audio.onended = () => resolve();
            void audio.play();
          } else if (item.text) {
            speak(item.text, item.id, item.speed);
            const check = setInterval(() => {
              if (!window.speechSynthesis.speaking) {
                clearInterval(check);
                resolve();
              }
            }, 100);
          } else {
            resolve();
          }
        });
      }
      setIsPlaying(false);
      setActiveId(null);
    },
    [rate, slowRate, speak],
  );

  return {
    isPlaying,
    activeId,
    playText,
    playUrl,
    playSequence,
    stop,
  };
}
