import type { TutorResponse } from "../types/tutor";

export const tutorJsonSchema = {
  type: "object",
  properties: {
    status: {
      type: "string",
      enum: ["bug", "suboptimal", "optimal"],
      description:
        '"bug" if the code gives wrong output, has an off-by-one/overflow error, or fails edge cases. "suboptimal" ONLY if it is 100% functionally correct but has worse time/space complexity. "optimal" if it is both correct and optimal.',
    },
    conceptName: {
      type: "string",
      description:
        'Short 2-4 word name of the DSA concept (e.g., "Binary Search Boundaries").',
    },
    misconceptionTitle: {
      type: "string",
      description:
        "A punchy 1-line title describing the exact bug in the learner’s thinking.",
    },
    problematicSnippet: {
      type: "string",
      description:
        "The exact 1-2 lines from the user’s code where the logic breaks.",
    },
    explanation: {
      type: "string",
      description:
        "A clear 3-4 sentence explanation of WHY the logic fails. NEVER include the corrected full code here.",
    },
    analogyExplanation: {
      type: "string",
      description:
        "A simple 2-3 sentence real-world analogy (ELI5) that explains the same bug without any coding jargon. NEVER include the corrected code.",
    },
    debugWalkthrough: {
      type: "object",
      description:
        "A compact step-by-step dry run on a tiny failing input (2-4 elements) showing variable values until the bug triggers. NEVER include the corrected code.",
      properties: {
        sampleInput: {
          type: "string",
          description:
            'Tiny concrete failing input, e.g. "nums = [2, 5, 9], target = 9".',
        },
        steps: {
          type: "array",
          description: "3 to 5 concise trace rows leading up to the bug.",
          items: {
            type: "object",
            properties: {
              step: { type: "integer", description: "1-based step number." },
              state: {
                type: "string",
                description:
                  'Key variable values at this step, e.g. "left=0, right=2, mid=1".',
              },
              action: {
                type: "string",
                description:
                  "Short 1-line description of what the code does on this step.",
              },
              isBugPoint: {
                type: "boolean",
                description:
                  "Set to true ONLY on the step where the logic breaks.",
              },
            },
            required: ["step", "state", "action", "isBugPoint"],
          },
        },
      },
      required: ["sampleInput", "steps"],
    },
    proofGate: {
      type: "array",
      description:
        "Exactly 2 multiple-choice verification questions (1 dry-run trace, 1 conceptual/1-line fix).",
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
            "Clean, optimal code in the user’s chosen programming language.",
        },
        timeComplexity: { type: "string", description: "e.g. O(log n)" },
        spaceComplexity: { type: "string", description: "e.g. O(1)" },
        keyTakeaway: {
          type: "string",
          description:
            "One memorable rule of thumb the learner should remember next time.",
        },
      },
      required: [
        "optimalCode",
        "timeComplexity",
        "spaceComplexity",
        "keyTakeaway",
      ],
    },
  },
  required: [
    "status",
    "conceptName",
    "misconceptionTitle",
    "problematicSnippet",
    "explanation",
    "analogyExplanation",
    "debugWalkthrough",
    "proofGate",
    "unlockedSolution",
  ],
};

export function isValidTutorResponse(data: unknown): data is TutorResponse {
  if (!data || typeof data !== "object") return false;
  const d = data as Partial<TutorResponse>;
  return (
    (d.status === "bug" ||
      d.status === "suboptimal" ||
      d.status === "optimal") &&
    typeof d.conceptName === "string" &&
    typeof d.explanation === "string" &&
    Array.isArray(d.proofGate) &&
    d.proofGate.length > 0 &&
    typeof d.unlockedSolution?.optimalCode === "string"
  );
}
