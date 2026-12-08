import { useTranslation } from "react-i18next";
import { useAddPlanItemsMutation } from "../../api/mutations/plans/useAddPlanItemsMutation";
import { APIError } from "../../lib/api";
import type { PlanView } from "../../types/plan";
import ModulePickerModal from "../modules/ModulePickerModal";

function getErrorKey(error: Error) {
  if (error instanceof APIError && error.status === 409) {
    return "plan.addConflict" as const;
  }
  if (error instanceof APIError && error.status === 404) {
    return "plan.addGone" as const;
  }
  return "plan.addError" as const;
}

interface AddModuleModalProps {
  userId: number;
  employeeName: string;
  employeeDepartmentId: number;
  plan: PlanView;
  onClose: () => void;
}

export default function AddModuleModal({
  userId,
  employeeName,
  employeeDepartmentId,
  plan,
  onClose,
}: AddModuleModalProps) {
  const addMutation = useAddPlanItemsMutation(userId);
  const { t } = useTranslation();

  return (
    <ModulePickerModal
      description={t("plan.addDescription", { name: employeeName })}
      isAvailable={(module) =>
        module.departmentId === null ||
        module.departmentId === employeeDepartmentId
      }
      addedIds={new Set(plan.items.map((item) => item.moduleId))}
      addedLabel={t("plan.alreadyInPlan")}
      isPending={addMutation.isPending}
      error={addMutation.isError ? t(getErrorKey(addMutation.error)) : null}
      onAdd={(modules) =>
        addMutation.mutate(
          modules.map((module) => module.id),
          { onSuccess: onClose },
        )
      }
      onClose={onClose}
    />
  );
}
