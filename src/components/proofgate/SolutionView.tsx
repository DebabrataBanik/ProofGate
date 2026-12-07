import type { TutorResponse } from "../../types/tutor";

interface SolutionViewProps {
  solution: TutorResponse["unlockedSolution"];
}

export function SolutionView({ solution }: SolutionViewProps) {
  return (
    <div className="space-y-3 rounded-lg border border-approved/40 bg-approved-soft/40 p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-approved">
          Optimal Solution Unlocked
        </h3>
        <div className="flex gap-2 font-mono text-xs text-ink-muted">
          <span>Time: {solution.timeComplexity}</span>
          <span>Space: {solution.spaceComplexity}</span>
        </div>
      </div>

      <pre className="overflow-x-auto rounded-md border border-line bg-canvas p-3 font-mono text-xs text-ink">
        {solution.optimalCode}
      </pre>

      <p className="text-xs leading-relaxed text-ink">
        <strong>Key Takeaway:</strong> {solution.keyTakeaway}
      </p>
    </div>
  );
}
