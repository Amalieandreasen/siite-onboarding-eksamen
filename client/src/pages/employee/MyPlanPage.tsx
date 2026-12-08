import { useTranslation } from "react-i18next";
import { useMyPlanQuery } from "../../api/queries/plans/useMyPlanQuery";
import NextModuleCard from "../../components/plan/NextModuleCard";
import OverallProgressCard from "../../components/plan/OverallProgressCard";
import PlanCompletedCard from "../../components/plan/PlanCompletedCard";
import PlanModulesTable from "../../components/plan/PlanModulesTable";
import Alert from "../../components/ui/Alert";
import EmptyState from "../../components/ui/EmptyState";
import type { PlanView } from "../../types/plan";

function PlanOverview({ plan }: { plan: PlanView }) {
  const { t } = useTranslation();

  if (plan.items.length === 0) {
    return <EmptyState text={t("myPlan.noModules")} />;
  }

  const nextItem = plan.items.find(
    (item) => item.moduleId === plan.nextModuleId,
  );

  return (
    <>
      {nextItem ? (
        <NextModuleCard item={nextItem} />
      ) : (
        <PlanCompletedCard totalCount={plan.totalCount} />
      )}
      <OverallProgressCard
        completedCount={plan.completedCount}
        totalCount={plan.totalCount}
      />
      <section aria-labelledby="your-modules-title">
        <div className=" mb-4 flex items-end justify-between">
          <div>
            <h2 id="your-modules-title" className="text-h2 font-bold">
              {t("myPlan.yourModules")}
            </h2>
            <p className="mt-1 text-body text-neutral-700">
              {t("myPlan.order")}
            </p>
          </div>
          <p className="text-body font-semibold">
            {t("common.moduleCount", { count: plan.totalCount })}
          </p>
        </div>
        <PlanModulesTable items={plan.items} />
      </section>
    </>
  );
}

export default function MyPlanPage() {
  const planQuery = useMyPlanQuery();
  const { t } = useTranslation();

  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-display font-bold">{t("nav.myPlan")}</h1>
      {planQuery.isPending ? (
        <p aria-live="polite">{t("myPlan.loading")}</p>
      ) : planQuery.isError ? (
        <Alert>{t("myPlan.loadError")}</Alert>
      ) : planQuery.data === null ? (
        <EmptyState text={t("myPlan.noPlan")} />
      ) : (
        <PlanOverview plan={planQuery.data} />
      )}
    </section>
  );
}
