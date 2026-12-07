import { CheckCircle2, HelpCircle, XCircle } from "lucide-react";
import type { TutorResponse } from "../../types/tutor";

type GateQuestion = TutorResponse["proofGate"][number];

interface QuestionsProps {
  questionNumber: number;
  question: GateQuestion;
  selectedOption: number | undefined;
  strikes: number;
  showHint: boolean;
  onToggleHint: () => void;
  onSelect: (optionIdx: number) => void;
  onReviewDiagnosis: () => void;
}

export function Questions({
  questionNumber,
  question,
  selectedOption,
  strikes,
  showHint,
  onToggleHint,
  onSelect,
  onReviewDiagnosis,
}: QuestionsProps) {
  const isCorrect = selectedOption === question.correctIndex;
  const isWrong = selectedOption !== undefined && !isCorrect;
  const isLockedOut = strikes >= 2 && !isCorrect;

  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <div className="mb-3 flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-ink">
          {questionNumber}. {question.question}
        </p>
        <button
          type="button"
          onClick={onToggleHint}
          className="inline-flex shrink-0 items-center gap-1 text-xs text-ink-muted hover:text-accent"
        >
          <HelpCircle className="h-3.5 w-3.5" />
          Hint
        </button>
      </div>

      {showHint && (
        <p className="mb-3 rounded-md bg-edited-soft px-3 py-2 text-xs text-edited">
          {question.hint}
        </p>
      )}

      <div className="space-y-2">
        {question.options.map((opt, optIdx) => {
          const isPicked = selectedOption === optIdx;
          let style = "border-line bg-canvas text-ink hover:border-line-strong";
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
              onClick={() => onSelect(optIdx)}
              disabled={isLockedOut || isCorrect}
              className={`flex w-full items-center justify-between rounded-md border px-3 py-2.5 text-left text-xs transition disabled:cursor-default ${style}`}
            >
              <span className="font-mono">{opt}</span>
              {isPicked && isCorrect && (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              )}
              {isPicked && isWrong && <XCircle className="h-4 w-4 shrink-0" />}
            </button>
          );
        })}
      </div>

      {isWrong && (
        <p className="mt-3 text-xs text-danger">{question.wrongFeedback}</p>
      )}

      {isLockedOut && (
        <div className="mt-3 flex items-center justify-between rounded-md border border-edited/40 bg-edited-soft px-3 py-2 text-xs text-edited">
          <span>2 wrong guesses — review the walkthrough before retrying.</span>
          <button
            type="button"
            onClick={onReviewDiagnosis}
            className="ml-2 shrink-0 rounded bg-accent px-2.5 py-1 font-medium text-white hover:bg-accent-strong"
          >
            Review Diagnosis
          </button>
        </div>
      )}
    </div>
  );
}
