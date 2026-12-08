import { useTranslation } from "react-i18next";

export default function PlanCompletedCard({
  totalCount,
}: {
  totalCount: number;
}) {
  const { t } = useTranslation();

  return (
    <section
      aria-labelledby="plan-completed-title"
      className="rounded-lg bg-linear-to-r from-primary-50 to-primary-100 p-6">
      <p className="text-body font-semibold text-neutral-700">{t("myPlan.yourPlan")}</p>
      <h2 id="plan-completed-title" className="mt-1 text-h2 font-bold">
        {t("myPlan.completedTitle")}
      </h2>
      <p className="mt-2 text-body-lg text-neutral-900">
        {t("myPlan.completedText", { count: totalCount })}
      </p>
    </section>
  );
}
