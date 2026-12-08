import { CheckIcon } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";

export type StepId = "video" | "walkthrough" | "quiz";

export interface Step {
  id: StepId;
  label: string;
}

interface ModuleStepperProps {
  steps: Step[];
  current: number;
  quizDone: boolean;
}

export default function ModuleStepper({
  steps,
  current,
  quizDone,
}: ModuleStepperProps) {
  const { t } = useTranslation();

  return (
    <ol
      aria-label={t("module.steps")}
      className="flex items-center gap-4 rounded-lg border border-neutral-300 bg-neutral-0 px-5 py-3">
      {steps.map((step, index) => {
        const done = index < current || (step.id === "quiz" && quizDone);
        const isCurrent = index === current && !done;
        const status = done
          ? t("module.stepComplete")
          : isCurrent
            ? t("module.stepCurrent")
            : t("status.progress.not_started");

        return (
          <li
            key={step.id}
            aria-current={isCurrent ? "step" : undefined}
            className="flex flex-1 items-center gap-4 last:flex-none">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className={`flex size-7 shrink-0 items-center justify-center rounded-full text-small font-semibold ${
                  done
                    ? "bg-success-600 text-neutral-0"
                    : isCurrent
                      ? "bg-primary-600 text-neutral-0"
                      : "border border-neutral-300 text-neutral-700"
                }`}>
                {done ? <CheckIcon size={14} weight="bold" /> : index + 1}
              </span>
              <div className="leading-tight">
                <p className="text-body-lg font-semibold">{step.label}</p>
                <p className="text-small text-neutral-700">{status}</p>
              </div>
            </div>
            {index < steps.length - 1 && (
              <span aria-hidden="true" className="h-px flex-1 bg-neutral-500" />
            )}
          </li>
        );
      })}
    </ol>
  );
}
