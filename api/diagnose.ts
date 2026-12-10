import type { CodeLanguage, ExplanationLanguage } from "../src/types/tutor.js";
import { diagnose } from "../server/diagnose.js";
import { classifyError, type TutorErrorCode } from "../src/lib/error.js";

const MAX_PROBLEM_CHARS = 2000;
const MAX_CODE_CHARS = 8000;
const CODE_LANGUAGES = ["Java", "JavaScript", "TypeScript", "C++", "Python"];
const EXPLANATION_LANGUAGES = ["english", "hinglish"];

const STATUS_BY_CODE: Partial<Record<TutorErrorCode, number>> = {
  BAD_REQUEST: 400,
  RATE_LIMIT: 429,
  TIMEOUT: 504,
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function badRequest(userMessage: string): Response {
  return json(
    {
      error: {
        code: "BAD_REQUEST",
        title: "Invalid Request",
        userMessage,
        retryable: false,
      },
    },
    400,
  );
}

export async function POST(request: Request): Promise<Response> {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return badRequest("Request body must be valid JSON.");
  }

  const { problemStatement, userCode, codeLanguage, explanationLanguage } =
    body;

  if (
    typeof problemStatement !== "string" ||
    typeof userCode !== "string" ||
    typeof codeLanguage !== "string" ||
    typeof explanationLanguage !== "string" ||
    !problemStatement.trim() ||
    !userCode.trim()
  ) {
    return badRequest("Problem statement and code are required.");
  }

  if (
    problemStatement.length > MAX_PROBLEM_CHARS ||
    userCode.length > MAX_CODE_CHARS
  ) {
    return badRequest(
      `Keep the problem under ${MAX_PROBLEM_CHARS} characters and the code under ${MAX_CODE_CHARS}.`,
    );
  }

  if (
    !CODE_LANGUAGES.includes(codeLanguage) ||
    !EXPLANATION_LANGUAGES.includes(explanationLanguage)
  ) {
    return badRequest("Unsupported language.");
  }

  try {
    const result = await diagnose({
      problemStatement,
      userCode,
      codeLanguage: codeLanguage as CodeLanguage,
      explanationLanguage: explanationLanguage as ExplanationLanguage,
    });
    return json(result);
  } catch (err) {
    const e = classifyError(err);
    return json(
      {
        error: {
          code: e.code,
          title: e.title,
          userMessage: e.userMessage,
          retryable: e.retryable,
        },
      },
      STATUS_BY_CODE[e.code] ?? 502,
    );
  }
}
