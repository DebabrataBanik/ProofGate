import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bug,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Lock,
  Unlock,
  XCircle,
  Lightbulb,
} from "lucide-react";
import type { TutorResponse } from "../types/tutor";

interface ProofGateProps {
  result: TutorResponse;
  onProven: (conceptName: string, tier: "clean" | "guided") => void;
}

export function ProofGate({ result, onProven }: ProofGateProps) {
  // 0 = Diagnosis, 1..N = Proof Gate Questions, N+1 = Unlocked Solution
  const [step, setStep] = useState(0);
  const [showDebug, setShowDebug] = useState(false);
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [showHint, setShowHint] = useState<Record<string, boolean>>({});
  const [hasNotified, setHasNotified] = useState(false);
  const [strikes, setStrikes] = useState<Record<string, number>>({});
  const [totalMistakes, setTotalMistakes] = useState(0);
  const [showAnalogy, setShowAnalogy] = useState(false);

  const totalQuestions = result.proofGate.length;
  const solutionStep = totalQuestions + 1;

  const isUnlocked =
    hasNotified ||
    result.proofGate.every((q) => selected[q.id] === q.correctIndex);

  const handleSelect = (questionId: string, optionIdx: number) => {
    if (hasNotified) return;
    const question = result.proofGate.find((q) => q.id === questionId);
    if (!question) return;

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
      const usedAnyHint = Object.values(showHint).some(Boolean);
      const tier = totalMistakes === 0 && !usedAnyHint ? "clean" : "guided";
      onProven(result.conceptName, tier);
    }
  };

  const stepLabels = [
    "Diagnosis",
    ...result.proofGate.map((_, i) => `Check ${i + 1}`),
    "Solution",
  ];

  // Current question when on steps 1..totalQuestions
  const currentQuestion =
    step >= 1 && step <= totalQuestions ? result.proofGate[step - 1] : null;
  const currentPicked = currentQuestion
    ? selected[currentQuestion.id]
    : undefined;
  const isCurrentCorrect = currentQuestion
    ? currentPicked === currentQuestion.correctIndex
    : false;
  const isCurrentWrong = currentPicked !== undefined && !isCurrentCorrect;
  const currentStrikes = currentQuestion
    ? (strikes[currentQuestion.id] ?? 0)
    : 0;
  const isLockedOut = currentStrikes >= 2 && !isCurrentCorrect;

  const isOptimal = result.status === "optimal";

  return (
    <div className="flex h-full flex-col justify-between space-y-5">
      {/* Stepper Header */}
      <div className="flex items-center gap-1.5 border-b border-line pb-3">
        {stepLabels.map((label, idx) => {
          const isLockedTab = idx === solutionStep && !isUnlocked;
          const isActive = step === idx;
          const isCompleted =
            idx === 0
              ? step > 0
              : idx <= totalQuestions
                ? selected[result.proofGate[idx - 1].id] ===
                  result.proofGate[idx - 1].correctIndex
                : isUnlocked;

          return (
            <button
              key={label}
              type="button"
              disabled={isLockedTab}
              onClick={() => setStep(idx)}
              className={`flex flex-1 items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium transition ${
                isActive
                  ? "bg-accent text-white"
                  : isLockedTab
                    ? "cursor-not-allowed bg-canvas text-ink-faint"
                    : isCompleted
                      ? "bg-approved-soft text-approved"
                      : "bg-surface text-ink-muted hover:text-ink"
              }`}
            >
              {isLockedTab && <Lock className="h-3 w-3" />}
              {idx === solutionStep && isUnlocked && (
                <Unlock className="h-3 w-3" />
              )}
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Step Content */}
      <div className="flex-1">
        {/* STEP 0: Diagnosis + Collapsible Analogy & Debug Walkthrough */}
        {step === 0 && (
          <div className="space-y-4 rounded-lg border border-line bg-surface p-4">
            <span
              className={`inline-block rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium ${
                isOptimal
                  ? "bg-approved-soft text-approved"
                  : "bg-accent-soft text-accent"
              }`}
            >
              {result.conceptName}
            </span>
            <h2 className="text-base font-semibold text-ink">
              {result.misconceptionTitle}
            </h2>

            <pre className="overflow-x-auto rounded-md border border-line bg-canvas p-3 font-mono text-xs text-ink">
              {result.problematicSnippet}
            </pre>

            <p className="text-sm leading-relaxed text-ink-muted">
              {result.explanation}
            </p>

            {!isOptimal && (
              <>
                {/* Collapsible Real-World Analogy */}
                <div className="border-t border-line pt-3">
                  <button
                    type="button"
                    onClick={() => setShowAnalogy((prev) => !prev)}
                    className="flex w-full items-center justify-between text-xs font-medium text-edited hover:opacity-80"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Lightbulb className="h-3.5 w-3.5" />
                      {showAnalogy
                        ? "Hide real-world analogy"
                        : "Still confused? View real-world analogy"}
                    </span>
                    {showAnalogy ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>

                  {showAnalogy && (
                    <p className="mt-2 rounded-md border border-edited/30 bg-edited-soft/60 p-3 text-xs leading-relaxed text-ink">
                      {result.analogyExplanation}
                    </p>
                  )}
                </div>

                {/* Collapsible Debug Walkthrough */}
                <div className="border-t border-line pt-3">
                  <button
                    type="button"
                    onClick={() => setShowDebug((prev) => !prev)}
                    className="flex w-full items-center justify-between text-xs font-medium text-accent hover:text-accent-strong"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Bug className="h-3.5 w-3.5" />
                      {showDebug
                        ? "Hide debug walkthrough"
                        : "Show debug walkthrough"}
                    </span>
                    {showDebug ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>

                  {showDebug && (
                    <div className="mt-3 space-y-2">
                      <div className="rounded-md bg-canvas px-3 py-1.5 font-mono text-xs text-ink">
                        <span className="text-ink-muted">Failing input: </span>
                        {result.debugWalkthrough.sampleInput}
                      </div>

                      <div className="overflow-x-auto rounded-md border border-line">
                        <table className="w-full text-left text-xs">
                          <thead className="border-b border-line bg-canvas text-ink-muted">
                            <tr>
                              <th className="px-2.5 py-1.5 font-medium">#</th>
                              <th className="px-2.5 py-1.5 font-medium">
                                State
                              </th>
                              <th className="px-2.5 py-1.5 font-medium">
                                What Happens
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-line">
                            {result.debugWalkthrough.steps.map((row) => (
                              <tr
                                key={row.step}
                                className={
                                  row.isBugPoint
                                    ? "bg-danger-soft/60 text-danger"
                                    : "bg-surface text-ink"
                                }
                              >
                                <td className="px-2.5 py-2 font-mono font-medium">
                                  {row.step}
                                </td>
                                <td className="px-2.5 py-2 font-mono">
                                  {row.state}
                                </td>
                                <td className="px-2.5 py-2">{row.action}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* STEPS 1..N: Individual Proof Gate Question */}
        {currentQuestion && (
          <div className="rounded-lg border border-line bg-surface p-4">
            <div className="mb-3 flex items-start justify-between gap-2">
              <p className="text-sm font-medium text-ink">
                {step}. {currentQuestion.question}
              </p>
              <button
                type="button"
                onClick={() =>
                  setShowHint((prev) => ({
                    ...prev,
                    [currentQuestion.id]: !prev[currentQuestion.id],
                  }))
                }
                className="inline-flex shrink-0 items-center gap-1 text-xs text-ink-muted hover:text-accent"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                Hint
              </button>
            </div>

            {showHint[currentQuestion.id] && (
              <p className="mb-3 rounded-md bg-edited-soft px-3 py-2 text-xs text-edited">
                {currentQuestion.hint}
              </p>
            )}

            <div className="space-y-2">
              {currentQuestion.options.map((opt, optIdx) => {
                const isPicked = currentPicked === optIdx;
                let style =
                  "border-line bg-canvas text-ink hover:border-line-strong";
                if (isPicked && isCurrentCorrect) {
                  style =
                    "border-approved bg-approved-soft text-approved font-medium";
                } else if (isPicked && isCurrentWrong) {
                  style = "border-danger bg-danger-soft text-danger";
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleSelect(currentQuestion.id, optIdx)}
                    className={`flex w-full items-center justify-between rounded-md border px-3 py-2.5 text-left text-xs transition ${style}`}
                    disabled={isLockedOut}
                  >
                    <span className="font-mono">{opt}</span>
                    {isPicked && isCurrentCorrect && (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    )}
                    {isPicked && isCurrentWrong && (
                      <XCircle className="h-4 w-4 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {isCurrentWrong && (
              <p className="mt-3 text-xs text-danger">
                {currentQuestion.wrongFeedback}
              </p>
            )}

            {isLockedOut && (
              <div className="mt-3 flex items-center justify-between rounded-md border border-edited/40 bg-edited-soft px-3 py-2 text-xs text-edited">
                <span>
                  2 wrong guesses — review the trace table before retrying.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setStrikes((prev) => ({
                      ...prev,
                      [currentQuestion.id]: 0,
                    }));
                    setSelected((prev) => {
                      const copy = { ...prev };
                      delete copy[currentQuestion.id];
                      return copy;
                    });
                    setStep(0);
                  }}
                  className="ml-2 shrink-0 rounded bg-accent px-2.5 py-1 font-medium text-white hover:bg-accent-strong"
                >
                  Review Diagnosis
                </button>
              </div>
            )}
          </div>
        )}

        {/* FINAL STEP: Unlocked Solution */}
        {step === solutionStep && isUnlocked && (
          <div className="space-y-3 rounded-lg border border-approved/40 bg-approved-soft/40 p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-approved">
                Optimal Solution Unlocked
              </h3>
              <div className="flex gap-2 font-mono text-xs text-ink-muted">
                <span>Time: {result.unlockedSolution.timeComplexity}</span>
                <span>Space: {result.unlockedSolution.spaceComplexity}</span>
              </div>
            </div>
            <pre className="overflow-x-auto rounded-md border border-line bg-canvas p-3 font-mono text-xs text-ink">
              {result.unlockedSolution.optimalCode}
            </pre>
            <p className="text-xs leading-relaxed text-ink">
              <strong>Key Takeaway:</strong>{" "}
              {result.unlockedSolution.keyTakeaway}
            </p>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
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
