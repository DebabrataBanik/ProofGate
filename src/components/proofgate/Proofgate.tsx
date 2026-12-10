import { useState } from "react";
import { AlertTriangle, ArrowLeft, ArrowRight } from "lucide-react";
import type { TutorResponse } from "../../types/tutor";
import { StepperHeader } from "./StepperHeader";
import { DiagnosisView } from "./DiagnosisView";
import { Questions } from "./Questions";
import { SolutionView } from "./SolutionView";

interface ProofGateProps {
  result: TutorResponse;
  onProven: (conceptName: string, tier: "clean" | "guided") => void;
  onReset?: () => void;
}

export function Proofgate({ result, onProven, onReset }: ProofGateProps) {
  // 0 = Diagnosis, 1..N = Proof Gate Questions, N+1 = Unlocked Solution
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [showHint, setShowHint] = useState<Record<string, boolean>>({});
  const [hasNotified, setHasNotified] = useState(false);
  const [strikes, setStrikes] = useState<Record<string, number>>({});
  const [totalMistakes, setTotalMistakes] = useState(0);
  const [hintUsed, setHintUsed] = useState(false);

  // Bail out cleanly when code cannot be verified — never show guessed traces or quizzes
  if (result.status === "unverifiable") {
    return (
      <div className="space-y-3 rounded-lg border border-line bg-surface p-5">
        <div className="flex items-center gap-2 text-edited">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <h2 className="text-sm font-semibold">Could Not Verify This Code</h2>
        </div>
        <p className="text-sm leading-relaxed text-ink-muted">
          {result.explanation}
        </p>
        <p className="rounded-md bg-canvas px-3 py-2 text-xs text-ink-muted">
          Tip: Make sure the problem statement matches your code, and paste the
          full self-contained function. A failing test case (Input, Expected
          Output, Your Output) also helps.
        </p>
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 rounded-md border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-ink hover:border-line-strong"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Edit Code
          </button>
        )}
      </div>
    );
  }

  const totalQuestions = result.proofGate.length;
  const solutionStep = totalQuestions + 1;

  const isUnlocked =
    hasNotified ||
    result.proofGate.every((q) => selected[q.id] === q.correctIndex);

  const handleSelect = (questionId: string, optionIdx: number) => {
    if (hasNotified) return;
    const question = result.proofGate.find((q) => q.id === questionId);
    if (!question) return;

    // Ignore clicks if this question is already answered correctly or locked out
    if (selected[questionId] === question.correctIndex) return;
    if ((strikes[questionId] ?? 0) >= 2) return;

    const isRight = optionIdx === question.correctIndex;
    const nextSelected = { ...selected, [questionId]: optionIdx };
    setSelected(nextSelected);

    if (!isRight) {
      setTotalMistakes((m) => m + 1);
      setStrikes((prev) => ({
        ...prev,
        [questionId]: (prev[questionId] ?? 0) + 1,
      }));
      return;
    }

    const allPassed = result.proofGate.every(
      (q) => nextSelected[q.id] === q.correctIndex,
    );
    if (allPassed && !hasNotified) {
      setHasNotified(true);
      const tier = totalMistakes === 0 && !hintUsed ? "clean" : "guided";
      onProven(result.conceptName, tier);
    }
  };

  const handleReviewDiagnosis = (questionId: string) => {
    setStrikes((prev) => ({ ...prev, [questionId]: 0 }));
    setSelected((prev) => {
      const copy = { ...prev };
      delete copy[questionId];
      return copy;
    });
    setStep(0);
  };

  const stepLabels = [
    "Diagnosis",
    ...result.proofGate.map((_, i) => `Check ${i + 1}`),
    "Solution",
  ];

  const completedSteps = stepLabels.map((_, idx) => {
    if (idx === 0) return step > 0;
    if (idx <= totalQuestions) {
      const q = result.proofGate[idx - 1];
      return selected[q.id] === q.correctIndex;
    }
    return isUnlocked;
  });

  const currentQuestion =
    step >= 1 && step <= totalQuestions ? result.proofGate[step - 1] : null;
  const isCurrentCorrect = currentQuestion
    ? selected[currentQuestion.id] === currentQuestion.correctIndex
    : false;

  return (
    <div className="flex h-full flex-col justify-between space-y-5">
      <StepperHeader
        labels={stepLabels}
        currentStep={step}
        completedSteps={completedSteps}
        isUnlocked={isUnlocked}
      />

      <div className="flex-1">
        {step === 0 && <DiagnosisView result={result} status={result.status} />}

        {currentQuestion && (
          <Questions
            questionNumber={step}
            question={currentQuestion}
            selectedOption={selected[currentQuestion.id]}
            strikes={strikes[currentQuestion.id] ?? 0}
            showHint={Boolean(showHint[currentQuestion.id])}
            onToggleHint={() => {
              setHintUsed(true);
              setShowHint((prev) => ({
                ...prev,
                [currentQuestion.id]: !prev[currentQuestion.id],
              }));
            }}
            onSelect={(optIdx) => handleSelect(currentQuestion.id, optIdx)}
            onReviewDiagnosis={() => handleReviewDiagnosis(currentQuestion.id)}
          />
        )}

        {step === solutionStep && isUnlocked && (
          <SolutionView solution={result.unlockedSolution} />
        )}
      </div>

      {/* Single-source navigation: Back and Next only */}
      <div className="flex items-center justify-between border-t border-line pt-3">
        <button
          type="button"
          disabled={step === 0}
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          className="inline-flex items-center gap-1 rounded-md border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink transition hover:border-line-strong disabled:opacity-40"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>

        {step < solutionStep && (
          <button
            type="button"
            disabled={currentQuestion !== null && !isCurrentCorrect}
            onClick={() => setStep((s) => s + 1)}
            className="inline-flex items-center gap-1 rounded-md bg-accent px-4 py-1.5 text-xs font-medium text-white transition hover:bg-accent-strong disabled:opacity-40"
          >
            {step === 0
              ? "Start Proof Gate"
              : step === totalQuestions
                ? "Unlock Solution"
                : "Next Check"}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
