import type { TutorResponse } from "../types/tutor.ts";

export const tutorJsonSchema = {
  type: "object",
  properties: {
    // 1. TRACE FIRST so Gemini executes the code BEFORE writing the diagnosis
    codeIntent: {
      type: "string",
      description:
        "A short phrase (under 20 words) describing what the code computes, for example 'the index of a target in a sorted array, or -1'. Base it only on reading the learner's code: its input and what it returns. Do not use the problem statement here.",
    },
    matchesProblem: {
      type: "boolean",
      description:
        "false only if the code takes a different kind of input, returns a different kind of result, or does an unrelated task compared to the problem statement. A wrong, partial, or inefficient attempt at the stated problem is still true.",
    },
    debugWalkthrough: {
      type: "object",
      description:
        "A literal step-by-step dry run of the learner's EXACT code on the smallest failing input (2-5 elements/chars). NEVER include corrected code.",
      properties: {
        sampleInput: {
          type: "string",
          description:
            "Smallest concrete input that exposes the issue (or tests an edge case if optimal)",
        },
        expectedOutput: {
          type: "string",
          description: "The correct output expected for sampleInput.",
        },
        actualOutput: {
          type: "string",
          description:
            "The EXACT output produced by literally executing the learner's code on sampleInput.",
        },
        steps: {
          type: "array",
          description: "3 to 6 concise trace rows showing literal execution.",
          items: {
            type: "object",
            properties: {
              step: { type: "integer", description: "1-based step number." },
              state: {
                type: "string",
                description:
                  'Key variable values at this step, e.g. "i=1, freq=2, count=0".',
              },
              action: {
                type: "string",
                description:
                  "Short 1-line description of what the learner's code literally executes here.",
              },
              isBugPoint: {
                type: "boolean",
                description:
                  "Set to true ONLY on the exact step where behavior diverges from expected logic.",
              },
            },
            required: ["step", "state", "action", "isBugPoint"],
          },
        },
      },
      required: ["sampleInput", "expectedOutput", "actualOutput", "steps"],
    },

    // 2. CLASSIFY AFTER TRACING
    status: {
      type: "string",
      enum: ["bug", "suboptimal", "optimal", "unverifiable"],
      description:
        '"bug" if actualOutput differs from expectedOutput or core logic/approach fails. "suboptimal" ONLY if 100% functionally correct on all cases but slower/heavier than optimal. "optimal" if correct and optimal. "unverifiable" if code is incomplete or cannot be traced with 100% certainty.',
    },
    conceptName: {
      type: "string",
      description:
        'Short 2-4 word name of the DSA concept (e.g., "Binary Search Boundaries").',
    },
    misconceptionTitle: {
      type: "string",
      description:
        "A punchy 1-line title describing the core bug, approach flaw, bottleneck, or verification state.",
    },
    problematicSnippet: {
      type: "string",
      description:
        'The exact 1-3 lines from the learner’s code where logic breaks (without line numbers). If the entire approach is flawed or status is "optimal"/"unverifiable", return the core block or "Approach-level issue".',
    },
    explanation: {
      type: "string",
      description:
        "Clear 2-4 sentence explanation referencing the learner's exact variable names and tying directly to sampleInput, expectedOutput, and actualOutput. NEVER include corrected code.",
    },
    additionalIssues: {
      type: "array",
      description:
        "Any OTHER distinct functional bugs in the learner's code besides the primary bug (e.g., an extra off-by-one or wrong loop keyword). Return an empty array [] if there is only one bug or none. NEVER include corrected code.",
      items: {
        type: "object",
        properties: {
          snippet: {
            type: "string",
            description: "The exact 1-line snippet from the learner's code.",
          },
          summary: {
            type: "string",
            description:
              "1 concise sentence explaining what this second issue breaks, without giving the fix.",
          },
        },
        required: ["snippet", "summary"],
      },
    },
    analogyExplanation: {
      type: "string",
      description:
        "A simple 2-3 sentence real-world analogy (ELI5) that explains the same flaw without coding jargon. NEVER include corrected code.",
    },

    // 3. PROOF GATE GROUNDED IN THE TRACE ABOVE
    proofGate: {
      type: "array",
      description:
        "Exactly 2 multiple-choice verification questions. Question 1 (dry-run) MUST use the exact debugWalkthrough.sampleInput above, never invent a new untraced input. Question 2 (fix) must describe a fix that genuinely works in the learner's code.",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          type: { type: "string", enum: ["dry-run", "fix"] },
          question: { type: "string" },
          options: {
            type: "array",
            items: { type: "string" },
            description: "Exactly 4 concise answer choices.",
          },
          correctIndex: {
            type: "integer",
            description: "Zero-based index (0 to 3) of the correct option.",
          },
          hint: {
            type: "string",
            description: "A gentle nudge if the learner clicks Need a Hint.",
          },
          wrongFeedback: {
            type: "string",
            description:
              "1-sentence explanation of why a wrong choice fails, without giving away the answer.",
          },
        },
        required: [
          "id",
          "type",
          "question",
          "options",
          "correctIndex",
          "hint",
          "wrongFeedback",
        ],
      },
    },

    unlockedSolution: {
      type: "object",
      properties: {
        optimalCode: {
          type: "string",
          description:
            "Clean, idiomatic optimal code in the user's chosen programming language. Use real line breaks and 4-space indentation, one statement per line. Do not escape newlines. No markdown fences.",
        },
        timeComplexity: { type: "string", description: "e.g. O(log n)" },
        spaceComplexity: { type: "string", description: "e.g. O(1)" },
        keyTakeaway: {
          type: "string",
          description:
            "One memorable rule of thumb the learner should remember next time.",
        },
        relatedTopics: {
          type: "array",
          description:
            "2 to 3 concise DSA topic or concept names to study further (e.g. 'Inclusive Binary Search', 'Loop Invariants'). Plain topic names only, no URLs.",
          items: { type: "string" },
        },
        practiceProblems: {
          type: "array",
          description:
            "1 to 2 classic, platform-agnostic DSA practice problem names that reinforce this pattern or bug. Plain names only, no URLs or site names.",
          items: {
            type: "object",
            properties: {
              title: {
                type: "string",
                description:
                  "Standard problem name only (e.g. 'Search Insert Position').",
              },
              difficulty: {
                type: "string",
                enum: ["Easy", "Medium", "Hard"],
              },
              focus: {
                type: "string",
                description:
                  "1 concise sentence on what invariant or edge case this problem drills.",
              },
            },
            required: ["title", "difficulty", "focus"],
          },
        },
      },
      required: [
        "optimalCode",
        "timeComplexity",
        "spaceComplexity",
        "keyTakeaway",
        "relatedTopics",
        "practiceProblems",
      ],
    },
  },
  required: [
    "codeIntent",
    "matchesProblem",
    "debugWalkthrough",
    "status",
    "conceptName",
    "misconceptionTitle",
    "problematicSnippet",
    "explanation",
    "additionalIssues",
    "analogyExplanation",
    "proofGate",
    "unlockedSolution",
  ],
};

export function isValidTutorResponse(data: unknown): data is TutorResponse {
  if (!data || typeof data !== "object") return false;
  const d = data as Partial<TutorResponse>;

  if (d.status === "unverifiable") {
    return typeof d.explanation === "string" && d.explanation.trim().length > 0;
  }

  const isVerifiableStatus =
    d.status === "bug" || d.status === "suboptimal" || d.status === "optimal";

  const hasValidWalkthrough =
    typeof d.debugWalkthrough?.sampleInput === "string" &&
    typeof d.debugWalkthrough?.expectedOutput === "string" &&
    typeof d.debugWalkthrough?.actualOutput === "string" &&
    Array.isArray(d.debugWalkthrough?.steps);

  const hasValidAdditionalIssues =
    Array.isArray(d.additionalIssues) &&
    d.additionalIssues.every(
      (item) =>
        typeof item?.snippet === "string" && typeof item?.summary === "string",
    );

  const hasValidGate =
    Array.isArray(d.proofGate) &&
    d.proofGate.length === 2 &&
    d.proofGate.every(
      (q) =>
        typeof q?.id === "string" &&
        typeof q?.question === "string" &&
        Array.isArray(q?.options) &&
        q.options.length === 4 &&
        typeof q?.correctIndex === "number" &&
        q.correctIndex >= 0 &&
        q.correctIndex < 4,
    );

  return (
    isVerifiableStatus &&
    typeof d.conceptName === "string" &&
    typeof d.explanation === "string" &&
    hasValidWalkthrough &&
    hasValidAdditionalIssues &&
    hasValidGate &&
    typeof d.unlockedSolution?.optimalCode === "string" &&
    typeof d.unlockedSolution?.keyTakeaway === "string"
  );
}
