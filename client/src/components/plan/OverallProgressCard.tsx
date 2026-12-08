import { useTranslation } from "react-i18next";
import ProgressBar from "../ui/ProgressBar";

interface OverallProgressCardProps {
  completedCount: number;
  totalCount: number;
}

export default function OverallProgressCard({
  completedCount,
  totalCount,
}: OverallProgressCardProps) {
  const { t } = useTranslation();
  const percent = totalCount === 0 ? 0 : (completedCount / totalCount) * 100;
  return (
    <div className="rounded-lg border border-neutral-300 bg-neutral-0 p-6">
      <p className="text-body font-semibold text-neutral-700">
        {t("myPlan.overall")}
      </p>
      <p className="mb-4 mt-2 text-h2 font-bold">
        {t("myPlan.complete", { done: completedCount, total: totalCount })}
      </p>
      <ProgressBar percent={percent} label={t("myPlan.overall")} />
    </div>
  );
}
