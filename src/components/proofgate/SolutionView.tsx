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

      {solution.relatedTopics && solution.relatedTopics.length > 0 && (
        <div className="space-y-1.5 border-t border-line pt-3">
          <span className="text-[11px] font-medium uppercase tracking-wide text-ink-muted">
            Topics to Review
          </span>
          <div className="flex flex-wrap gap-1.5">
            {solution.relatedTopics.map((topic, idx) => (
              <span
                key={idx}
                className="rounded-full border border-line bg-surface px-2.5 py-1 leading-none text-[11px] font-medium text-ink"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>
      )}

      {solution.practiceProblems && solution.practiceProblems.length > 0 && (
        <div className="space-y-2 border-t border-line pt-3">
          <span className="text-[11px] font-medium uppercase tracking-wide text-ink-muted">
            Similar Problems to Practice
          </span>
          <ul className="space-y-2">
            {solution.practiceProblems.map((prob, idx) => (
              <li
                key={idx}
                className="rounded-lg border border-line bg-surface p-2.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-ink">{prob.title}</span>
                  <span className="rounded-full bg-canvas px-2 py-0.5 text-[10px] font-medium text-ink-muted">
                    {prob.difficulty}
                  </span>
                </div>
                <p className="mt-1 text-ink-muted">{prob.focus}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
