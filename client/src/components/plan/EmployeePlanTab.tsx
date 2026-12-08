import { useState } from "react";
import { useTranslation } from "react-i18next";
import Button from "../ui/Button";
import EmptyState from "../ui/EmptyState";
import AddModuleModal from "./AddModuleModal";
import PlanModulesTable from "./PlanModulesTable";
import RemoveModuleModal from "./RemoveModuleModal";
import type { PlanItem, PlanView } from "../../types/plan";
import { useReorderPlanMutation } from "../../api/mutations/plans/useReorderPlanMutation";
import { APIError } from "../../lib/api";
import Alert from "../ui/Alert";

interface EmployeePlanTabProps {
  userId: number;
  employeeName: string;
  employeeDepartmentId: number;
  plan: PlanView | null;
  canEdit: boolean;
}

export default function EmployeePlanTab({
  userId,
  employeeName,
  employeeDepartmentId,
  plan,
  canEdit,
}: EmployeePlanTabProps) {
  const [removing, setRemoving] = useState<PlanItem | null>(null);
  const [adding, setAdding] = useState(false);
  const reorderMutation = useReorderPlanMutation(userId);
  const { t } = useTranslation();
  if (!plan) {
    return (
      <EmptyState text={t("plan.noPlanEmployee")} />
    );
  }

  return (
    <section
      aria-labelledby="learning-plan-title"
      className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 id="learning-plan-title" className="text-h2 font-bold">
            {t("plan.learningPlan")}
          </h2>
          <p className="mt-1 text-body text-neutral-700">
            {canEdit
              ? t("plan.dragHint")
              : t("plan.resultsKept")}
          </p>
        </div>
        {canEdit && (
          <Button variant="secondary" onClick={() => setAdding(true)}>
            {t("plan.addModule")}
          </Button>
        )}
      </div>
      {reorderMutation.isError && (
        <Alert>
          {reorderMutation.error instanceof APIError &&
          reorderMutation.error.status === 400
            ? t("plan.changedElsewhere")
            : t("plan.orderError")}
        </Alert>
      )}
      {plan.items.length === 0 ? (
        <EmptyState text={t("plan.noModules")} />
      ) : (
        <PlanModulesTable
          items={plan.items}
          caption={t("plan.captionPlan")}
          preview
          onRemove={canEdit ? setRemoving : undefined}
          onReorder={canEdit ? (ids) => reorderMutation.mutate(ids) : undefined}
          reorderDisabled={reorderMutation.isPending}
        />
      )}
      {removing && (
        <RemoveModuleModal
          userId={userId}
          employeeName={employeeName}
          item={removing}
          onClose={() => setRemoving(null)}
        />
      )}
      {adding && (
        <AddModuleModal
          userId={userId}
          employeeName={employeeName}
          employeeDepartmentId={employeeDepartmentId}
          plan={plan}
          onClose={() => setAdding(false)}
        />
      )}
    </section>
  );
}
