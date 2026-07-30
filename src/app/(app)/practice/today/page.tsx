"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SessionShell } from "@/components/layout/SessionShell";
import {
  PronunciationResult,
} from "@/components/practice/PronunciationResult";
import { ShadowingPlayer } from "@/components/practice/ShadowingPlayer";
import { MinimalPairDrill } from "@/components/practice/MinimalPairDrill";
import {
  ChatTurn,
  ChatComposer,
  LiveHintBar,
} from "@/components/conversation/ChatTurn";
import { ConversationTranslationToggle } from "@/components/conversation/ConversationTranslationToggle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useApp } from "@/providers/app-provider";
import * as sessionService from "@/lib/services/session";
import {
  analyzeUtterance,
  PronunciationApiError,
} from "@/lib/services/pronunciation";
import { evaluateNaturalness } from "@/lib/services/naturalness";
import { resolveUtteranceText, NoSpeechError, NonEnglishSpeechError } from "@/lib/services/speech";
import { fetchPartnerReply } from "@/lib/api/openrouter-client";
import { getPhonemeGroup, getConversationTranslation, getPersona } from "@/lib/fixtures";
import type {
  AppError,
  ConversationTurn,
  PracticeSession,
  SessionPhase,
  UtteranceResult,
} from "@/lib/types";
import { cn } from "@/lib/utils";

const PHASE_LABELS: Record<SessionPhase, { name: string; purpose: string; time: string }> = {
  warmup: { name: "ウォームアップ", purpose: "口と耳を英語モードに", time: "約45秒" },
  drill: { name: "発音ドリル", purpose: "今日の弱点音を集中的に", time: "約90秒" },
  dialogue: { name: "会話", purpose: "テーマに沿ったミニ会話", time: "約2分" },
  naturalness: { name: "自然さチェック", purpose: "教科書英語から現地の言い方へ", time: "約45秒" },
  wrapup: { name: "まとめ", purpose: "今日の成果を確認", time: "約20秒" },
};

const PHASE_ORDER: SessionPhase[] = [
  "warmup",
  "drill",
  "dialogue",
  "naturalness",
  "wrapup",
];

function PhaseInterstitial({
  phase,
  onContinue,
}: {
  phase: SessionPhase;
  onContinue: () => void;
}) {
  const info = PHASE_LABELS[phase];
  useEffect(() => {
    const t = setTimeout(onContinue, 1200);
    return () => clearTimeout(t);
  }, [onContinue]);

  return (
    <button
      type="button"
      onClick={onContinue}
      className="flex min-h-[50vh] w-full flex-col items-center justify-center text-center"
    >
      <p className="text-sm text-indigo">{info.time}</p>
      <h2 className="mt-2 font-display text-2xl text-ink">{info.name}</h2>
      <p className="mt-2 text-sm text-ink-2">{info.purpose}</p>
      <p className="mt-6 text-xs text-ink-3">タップでスキップ</p>
    </button>
  );
}

export default function PracticeTodayPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { silentMode, profile } = useApp();
  const [showTranslation, setShowTranslation] = useState(
    profile.showTranslationsByDefault,
  );

  const [session, setSession] = useState<PracticeSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showInterstitial, setShowInterstitial] = useState(false);
  const [pendingPhase, setPendingPhase] = useState<SessionPhase | null>(null);
  const [itemLoading, setItemLoading] = useState(false);
  const [utteranceResult, setUtteranceResult] = useState<UtteranceResult | null>(
    null,
  );
  const [rewritePick, setRewritePick] = useState<number | null>(null);
  const [recordError, setRecordError] = useState<AppError | null>(null);
  const [dialogueUserTurn, setDialogueUserTurn] = useState<ConversationTurn | null>(
    null,
  );
  const [dialoguePartnerTurn, setDialoguePartnerTurn] =
    useState<ConversationTurn | null>(null);

  const phaseIndex = session?.currentPhaseIndex ?? 0;
  const phase = session?.phases[phaseIndex]?.phase ?? "warmup";
  const phaseItems = session?.phases[phaseIndex]?.items ?? [];
  const itemIndex = session?.currentItemIndex ?? 0;
  const currentItem = phaseItems[itemIndex];

  useEffect(() => {
    sessionService
      .buildTodaySession()
      .then((s) => {
        setSession({ ...s, silentMode });
        setLoading(false);
      })
      .catch(() => {
        setError("セッションの読み込みに失敗しました");
        setLoading(false);
      });
  }, [silentMode]);

  useEffect(() => {
    const urlPhase = searchParams.get("phase") as SessionPhase | null;
    if (!session || !urlPhase) return;
    const idx = session.phases.findIndex((p) => p.phase === urlPhase);
    if (idx >= 0 && idx !== session.currentPhaseIndex) {
      setSession({ ...session, currentPhaseIndex: idx, currentItemIndex: 0 });
    }
  }, [searchParams, session]);

  useEffect(() => {
    if (session) {
      router.replace(`/practice/today?phase=${phase}`, { scroll: false });
    }
  }, [phase, router, session]);

  useEffect(() => {
    setDialogueUserTurn(null);
    setDialoguePartnerTurn(null);
  }, [currentItem?.id]);

  const advanceItem = useCallback(async () => {
    if (!session) return;
    setUtteranceResult(null);
    setRewritePick(null);
    setDialogueUserTurn(null);
    setDialoguePartnerTurn(null);

    const nextItemIndex = itemIndex + 1;
    if (nextItemIndex < phaseItems.length) {
      setSession({ ...session, currentItemIndex: nextItemIndex });
      return;
    }

    const nextPhaseIndex = phaseIndex + 1;
    if (nextPhaseIndex >= session.phases.length) {
      const summary = await sessionService.completeSession(session.id);
      router.push(`/practice/summary?sessionId=${summary.sessionId}`);
      return;
    }

    const nextPhase = session.phases[nextPhaseIndex].phase;
    setPendingPhase(nextPhase);
    setShowInterstitial(true);
    setSession({
      ...session,
      currentPhaseIndex: nextPhaseIndex,
      currentItemIndex: 0,
    });
  }, [
    session,
    itemIndex,
    phaseItems.length,
    phaseIndex,
    router,
  ]);

  const skipItem = useCallback(async () => {
    if (!session || !currentItem) return;
    await sessionService.submitItem(session.id, currentItem.id, { skipped: true });
    await advanceItem();
  }, [session, currentItem, advanceItem]);

  const handleRecord = useCallback(
    async (
      blob: Blob,
      text: string | undefined,
      itemId: string,
      browserTranscript?: string,
      /** Expected line for pronunciation scoring (shadow/rep). STT text used if omitted. */
      pronunciationTarget?: string,
    ) => {
      if (!session) return;
      setItemLoading(true);
      setRecordError(null);
      try {
        const resolved = await resolveUtteranceText({
          audio: silentMode ? null : blob,
          text,
          browserTranscript,
        });
        const spokenText = resolved.text;
        const scoreTarget = pronunciationTarget ?? spokenText;
        console.log("[tonari:practice] utterance", {
          source: resolved.source,
          text: spokenText,
          scoreTarget,
        });

        const [pronunciation, naturalness] = await Promise.all([
          analyzeUtterance({
            targetText: scoreTarget,
            audio: silentMode ? null : blob,
          }),
          evaluateNaturalness(spokenText, {
            level: profile.level,
            expectedRegister: "casual",
          }),
        ]);
        const result: UtteranceResult = { pronunciation, naturalness };
        await sessionService.submitItem(session.id, itemId, result);
        setUtteranceResult(result);
      } catch (err) {
        console.error("[tonari:practice] analyze failed:", err);
        if (err instanceof NoSpeechError) {
          setRecordError({
            code: "no-speech-detected",
            messageJa: err.messageJa,
            recoverable: true,
          });
        } else if (err instanceof NonEnglishSpeechError) {
          setRecordError({
            code: "unknown",
            messageJa: err.messageJa,
            recoverable: true,
          });
        } else {
          setRecordError(
            err instanceof PronunciationApiError
              ? err.toAppError()
              : {
                  code: "unknown",
                  messageJa:
                    err instanceof Error ? err.message : "採点に失敗しました",
                  recoverable: true,
                },
          );
        }
      } finally {
        setItemLoading(false);
      }
    },
    [session, silentMode, profile.level],
  );

  const handleDialogueSend = useCallback(
    async (
      blob: Blob,
      text: string | undefined,
      itemId: string,
      browserTranscript?: string,
    ) => {
      if (!session || !currentItem || currentItem.kind !== "dialogue") return;
      setItemLoading(true);
      setRecordError(null);
      setDialogueUserTurn(null);
      setDialoguePartnerTurn(null);
      try {
        const resolved = await resolveUtteranceText({
          audio: silentMode ? null : blob,
          text,
          browserTranscript,
        });
        console.log("[tonari:practice:dialogue] utterance", {
          source: resolved.source,
          text: resolved.text,
        });

        const [pronunciation, naturalness] = await Promise.all([
          analyzeUtterance({
            targetText: resolved.text,
            audio: silentMode ? null : blob,
          }),
          evaluateNaturalness(resolved.text, {
            level: profile.level,
            expectedRegister: "casual",
          }),
        ]);

        const userTurn: ConversationTurn = {
          id: `dlg-user-${Date.now()}`,
          speaker: "user",
          text: resolved.text,
          translationJa: getConversationTranslation(resolved.text),
          pronunciation,
          naturalness,
          createdAt: new Date().toISOString(),
        };
        setDialogueUserTurn(userTurn);

        const persona = getPersona(currentItem.personaId);
        let partnerText = "Sounds good!";
        let partnerTranslation = getConversationTranslation(partnerText);
        try {
          const reply = await fetchPartnerReply({
            level: profile.level,
            persona: persona
              ? {
                  name: persona.name,
                  city: persona.city,
                  personalityJa: persona.personalityJa,
                  registerDefault: persona.registerDefault,
                }
              : undefined,
            turns: [...currentItem.script, userTurn],
            userText: resolved.text,
            topic: currentItem.topic,
            userIntentJa:
              currentItem.userIntentsJa[
                itemIndex % currentItem.userIntentsJa.length
              ],
          });
          partnerText = reply.text;
          partnerTranslation =
            reply.translationJa || getConversationTranslation(reply.text);
        } catch (err) {
          console.warn("[tonari:practice:dialogue] partner reply fallback:", err);
        }

        setDialoguePartnerTurn({
          id: `dlg-partner-${Date.now()}`,
          speaker: "partner",
          text: partnerText,
          translationJa: partnerTranslation,
          createdAt: new Date().toISOString(),
        });

        await sessionService.submitItem(session.id, itemId, {
          pronunciation,
          naturalness,
        });
        setUtteranceResult({ pronunciation, naturalness });
      } catch (err) {
        console.error("[tonari:practice:dialogue] failed:", err);
        if (err instanceof NoSpeechError) {
          setRecordError({
            code: "no-speech-detected",
            messageJa: err.messageJa,
            recoverable: true,
          });
        } else if (err instanceof NonEnglishSpeechError) {
          setRecordError({
            code: "unknown",
            messageJa: err.messageJa,
            recoverable: true,
          });
        } else {
          setRecordError(
            err instanceof PronunciationApiError
              ? err.toAppError()
              : {
                  code: "unknown",
                  messageJa:
                    err instanceof Error
                      ? err.message
                      : "会話の送信に失敗しました",
                  recoverable: true,
                },
          );
        }
      } finally {
        setItemLoading(false);
      }
    },
    [session, currentItem, silentMode, itemIndex, profile.level],
  );

  if (loading) {
    return (
      <SessionShell phaseLabel="読み込み中…">
        <div className="animate-pulse space-y-4">
          <div className="h-8 rounded-lg bg-surface-sunk" />
          <div className="h-40 rounded-xl bg-surface-sunk" />
        </div>
      </SessionShell>
    );
  }

  if (error || !session) {
    return (
      <SessionShell>
        <Card className="text-center">
          <p className="text-sm text-ink">{error ?? "エラー"}</p>
          <Button className="mt-4" onClick={() => window.location.reload()}>
            再試行
          </Button>
        </Card>
      </SessionShell>
    );
  }

  if (showInterstitial && pendingPhase) {
    return (
      <SessionShell
        phaseIndex={phaseIndex}
        phaseTotal={5}
        phaseLabel={PHASE_LABELS[pendingPhase].name}
      >
        <PhaseInterstitial
          phase={pendingPhase}
          onContinue={() => {
            setShowInterstitial(false);
            setPendingPhase(null);
          }}
        />
      </SessionShell>
    );
  }

  return (
    <SessionShell
      phaseIndex={phaseIndex}
      phaseTotal={5}
      phaseLabel={`${PHASE_LABELS[phase].name} · ${itemIndex + 1}/${phaseItems.length}`}
      title={session.themeJa}
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex flex-1 gap-1">
        {PHASE_ORDER.map((p, i) => (
          <div
            key={p}
            className={cn(
              "h-1 flex-1 rounded-full",
              i <= phaseIndex ? "bg-indigo" : "bg-surface-sunk",
            )}
          />
        ))}
        </div>
        <ConversationTranslationToggle
          show={showTranslation}
          onToggle={() => setShowTranslation((v) => !v)}
        />
      </div>

      {!currentItem ? (
        <p className="text-center text-ink-2">このフェーズは完了しました</p>
      ) : null}

      {currentItem?.kind === "shadow" && !silentMode ? (
        <div className="space-y-4">
          <ShadowingPlayer
            text={currentItem.text}
            showTranslation={showTranslation}
            loading={itemLoading}
            recordError={recordError}
            hasResult={Boolean(utteranceResult)}
            onReset={() => {
              setUtteranceResult(null);
              setRecordError(null);
            }}
            onRecord={(blob) =>
              handleRecord(blob, undefined, currentItem.id, undefined, currentItem.text)
            }
            onComplete={advanceItem}
          />
          {utteranceResult ? (
            <PronunciationResult
              targetText={currentItem.text}
              variant="compact"
              report={utteranceResult.pronunciation}
              naturalness={utteranceResult.naturalness}
              showRecordButton={false}
              onRetry={() => setUtteranceResult(null)}
              onNext={advanceItem}
            />
          ) : null}
        </div>
      ) : null}

      {currentItem?.kind === "shadow" && silentMode ? (
        <Card>
          <p className="font-en text-xl" lang="en">
            {currentItem.text}
          </p>
          {showTranslation ? (
            <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
              {getConversationTranslation(currentItem.text)}
            </p>
          ) : null}
          <p className="mt-2 text-sm text-ink-2">サイレント: 意味を選んでください</p>
          <Button className="mt-4 w-full" onClick={advanceItem}>
            理解できた
          </Button>
        </Card>
      ) : null}

      {currentItem?.kind === "minimal-pair" ? (
        <div className="space-y-4">
          <p className="text-sm text-ink-2">
            今日の音:{" "}
            <span className="font-en text-indigo">
              {getPhonemeGroup(currentItem.groupSlug)?.displayIpa}
            </span>
          </p>
          <MinimalPairDrill
            pairs={currentItem.pairs}
            mode={silentMode ? "listening" : "listening"}
            silentMode={silentMode}
            onComplete={advanceItem}
          />
        </div>
      ) : null}

      {currentItem?.kind === "sentence-rep" ? (
        <div className="space-y-4">
          <PronunciationResult
            targetText={currentItem.text}
            variant="compact"
            report={utteranceResult?.pronunciation ?? null}
            naturalness={utteranceResult?.naturalness ?? null}
            loading={itemLoading}
            clarityUnavailable={silentMode}
            showRecordButton={!utteranceResult}
            onRecord={(blob) =>
              handleRecord(blob, undefined, currentItem.id, undefined, currentItem.text)
            }
            onNext={advanceItem}
            onRetry={() => setUtteranceResult(null)}
            onPracticeSound={() =>
              router.push(`/sounds/${currentItem.targetPhonemeSlugs[0]}`)
            }
          />
        </div>
      ) : null}

      {currentItem?.kind === "dialogue" ? (
        <div className="flex min-h-[60vh] flex-col">
          <div className="flex-1 overflow-y-auto pb-4">
            {currentItem.script.map((turn) => (
              <ChatTurn
                key={turn.id}
                turn={turn}
                partnerName="Emma"
                showTranslation={showTranslation}
              />
            ))}
            {dialogueUserTurn ? (
              <ChatTurn
                turn={dialogueUserTurn}
                showTranslation={showTranslation}
              />
            ) : (
              <Card className="border-indigo/30 bg-indigo-50">
                <p className="text-sm font-medium text-indigo">あなたの番</p>
                <p className="mt-1 text-sm text-ink">
                  {
                    currentItem.userIntentsJa[
                      itemIndex % currentItem.userIntentsJa.length
                    ]
                  }
                </p>
              </Card>
            )}
            {dialoguePartnerTurn ? (
              <ChatTurn
                turn={dialoguePartnerTurn}
                partnerName="Emma"
                showTranslation={showTranslation}
              />
            ) : null}
            {itemLoading ? (
              <p className="py-4 text-center text-sm text-ink-3">
                文字起こし・採点・返答を生成しています…
              </p>
            ) : null}
            {recordError ? (
              <p className="py-2 text-center text-sm text-vermilion">
                {recordError.messageJa}
              </p>
            ) : null}
          </div>
          {!dialoguePartnerTurn ? (
            <>
              <LiveHintBar
                hints={["Can I get a medium latte?", "For here, please."]}
                expanded={false}
                onToggle={() => {}}
              />
              <ChatComposer
                disabled={itemLoading}
                onSend={(blob, text, browserTranscript) =>
                  handleDialogueSend(
                    blob,
                    text,
                    currentItem.id,
                    browserTranscript,
                  )
                }
                onTextSend={(typed) =>
                  handleDialogueSend(new Blob(), typed, currentItem.id)
                }
              />
            </>
          ) : (
            <div className="space-y-3 border-t border-border pt-3">
              {utteranceResult ? (
                <PronunciationResult
                  targetText={dialogueUserTurn?.text ?? ""}
                  variant="compact"
                  report={utteranceResult.pronunciation}
                  naturalness={utteranceResult.naturalness}
                  showRecordButton={false}
                  onNext={advanceItem}
                />
              ) : (
                <Button className="w-full" onClick={() => void advanceItem()}>
                  次へ
                </Button>
              )}
            </div>
          )}
        </div>
      ) : null}

      {currentItem?.kind === "rewrite-pick" ? (
        <div className="space-y-4">
          <p className="text-sm text-ink-2">現地の人が使う言い方はどれ？</p>
          <p className="font-en text-lg line-through decoration-vermilion/50 text-ink-3" lang="en">
            {currentItem.textbook}
          </p>
          <div className="space-y-2">
            {currentItem.options.map((opt, i) => (
              <Button
                key={opt}
                variant={rewritePick === i ? "default" : "secondary"}
                className="h-auto w-full justify-start whitespace-normal py-3 font-en text-left"
                onClick={() => {
                  setRewritePick(i);
                  if (i === currentItem.correctIndex) {
                    setTimeout(() => {
                      if (!silentMode) {
                        void handleRecord(
                          new Blob(),
                          opt,
                          currentItem.id,
                        );
                      } else {
                        advanceItem();
                      }
                    }, 600);
                  }
                }}
              >
                {opt}
              </Button>
            ))}
          </div>
          {rewritePick !== null ? (
            <p className="text-sm text-ink-2">{currentItem.reasonJa}</p>
          ) : null}
          {utteranceResult && rewritePick === currentItem.correctIndex ? (
            <PronunciationResult
              targetText={currentItem.options[currentItem.correctIndex]}
              variant="compact"
              report={utteranceResult.pronunciation}
              naturalness={utteranceResult.naturalness}
              showRecordButton={false}
              onNext={advanceItem}
            />
          ) : null}
        </div>
      ) : null}

      <div className="mt-8 flex justify-between border-t border-border pt-4">
        <Button variant="ghost" onClick={skipItem}>
          あとで
        </Button>
        {phase === "wrapup" && itemIndex === phaseItems.length - 1 ? (
          <Button onClick={advanceItem}>セッションを完了</Button>
        ) : null}
      </div>
    </SessionShell>
  );
}
