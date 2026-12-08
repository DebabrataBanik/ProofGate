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

export interface DebugStep {
  step: number;
  state: string; // e.g. "left=0, right=2, mid=1"
  action: string; // e.g. "nums[1] is 5 < 9, so left moves to 2"
  isBugPoint: boolean; // true on the exact step where the bug happens
}

export interface DebugWalkthrough {
  sampleInput: string; // e.g. "nums = [2, 5, 9], target = 9"
  expectedOutput: string;
  actualOutput: string;
  steps: DebugStep[];
}

export interface SecondaryIssue {
  snippet: string;
  summary: string;
}

export type DiagnosisStatus = "bug" | "suboptimal" | "optimal" | "unverifiable";

export interface TutorResponse {
  status: DiagnosisStatus;
  conceptName: string; // e.g. "Binary Search Loop Boundary"
  misconceptionTitle: string; // Short headline of the exact bug
  problematicSnippet: string; // The specific buggy line/condition from user's code
  explanation: string; // 3-4 sentence explanation (NO full code solution!)
  additionalIssues: SecondaryIssue[];
  analogyExplanation: string;
  debugWalkthrough: DebugWalkthrough;
  proofGate: ProofQuestion[]; // Exactly 2 verification questions
  unlockedSolution: {
    optimalCode: string;
    timeComplexity: string;
    spaceComplexity: string;
    keyTakeaway: string;
    relatedTopics?: string[];
    practiceProblems?: PracticeProblem[];
  };
}

export interface ProvenConcept {
  id: string;
  conceptName: string;
  codeLanguage: CodeLanguage;
  tier: "clean" | "guided";
  provenAt: string;
  problemSummary?: string;
  bugTitle?: string;
  keyTakeaway?: string;
  relatedTopics?: string[];
  practiceProblems?: PracticeProblem[];
}

export interface PracticeProblem {
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  focus: string;
}
