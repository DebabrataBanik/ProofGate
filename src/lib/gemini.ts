import { GoogleGenAI } from "@google/genai";
import type { TutorRequest, TutorResponse } from "../types/tutor";
import { getMockTutorResponse } from "../data/mockResponse";
import { TutorError, classifyError } from "./error";
import { buildSystemInstruction, buildUserPrompt } from "./prompt";
import { tutorJsonSchema, isValidTutorResponse } from "./schema";

const REQUEST_TIMEOUT_MS = 25_000;

// Codes where trying the next model in MODEL_FALLBACK_CHAIN makes sense
const FALLBACK_ELIGIBLE_CODES = new Set([
  "OVERLOADED",
  "RATE_LIMIT",
  "EMPTY_RESPONSE",
  "TIMEOUT",
]);

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(
        new TutorError({
          code: "TIMEOUT",
          title: "Request Timed Out",
          userMessage: "Gemini took too long to respond. Please try again.",
          retryable: true,
        }),
      );
    }, ms);

    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
if (!apiKey) {
  console.warn("Missing VITE_GEMINI_API_KEY in .env.local");
}

const ai = new GoogleGenAI({ apiKey: apiKey ?? "" });

const MODEL_FALLBACK_CHAIN = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
] as const;

const responseCache = new Map<string, TutorResponse>();

export async function diagnoseCode(req: TutorRequest): Promise<TutorResponse> {
  const cacheKey = `${req.codeLanguage}:${req.explanationLanguage}:${req.problemStatement.trim()}:${req.userCode.trim()}`;
  const cached = responseCache.get(cacheKey);
  if (cached) return cached;

  if (import.meta.env.VITE_USE_MOCK === "true") {
    await new Promise((r) => setTimeout(r, 400));
    return getMockTutorResponse(req.explanationLanguage);
  }

  if (!apiKey) {
    throw new TutorError({
      code: "AUTH",
      title: "Missing API Key",
      userMessage:
        "VITE_GEMINI_API_KEY is not configured. Add it to .env.local and restart the dev server.",
      retryable: false,
    });
  }

  let lastError: TutorError | null = null;

  for (const model of MODEL_FALLBACK_CHAIN) {
    try {
      const interaction = await withTimeout(
        ai.interactions.create(
          {
            model,
            input: buildUserPrompt(req),
            system_instruction: buildSystemInstruction(req.explanationLanguage),
            generation_config: { temperature: 0.2 },
            response_format: {
              type: "text",
              mime_type: "application/json",
              schema: tutorJsonSchema,
            },
            store: false,
          },
          { maxRetries: 0 },
        ),
        REQUEST_TIMEOUT_MS,
      );

      if (!interaction.output_text?.trim()) {
        throw new TutorError({
          code: "EMPTY_RESPONSE",
          title: "Empty Response",
          userMessage:
            "Gemini returned an empty reply. Please try diagnosing again.",
          retryable: true,
        });
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(interaction.output_text);
      } catch (parseErr) {
        throw new TutorError({
          code: "INVALID_RESPONSE",
          title: "Malformed Response",
          userMessage:
            "Received an incomplete diagnosis from Gemini. Click Try Again to retry.",
          retryable: true,
          cause: parseErr,
        });
      }

      if (!isValidTutorResponse(parsed)) {
        throw new TutorError({
          code: "INVALID_RESPONSE",
          title: "Incomplete Diagnosis",
          userMessage:
            "The AI response was missing required Proof Gate fields. Please try again.",
          retryable: true,
        });
      }

      if (parsed.status !== "unverifiable") responseCache.set(cacheKey, parsed);
      return parsed;
    } catch (err) {
      const tutorErr = classifyError(err);
      lastError = tutorErr;

      if (!FALLBACK_ELIGIBLE_CODES.has(tutorErr.code)) {
        throw tutorErr;
      }
      console.warn(
        `Model ${model} failed (${tutorErr.code}), trying fallback...`,
      );
    }
  }

  throw (
    lastError ??
    new TutorError({
      code: "OVERLOADED",
      title: "Models Unavailable",
      userMessage:
        "All Gemini models are currently busy. Please try again in a moment.",
      retryable: true,
    })
  );
}
