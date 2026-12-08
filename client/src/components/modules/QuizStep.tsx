import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuizQuery } from "../../api/queries/modules/useQuizQuery";
import { useSubmitQuizMutation } from "../../api/mutations/modules/useSubmitQuizMutation";
import { APIError } from "../../lib/api";
import type { QuizQuestion, QuizResult as Result } from "../../types/module";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import QuizResult from "./QuizResult";

interface QuizStepProps {
  moduleId: number;
  lang: string;
  previousLabel?: string;
  onPrevious?: () => void;
  onFinished: (passed: boolean) => void;
}

export default function QuizStep({
  moduleId,
  lang,
  previousLabel,
  onPrevious,
  onFinished,
}: QuizStepProps) {
  const quizQuery = useQuizQuery(moduleId);
  const submitMutation = useSubmitQuizMutation(moduleId);
  const { t } = useTranslation();

  // Spørgsmålets id → nummeret på det valgte svar
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [index, setIndex] = useState(0);
  // Resultatet gemmes med spørgsmålene, så det kan vises, selvom quizQuery henter nye

  const [attempt, setAttempt] = useState<{
    questions: QuizQuestion[];
    result: Result;
  } | null>(null);

  function restart() {
    setAttempt(null);
    setAnswers({});
    setIndex(0);
    submitMutation.reset();
    quizQuery.refetch();
  }

  if (attempt) {
    return (
      <QuizResult
        questions={attempt.questions}
        result={attempt.result}
        lang={lang}
        onTakeAgain={restart}
      />
    );
  }

  if (quizQuery.isPending || quizQuery.isFetching) {
    return <p aria-live="polite">{t("quiz.loading")}</p>;
  }

  if (quizQuery.isError) {
    return (
      <Alert>
        {quizQuery.error instanceof APIError && quizQuery.error.status === 404
          ? t("quiz.noQuiz")
          : t("quiz.loadError")}
      </Alert>
    );
  }

  const { questions } = quizQuery.data;
  const question = questions[index];
  const isLast = index === questions.length - 1;
  const allAnswered = questions.every((q) => answers[q.id] !== undefined);

  const expired =
    submitMutation.error instanceof APIError &&
    submitMutation.error.status === 400;

  function handleSubmit() {
    const list = questions.map((q) => ({
      questionId: q.id,
      selectedOption: answers[q.id],
    }));
    submitMutation.mutate(list, {
      onSuccess: (result) => {
        setAttempt({ questions, result });
        onFinished(result.passed);
      },
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <fieldset className="flex flex-col gap-4 rounded-lg border border-neutral-300 bg-neutral-0 p-6">
        <legend className="sr-only">
          {t("quiz.question", { number: index + 1 })}
        </legend>
        <div className="flex items-center gap-4">
          <p className="shrink-0 text-body font-semibold">
            {t("quiz.questionOf", {
              number: index + 1,
              total: questions.length,
            })}
          </p>
          <div
            role="progressbar"
            aria-label={t("quiz.progress")}
            aria-valuemin={0}
            aria-valuemax={questions.length}
            aria-valuenow={index + 1}
            className="h-2 flex-1 overflow-hidden rounded-full bg-neutral-200">
            <div
              className="h-full rounded-full bg-primary-600 transition-[width]"
              style={{
                width: `${((index + 1) / questions.length) * 100}%`,
              }}
            />
          </div>
        </div>

        <h2 lang={lang} className="text-h3 font-bold">
          {question.text}
        </h2>

        <div lang={lang} className="flex flex-col gap-2">
          {question.options.map((option, optionIndex) => {
            const checked = answers[question.id] === optionIndex;
            return (
              <label
                key={optionIndex}
                className={`flex cursor-pointer items-center gap-3 rounded-md border px-4 py-3 text-body-lg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-neutral-900 ${
                  checked
                    ? "border-primary-600 bg-primary-50 font-semibold"
                    : "border-neutral-300 hover:bg-neutral-50"
                }`}>
                <input
                  type="radio"
                  name={`question-${question.id}`}
                  checked={checked}
                  onChange={() =>
                    setAnswers((prev) => ({
                      ...prev,
                      [question.id]: optionIndex,
                    }))
                  }
                  className="size-4 accent-primary-600"
                />
                {option}
              </label>
            );
          })}
        </div>
      </fieldset>

      {submitMutation.isError && (
        <div className="flex flex-col items-start gap-3">
          <Alert>{expired ? t("quiz.expired") : t("quiz.submitError")}</Alert>
          {expired && (
            <Button variant="secondary" size="small" onClick={restart}>
              {t("quiz.startAgain")}
            </Button>
          )}
        </div>
      )}

      <div className="flex justify-between">
        {index > 0 ? (
          <Button variant="secondary" onClick={() => setIndex(index - 1)}>
            {t("quiz.previousQuestion")}
          </Button>
        ) : onPrevious ? (
          <Button variant="secondary" onClick={onPrevious}>
            {previousLabel}
          </Button>
        ) : (
          <span />
        )}

        {isLast ? (
          <Button
            disabled={!allAnswered || submitMutation.isPending || expired}
            onClick={handleSubmit}>
            {submitMutation.isPending ? t("quiz.submitting") : t("quiz.submit")}
          </Button>
        ) : (
          <Button
            disabled={answers[question.id] === undefined}
            onClick={() => setIndex(index + 1)}>
            {t("quiz.nextQuestion")}
          </Button>
        )}
      </div>
    </div>
  );
}
