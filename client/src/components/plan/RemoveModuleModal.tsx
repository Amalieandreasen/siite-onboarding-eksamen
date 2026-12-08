import { useTranslation } from "react-i18next";
import { useRemovePlanItemMutation } from "../../api/mutations/plans/useRemovePlanItemMutation";
import { APIError } from "../../lib/api";
import type { PlanItem } from "../../types/plan";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import Modal from "../ui/Modal";

function getErrorKey(error: Error) {
  if (error instanceof APIError && error.status === 404) {
    return "plan.removeGone" as const;
  }
  return "plan.removeError" as const;
}

interface RemoveModuleModalProps {
  userId: number;
  employeeName: string;
  item: PlanItem;
  onClose: () => void;
}

export default function RemoveModuleModal({
  userId,
  employeeName,
  item,
  onClose,
}: RemoveModuleModalProps) {
  const removeMutation = useRemovePlanItemMutation(userId);
  const { t } = useTranslation();

  return (
    <Modal
      title={t("plan.removeTitle", { title: item.title })}
      onClose={onClose}>
      <p className="text-body-lg text-neutral-900">
        {t("plan.removeText", { name: employeeName })}
      </p>
      {removeMutation.isError && (
        <div className="mt-4">
          <Alert>{t(getErrorKey(removeMutation.error))}</Alert>
        </div>
      )}
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose}>
          {t("common.cancel")}
        </Button>
        <Button
          variant="danger"
          disabled={removeMutation.isPending}
          onClick={() =>
            removeMutation.mutate(item.planItemId, { onSuccess: onClose })
          }>
          {removeMutation.isPending
            ? t("plan.removing")
            : t("plan.removeModule")}
        </Button>
      </div>
    </Modal>
  );
}
