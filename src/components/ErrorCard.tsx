import {
  AlertCircle,
  Clock,
  KeyRound,
  RefreshCw,
  ServerCrash,
  WifiOff,
} from "lucide-react";
import type { TutorError, TutorErrorCode } from "../lib/error";

interface ErrorCardProps {
  error: TutorError;
  onRetry: () => void;
  retrying?: boolean;
  onLoadSample?: () => void;
  sampleLabel?: string;
}

const ERROR_ICONS: Record<TutorErrorCode, typeof AlertCircle> = {
  RATE_LIMIT: Clock,
  TIMEOUT: Clock,
  OVERLOADED: ServerCrash,
  NETWORK: WifiOff,
  AUTH: KeyRound,
  MODEL_NOT_FOUND: ServerCrash,
  BAD_REQUEST: AlertCircle,
  EMPTY_RESPONSE: AlertCircle,
  INVALID_RESPONSE: AlertCircle,
  UNKNOWN: AlertCircle,
};

export function ErrorCard({
  error,
  onRetry,
  retrying = false,
  onLoadSample,
  sampleLabel,
}: ErrorCardProps) {
  const Icon = ERROR_ICONS[error.code];
  const isWarningTone =
    error.code === "RATE_LIMIT" ||
    error.code === "OVERLOADED" ||
    error.code === "TIMEOUT";

  return (
    <div
      role="alert"
      className={`rounded-xl border p-5 ${
        isWarningTone
          ? "border-edited/40 bg-edited-soft/60 text-edited"
          : "border-danger/30 bg-danger-soft/60 text-danger"
      }`}
    >
      <div className="flex items-start gap-3">
        <Icon className="mt-0.5 h-5 w-5 shrink-0" />
        <div className="flex-1 space-y-1.5">
          <h3 className="text-sm font-semibold">{error.title}</h3>
          <p className="text-xs leading-relaxed text-ink">
            {error.userMessage}
          </p>

          <div className="mt-2 flex items-center gap-2">
            {error.retryable && (
              <button
                type="button"
                onClick={onRetry}
                disabled={retrying}
                className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white transition hover:bg-accent-strong disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${retrying ? "animate-spin" : ""}`}
                />
                {retrying ? "Retrying..." : "Try Again"}
              </button>
            )}
            {onLoadSample && (
              <button
                type="button"
                onClick={onLoadSample}
                className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink transition hover:border-line-strong"
              >
                {sampleLabel ?? "View Sample Walkthrough"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
