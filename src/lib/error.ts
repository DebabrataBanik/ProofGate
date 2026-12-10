export type TutorErrorCode =
  | "RATE_LIMIT"
  | "OVERLOADED"
  | "EMPTY_RESPONSE"
  | "INVALID_RESPONSE"
  | "TIMEOUT"
  | "NETWORK"
  | "AUTH"
  | "MODEL_NOT_FOUND"
  | "BAD_REQUEST"
  | "UNKNOWN";

export class TutorError extends Error {
  readonly code: TutorErrorCode;
  readonly title: string;
  readonly userMessage: string;
  readonly retryable: boolean;
  cause?: unknown;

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

function getHttpStatus(err: unknown): number | undefined {
  if (!err || typeof err !== "object") return undefined;
  const candidate = err as { status?: unknown; statusCode?: unknown };
  if (typeof candidate.status === "number") return candidate.status;
  if (typeof candidate.statusCode === "number") return candidate.statusCode;
  return undefined;
}

export function classifyError(err: unknown): TutorError {
  if (err instanceof TutorError) return err;

  const status = getHttpStatus(err);
  const raw = err instanceof Error ? err.message : String(err);
  const msg = raw.toLowerCase();

  // 1. Auth / API key issues (never retry)
  if (
    status === 401 ||
    status === 403 ||
    msg.includes("401") ||
    msg.includes("403") ||
    msg.includes("api key") ||
    msg.includes("api_key") ||
    msg.includes("permission_denied")
  ) {
    return new TutorError({
      code: "AUTH",
      title: "API Configuration Error",
      userMessage:
        "Your Gemini API key is missing, invalid, or lacks permission. Check VITE_GEMINI_API_KEY in .env.local.",
      retryable: false,
      cause: err,
    });
  }

  // 2. Invalid or unsupported model ID (404 — surface immediately, never retry)
  if (
    status === 404 ||
    msg.includes("404") ||
    msg.includes("not found") ||
    msg.includes("not_found")
  ) {
    return new TutorError({
      code: "MODEL_NOT_FOUND",
      title: "Model Unavailable",
      userMessage:
        "The configured Gemini model could not be found or is not supported on this endpoint.",
      retryable: false,
      cause: err,
    });
  }

  // 3. Invalid request / schema rejected by Gemini (400 — never retry)
  if (
    status === 400 ||
    msg.includes("400") ||
    msg.includes("invalid_argument") ||
    msg.includes("bad request")
  ) {
    return new TutorError({
      code: "BAD_REQUEST",
      title: "Invalid Request",
      userMessage:
        "Gemini rejected this request format or input. Try shortening the code or check the console for details.",
      retryable: false,
      cause: err,
    });
  }

  // 4. Rate limit (429)
  if (
    status === 429 ||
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

  // 5. Request timeout (408 or aborted fetch)
  if (
    status === 408 ||
    msg.includes("timeout") ||
    msg.includes("timed out") ||
    msg.includes("aborterror")
  ) {
    return new TutorError({
      code: "TIMEOUT",
      title: "Request Timed Out",
      userMessage: "Gemini took too long to respond. Please try again.",
      retryable: true,
      cause: err,
    });
  }

  // 6. High demand / transient server errors (500, 502, 503, 504)
  if (
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    msg.includes("503") ||
    msg.includes("overload") ||
    msg.includes("unavailable") ||
    msg.includes("high demand") ||
    msg.includes("internal error")
  ) {
    return new TutorError({
      code: "OVERLOADED",
      title: "Gemini Is Temporarily Busy",
      userMessage:
        "Gemini servers are under high demand right now. Please try again in a moment.",
      retryable: true,
      cause: err,
    });
  }

  // 7. Offline / network drop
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

  // 8. Fallback for anything unexpected
  return new TutorError({
    code: "UNKNOWN",
    title: "Diagnosis Failed",
    userMessage:
      "Something unexpected happened while analyzing your code. Please try again.",
    retryable: true,
    cause: err,
  });
}
