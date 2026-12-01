export type TutorErrorCode =
  | "RATE_LIMIT"
  | "OVERLOADED"
  | "EMPTY_RESPONSE"
  | "INVALID_RESPONSE"
  | "TIMEOUT"
  | "NETWORK"
  | "AUTH"
  | "UNKNOWN";

export class TutorError extends Error {
  readonly code: TutorErrorCode;
  readonly title: string;
  readonly userMessage: string;
  readonly retryable: boolean;

  constructor(params: {
    code: TutorErrorCode;
    title: string;
    userMessage: string;
    retryable: boolean;
    cause?: unknown;
  }) {
    super(params.userMessage);
    this.name = "TutorError";
    this.code = params.code;
    this.title = params.title;
    this.userMessage = params.userMessage;
    this.retryable = params.retryable;
    if (params.cause !== undefined) {
      this.cause = params.cause;
    }
  }
}

export function classifyError(err: unknown): TutorError {
  if (err instanceof TutorError) return err;

  const raw = err instanceof Error ? err.message : String(err);
  const msg = raw.toLowerCase();

  // 1. Auth / API key issues (never retry)
  if (
    msg.includes("401") ||
    msg.includes("403") ||
    msg.includes("api key") ||
    msg.includes("api_key")
  ) {
    return new TutorError({
      code: "AUTH",
      title: "API Configuration Error",
      userMessage:
        "Your Gemini API key is missing or invalid. Check VITE_GEMINI_API_KEY in .env.local.",
      retryable: false,
      cause: err,
    });
  }

  // 2. Rate limit (429)
  if (
    msg.includes("429") ||
    msg.includes("quota") ||
    msg.includes("rate limit") ||
    msg.includes("resource_exhausted")
  ) {
    return new TutorError({
      code: "RATE_LIMIT",
      title: "Rate Limit Reached",
      userMessage:
        "Too many requests in a short window. Wait 15–30 seconds and try again.",
      retryable: true,
      cause: err,
    });
  }

  // 3. High demand / server overloaded (503)
  if (
    msg.includes("503") ||
    msg.includes("overload") ||
    msg.includes("unavailable") ||
    msg.includes("high demand")
  ) {
    return new TutorError({
      code: "OVERLOADED",
      title: "Gemini Is Under High Demand",
      userMessage:
        "Both primary and fallback models are temporarily busy. Please try again in a moment.",
      retryable: true,
      cause: err,
    });
  }

  // 4. Offline / network drop
  if (
    msg.includes("failed to fetch") ||
    msg.includes("networkerror") ||
    msg.includes("network request failed") ||
    msg.includes("err_internet_disconnected")
  ) {
    return new TutorError({
      code: "NETWORK",
      title: "Connection Lost",
      userMessage:
        "Could not reach Gemini. Check your internet connection and try again.",
      retryable: true,
      cause: err,
    });
  }

  // 5. Fallback for anything unexpected
  return new TutorError({
    code: "UNKNOWN",
    title: "Diagnosis Failed",
    userMessage:
      "Something unexpected happened while analyzing your code. Please try again.",
    retryable: true,
    cause: err,
  });
}
