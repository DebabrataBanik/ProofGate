import { useState } from "react";
import { CheckCircle2, HelpCircle, Lock, Unlock, XCircle } from "lucide-react";
import type { TutorResponse } from "../types/tutor";

interface ProofGateProps {
  result: TutorResponse;
  onProven: (conceptName: string) => void;
}

export function ProofGate({ result, onProven }: ProofGateProps) {
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [showHint, setShowHint] = useState<Record<string, boolean>>({});
  const [hasNotified, setHasNotified] = useState(false);

  const passedCount = result.proofGate.filter(
    (q) => selected[q.id] === q.correctIndex,
  ).length;
  const isUnlocked = passedCount === result.proofGate.length;

  const handleSelect = (questionId: string, optionIdx: number) => {
    const nextSelected = { ...selected, [questionId]: optionIdx };
    setSelected(nextSelected);

    const allPassed = result.proofGate.every(
      (q) => nextSelected[q.id] === q.correctIndex,
    );
    if (allPassed && !hasNotified) {
      setHasNotified(true);
      onProven(result.conceptName);
    }
  };

  return (
    <div className="space-y-4">
      {/* Proof Gate Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-ink">
          Proof Gate ({passedCount}/{result.proofGate.length} Passed)
        </h3>
        {isUnlocked ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-approved-soft px-2.5 py-0.5 text-xs font-medium text-approved">
            <Unlock className="h-3.5 w-3.5" /> Proven
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-edited-soft px-2.5 py-0.5 text-xs font-medium text-edited">
            <Lock className="h-3.5 w-3.5" /> Locked
          </span>
        )}
      </div>

      {/* Questions */}
      {result.proofGate.map((q, idx) => {
        const picked = selected[q.id];
        const isCorrect = picked === q.correctIndex;
        const isWrong = picked !== undefined && !isCorrect;

        return (
          <div
            key={q.id}
            className="rounded-lg border border-line bg-surface p-4"
          >
            <div className="mb-2 flex items-start justify-between gap-2">
              <p className="text-sm font-medium text-ink">
                {idx + 1}. {q.question}
              </p>
              <button
                type="button"
                onClick={() =>
                  setShowHint((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                }
                className="inline-flex shrink-0 items-center gap-1 text-xs text-ink-muted hover:text-accent"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                Hint
              </button>
            </div>

            {showHint[q.id] && (
              <p className="mb-3 rounded-md bg-edited-soft px-3 py-2 text-xs text-edited">
                {q.hint}
              </p>
            )}

            <div className="space-y-2">
              {q.options.map((opt, optIdx) => {
                const isPicked = picked === optIdx;
                let style =
                  "border-line bg-canvas text-ink hover:border-line-strong";
                if (isPicked && isCorrect) {
                  style =
                    "border-approved bg-approved-soft text-approved font-medium";
                } else if (isPicked && isWrong) {
                  style = "border-danger bg-danger-soft text-danger";
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleSelect(q.id, optIdx)}
                    className={`flex w-full items-center justify-between rounded-md border px-3 py-2 text-left text-xs transition ${style}`}
                  >
                    <span className="font-mono">{opt}</span>
                    {isPicked && isCorrect && (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    )}
                    {isPicked && isWrong && (
                      <XCircle className="h-4 w-4 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {isWrong && (
              <p className="mt-2 text-xs text-danger">{q.wrongFeedback}</p>
            )}
          </div>
        );
      })}

      {/* Locked / Unlocked Solution Panel */}
      {isUnlocked ? (
        <div className="rounded-lg border border-approved/40 bg-approved-soft/40 p-4">
          <div className="mb-2 flex items-center justify-between">
            <h4 className="text-sm font-semibold text-approved">
              Optimal Solution Unlocked
            </h4>
            <div className="flex gap-2 text-xs font-mono text-ink-muted">
              <span>Time: {result.unlockedSolution.timeComplexity}</span>
              <span>Space: {result.unlockedSolution.spaceComplexity}</span>
            </div>
          </div>
          <pre className="overflow-x-auto rounded-md border border-line bg-canvas p-3 font-mono text-xs text-ink">
            {result.unlockedSolution.optimalCode}
          </pre>
          <p className="mt-3 text-xs text-ink">
            <strong>Key Takeaway:</strong> {result.unlockedSolution.keyTakeaway}
          </p>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-lg border border-dashed border-line-strong bg-canvas p-4 text-xs text-ink-muted">
          <Lock className="h-4 w-4 shrink-0" />
          <span>
            Answer both Proof Gate questions correctly to unlock the optimal
            solution.
          </span>
        </div>
      )}
    </div>
  );
}
