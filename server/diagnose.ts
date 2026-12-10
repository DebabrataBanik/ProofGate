import { GoogleGenAI } from "@google/genai";
import type { TutorRequest, TutorResponse } from "../src/types/tutor.js";
import { TutorError, classifyError } from "../src/lib/error.js";
import { buildSystemInstruction, buildUserPrompt } from "../src/lib/prompt.js";
import { tutorJsonSchema, isValidTutorResponse } from "../src/lib/schema.js";

const REQUEST_TIMEOUT_MS = 25_000;

const FALLBACK_ELIGIBLE_CODES = new Set([
  "OVERLOADED",
  "RATE_LIMIT",
  "EMPTY_RESPONSE",
  "TIMEOUT",
]);

const MODEL_FALLBACK_CHAIN = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
] as const;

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

export async function diagnose(req: TutorRequest): Promise<TutorResponse> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new TutorError({
      code: "AUTH",
      title: "Server Misconfigured",
      userMessage: "The server is missing its Gemini API key.",
      retryable: false,
    });
  }

  const ai = new GoogleGenAI({ apiKey });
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

      const draft = parsed as {
        matchesProblem?: unknown;
        codeIntent?: unknown;
      } | null;
      if (
        draft?.matchesProblem === false &&
        typeof draft.codeIntent === "string"
      ) {
        const intent = draft.codeIntent
          .trim()
          .replace(
            /^(the|your) code (computes|does|returns|finds|implements)\s+/i,
            "",
          )
          .replace(/\.$/, "");
        return {
          status: "unverifiable",
          explanation: `Your code appears to do this: ${intent}. The problem statement asks for something different. Check that the problem and the code belong together, then diagnose again.`,
        } as TutorResponse;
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
