export type ExplanationLanguage = "english" | "hinglish";

export type CodeLanguage =
  | "Java"
  | "JavaScript"
  | "TypeScript"
  | "C++"
  | "Python";

export interface TutorRequest {
  problemStatement: string;
  userCode: string;
  codeLanguage: CodeLanguage;
  explanationLanguage: ExplanationLanguage;
}

export interface ProofQuestion {
  id: string;
  type: "dry-run" | "fix";
  question: string;
  options: string[];
  correctIndex: number;
  hint: string;
  wrongFeedback: string;
}

export interface TutorResponse {
  conceptName: string; // e.g. "Binary Search Loop Boundary"
  misconceptionTitle: string; // Short headline of the exact bug
  problematicSnippet: string; // The specific buggy line/condition from user's code
  explanation: string; // 3-4 sentence explanation (NO full code solution!)
  debugWalkthrough: string;
  proofGate: ProofQuestion[]; // Exactly 2 verification questions
  unlockedSolution: {
    optimalCode: string;
    timeComplexity: string;
    spaceComplexity: string;
    keyTakeaway: string;
  };
}

export interface ProvenConcept {
  id: string;
  conceptName: string;
  codeLanguage: CodeLanguage;
  provenAt: string; // ISO date string
}
