import { useState } from "react";
import { Bug, ChevronDown, ChevronUp, Lightbulb } from "lucide-react";
import type { TutorResponse } from "../../types/tutor";

type VerifiableStatus = Exclude<TutorResponse["status"], "unverifiable">;

const STATUS_UI: Record<
  VerifiableStatus,
  {
    label: string;
    badgeClass: string;
    snippetHeading: string;
    traceToggleLabel: string;
  }
> = {
  bug: {
    label: "Bug Found",
    badgeClass: "bg-danger-soft text-danger",
    snippetHeading: "Where it breaks",
    traceToggleLabel: "debug walkthrough",
  },
  suboptimal: {
    label: "Works, But Suboptimal",
    badgeClass: "bg-edited-soft text-edited",
    snippetHeading: "Performance bottleneck",
    traceToggleLabel: "execution walkthrough",
  },
  optimal: {
    label: "Correct & Optimal",
    badgeClass: "bg-approved-soft text-approved",
    snippetHeading: "Reviewed logic",
    traceToggleLabel: "edge-case trace",
  },
};

interface DiagnosisViewProps {
  result: TutorResponse;
  status: VerifiableStatus;
}

export function DiagnosisView({ result, status }: DiagnosisViewProps) {
  const [showAnalogy, setShowAnalogy] = useState(false);
  const [showDebug, setShowDebug] = useState(false);

  const ui = STATUS_UI[status];
  const isBug = result.status === "bug";
  const isOptimal = result.status === "optimal";

  return (
    <div className="space-y-4 rounded-lg border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${ui.badgeClass}`}
        >
          {ui.label}
        </span>
        <span className="inline-block rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent">
          {result.conceptName}
        </span>
      </div>

      <h2 className="text-base font-semibold text-ink">
        {result.misconceptionTitle}
      </h2>

      {result.problematicSnippet && (
        <div className="space-y-1">
          <span className="block text-[10px] font-medium uppercase tracking-wide text-ink-muted">
            {ui.snippetHeading}
          </span>
          <pre className="overflow-x-auto rounded-md border border-line bg-canvas p-3 font-mono text-xs text-ink">
            {result.problematicSnippet}
          </pre>
        </div>
      )}

      <p className="text-sm leading-relaxed text-ink-muted">
        {result.explanation}
      </p>

      {result.additionalIssues.length > 0 && (
        <div className="space-y-1 rounded-md border border-danger/25 bg-danger-soft/30 p-3">
          <span className="block text-[10px] font-medium uppercase tracking-wide text-danger">
            Other issues spotted ({result.additionalIssues.length})
          </span>
          <ul className="space-y-2">
            {result.additionalIssues.map((issue, idx) => (
              <li key={idx} className="space-y-1 text-xs">
                <code className="block rounded bg-canvas px-2 py-1 font-mono text-ink">
                  {issue.snippet}
                </code>
                <p className="text-ink-muted">{issue.summary}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Collapsible Real-World Analogy (hidden when already optimal) */}
      {!isOptimal && (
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
      )}

      {/* Collapsible Debug Walkthrough + Input/Expected/Actual Proof Strip */}
      <div className="border-t border-line pt-3">
        <button
          type="button"
          onClick={() => setShowDebug((prev) => !prev)}
          className="flex w-full items-center justify-between text-xs font-medium text-accent hover:text-accent-strong"
        >
          <span className="inline-flex items-center gap-1.5">
            <Bug className="h-3.5 w-3.5" />
            {showDebug
              ? `Hide ${ui.traceToggleLabel}`
              : `Show ${ui.traceToggleLabel}`}
          </span>
          {showDebug ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>

        {showDebug && (
          <div className="mt-3 space-y-2.5">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="rounded-md border border-line bg-canvas px-3 py-2 font-mono text-xs">
                <div className="text-[11px] font-sans text-ink-muted">
                  Sample Input
                </div>
                <div className="mt-0.5 text-ink">
                  {result.debugWalkthrough.sampleInput}
                </div>
              </div>
              <div className="rounded-md border border-line bg-canvas px-3 py-2 font-mono text-xs">
                <div className="text-[11px] font-sans text-ink-muted">
                  Expected
                </div>
                <div className="mt-0.5 text-approved">
                  {result.debugWalkthrough.expectedOutput}
                </div>
              </div>
              <div
                className={`rounded-md border px-3 py-2 font-mono text-xs ${
                  isBug
                    ? "border-danger/40 bg-danger-soft/40"
                    : "border-line bg-canvas"
                }`}
              >
                <div className="text-[11px] font-sans text-ink-muted">
                  Your Output
                </div>
                <div className={`mt-0.5 ${isBug ? "text-danger" : "text-ink"}`}>
                  {result.debugWalkthrough.actualOutput}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto rounded-md border border-line">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-line bg-canvas text-ink-muted">
                  <tr>
                    <th className="px-2.5 py-1.5 font-medium">#</th>
                    <th className="px-2.5 py-1.5 font-medium">State</th>
                    <th className="px-2.5 py-1.5 font-medium">What Happens</th>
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
                      <td className="px-2.5 py-2 font-mono">{row.state}</td>
                      <td className="px-2.5 py-2">{row.action}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
