import { Check, Lock, Unlock } from "lucide-react";

interface StepperHeaderProps {
  labels: string[];
  currentStep: number;
  completedSteps: boolean[];
  isUnlocked: boolean;
}

export function StepperHeader({
  labels,
  currentStep,
  completedSteps,
  isUnlocked,
}: StepperHeaderProps) {
  const solutionStep = labels.length - 1;

  return (
    <nav aria-label="ProofGate progress" className="border-b border-line pb-3">
      <ol className="flex items-center gap-1.5">
        {labels.map((label, idx) => {
          const isActive = currentStep === idx;
          const isLocked = idx === solutionStep && !isUnlocked;
          const isCompleted = completedSteps[idx];

          let pillStyle = "bg-surface text-ink-muted";
          if (isActive) {
            pillStyle = "bg-accent text-white";
          } else if (isLocked) {
            pillStyle = "bg-canvas text-ink-faint";
          } else if (isCompleted) {
            pillStyle = "bg-approved-soft text-approved";
          }

          return (
            <li
              key={label}
              aria-current={isActive ? "step" : undefined}
              className={`flex flex-1 select-none items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium transition ${pillStyle}`}
            >
              {isLocked && <Lock className="h-3 w-3 shrink-0" />}
              {idx === solutionStep && isUnlocked && (
                <Unlock className="h-3 w-3 shrink-0" />
              )}
              {!isActive && !isLocked && isCompleted && idx < solutionStep && (
                <Check className="h-3 w-3 shrink-0" />
              )}
              <span>{label}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
