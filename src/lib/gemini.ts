import type { TutorRequest, TutorResponse } from "../types/tutor.js";
import { getMockTutorResponse } from "../data/mockResponse";
import { TutorError, classifyError, type TutorErrorCode } from "./error";

const CLIENT_TIMEOUT_MS = 55_000;

interface ApiErrorBody {
  error?: {
    code?: TutorErrorCode;
    title?: string;
    userMessage?: string;
    retryable?: boolean;
  };
}

const responseCache = new Map<string, TutorResponse>();

export async function diagnoseCode(req: TutorRequest): Promise<TutorResponse> {
  const cacheKey = `${req.codeLanguage}:${req.explanationLanguage}:${req.problemStatement.trim()}:${req.userCode.trim()}`;
  const cached = responseCache.get(cacheKey);
  if (cached) return cached;

  if (import.meta.env.VITE_USE_MOCK === "true") {
    await new Promise((r) => setTimeout(r, 400));
    return getMockTutorResponse(req.explanationLanguage);
  }

  let res: Response;
  try {
    res = await fetch("/api/diagnose", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req),
      signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
    });
  } catch (err) {
    throw classifyError(err);
  }

  const body: unknown = await res.json().catch(() => null);

  if (!res.ok) {
    const e = (body as ApiErrorBody | null)?.error;
    throw new TutorError({
      code: e?.code ?? "UNKNOWN",
      title: e?.title ?? "Diagnosis Failed",
      userMessage:
        e?.userMessage ??
        "Something unexpected happened while analyzing your code. Please try again.",
      retryable: e?.retryable ?? true,
    });
  }

  if (!body || typeof body !== "object") {
    throw new TutorError({
      code: "INVALID_RESPONSE",
      title: "Malformed Response",
      userMessage: "The server returned an unreadable reply. Please try again.",
      retryable: true,
    });
  }

  const data = body as TutorResponse;
  if (data.status !== "unverifiable") responseCache.set(cacheKey, data);
  return data;
}
