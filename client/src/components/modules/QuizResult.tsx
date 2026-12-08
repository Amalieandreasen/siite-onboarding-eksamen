import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import {
  CaretDownIcon,
  CheckCircleIcon,
  TrophyIcon,
  XCircleIcon,
} from "@phosphor-icons/react";
import Button from "../ui/Button";
import type { QuizQuestion, QuizResult as Result } from "../../types/module";

export const PASS_PERCENT = 60;

interface QuizResultProps {
  questions: QuizQuestion[];
  result: Result;
  lang: string;
  onTakeAgain: () => void;
}

export default function QuizResult({
  questions,
  result,
  lang,
  onTakeAgain,
}: QuizResultProps) {
  const { t } = useTranslation();
  const byId = new Map(questions.map((q) => [q.id, q]));
  const correctCount = result.results.filter((r) => r.correct).length;

  return (
    <div className="flex flex-col gap-8">
      <section
        aria-live="polite"
        className="flex items-center gap-6 rounded-lg bg-linear-to-r from-primary-50 via-primary-100 to-primary-600 px-6 py-8">
        <span
          aria-hidden="true"
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary-600 text-neutral-0">
          <TrophyIcon size={28} />
        </span>
        <div className="flex flex-col gap-1">
          <p className="text-body font-semibold">
            {result.passed
              ? t("quiz.passedTitle")
              : t("quiz.failedTitle")}
          </p>
          <p className="text-display font-bold">
            {t("quiz.score", { score: result.scorePercent })}
          </p>
          <p className="text-body-lg">
            {result.passed
              ? t("quiz.passedText")
              : t("quiz.failedText", { percent: PASS_PERCENT })}
          </p>
        </div>
      </section>
      <section className="flex flex-col gap-3">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-h2 font-bold">{t("quiz.review")}</h2>
            <p className="text-body text-neutral-700">
              {t("quiz.reviewIntro")}
            </p>
          </div>
          <p className="text-body font-semibold">
            {t("quiz.correctOf", {
              correct: correctCount,
              total: result.results.length,
            })}
          </p>
        </div>

        <ol className="divide-y divide-neutral-300 overflow-hidden rounded-lg border border-neutral-300 bg-neutral-0">
          {result.results.map((answer, index) => {
            const question = byId.get(answer.questionId);
            if (!question) return null;

            return (
              <li key={answer.questionId}>
                <details open={!answer.correct} className="group">
                  <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-4 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-neutral-900">
                    <span
                      aria-hidden="true"
                      className="flex size-7 shrink-0 items-center justify-center rounded-full border border-neutral-500 text-body">
                      {index + 1}
                    </span>
                    <span lang={lang} className="flex-1 text-body-lg">
                      {question.text}
                    </span>
                    {answer.correct ? (
                      <span className="flex items-center gap-1.5 text-body font-semibold">
                        <CheckCircleIcon
                          aria-hidden="true"
                          size={18}
                          className="text-success-600"
                        />
                        {t("quiz.correct")}
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-body font-semibold">
                        <XCircleIcon
                          aria-hidden="true"
                          size={18}
                          weight="fill"
                          className="text-danger-600"
                        />
                        {t("quiz.incorrect")}
                      </span>
                    )}
                    <CaretDownIcon
                      aria-hidden="true"
                      size={16}
                      className="transition-transform group-open:rotate-180"
                    />
                  </summary>
                  <div className="flex flex-col gap-1 bg-neutral-100 px-5 py-4 pl-16 text-body">
                    <p>
                      {t("quiz.yourAnswer")}{" "}
                      <span lang={lang}>
                        {question.options[answer.selectedOption]}
                      </span>
                    </p>
                    {!answer.correct && (
                      <p className="font-semibold">
                        {t("quiz.correctAnswer")}{" "}
                        <span lang={lang}>
                          {question.options[answer.correctOption]}
                        </span>
                      </p>
                    )}
                    <p className="mt-2 font-semibold">{t("quiz.explanation")}</p>
                    <p lang={lang} className="text-body-lg">
                      {answer.explanation}
                    </p>
                  </div>
                </details>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="flex justify-between">
        <Link
          to="/"
          className="inline-flex items-center rounded-full border border-neutral-300 bg-neutral-0 px-6 py-3 text-body-lg font-semibold hover:border-neutral-500 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900">
          {t("module.backToPlan")}
        </Link>
        <Button
          variant={result.passed ? "secondary" : "primary"}
          onClick={onTakeAgain}>
          {t("quiz.takeAgain")}
        </Button>
      </div>
    </div>
  );
}
