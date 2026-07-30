"use client";

import { RecordWithPreview } from "@/components/practice/VoiceRecordControl";

interface TalkComposerProps {
  disabled?: boolean;
  onRecord: (blob: Blob, browserTranscript?: string) => void | Promise<void>;
  onMicError?: (messageJa: string) => void;
  onRecordingStart?: () => void;
  onRecordingCancel?: () => void;
  onPreviewOpen?: () => void;
  onPreviewDiscard?: () => void;
  busy?: boolean;
}

/** Mic-only composer for Free Talk — no text input. */
export function TalkComposer({
  disabled,
  onRecord,
  onMicError,
  onRecordingStart,
  onRecordingCancel,
  onPreviewOpen,
  onPreviewDiscard,
  busy,
}: TalkComposerProps) {
  return (
    <div
      className="border-t border-border bg-surface p-3"
      data-testid="talk-mic-only"
    >
      <RecordWithPreview
        mode="hold"
        disabled={disabled}
        speechRecognition={false}
        onRecordingStart={onRecordingStart}
        onRecordingCancel={onRecordingCancel}
        onPreviewOpen={onPreviewOpen}
        onPreviewDiscard={onPreviewDiscard}
        onError={(err) => onMicError?.(err.messageJa)}
        onRecordingComplete={(blob, browserTranscript) => {
          void onRecord(blob, browserTranscript);
        }}
      />
      {busy ? (
        <p className="mt-2 text-center text-xs text-ink-3">
          音声を文字起こししてから採点します
        </p>
      ) : null}
    </div>
  );
}
