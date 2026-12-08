import { InfoIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { categoryLabel, localizeTask } from "../../lib/offboarding";
import { useUpdateTaskMutation } from "../../api/mutations/offboarding/useUpdateTaskMutation";
import { APIError } from "../../lib/api";
import type {
  OffboardingTask,
  OffboardingTaskStatus,
} from "../../types/offboarding";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import Select from "../ui/Select";
import type { Colleague } from "../../types/user";

const TASK_STATUSES: OffboardingTaskStatus[] = [
  "not_started",
  "in_progress",
  "done",
];

// Fejlkoder fra serveren → tekst til brugeren
function getErrorKey(error: Error) {
  if (error instanceof APIError && error.status === 409) {
    return "handleTask.closed" as const;
  }
  if (error instanceof APIError && error.status === 403) {
    return "handleTask.noAccess" as const;
  }
  if (error instanceof APIError && error.status === 400) {
    return "handleTask.unavailable" as const;
  }
  return "handleTask.error" as const;
}

// En <select> giver altid tekst. "" betyder ingen valgt
function toId(value: string): number | null {
  return value === "" ? null : Number(value);
}

interface HandleTaskModalProps {
  task: OffboardingTask;
  employeeName: string;
  people: Colleague[];
  peopleLoading: boolean;
  canAssign: boolean;
  onClose: () => void;
}

export default function HandleTaskModal({
  task,
  employeeName,
  people,
  peopleLoading,
  canAssign,
  onClose,
}: HandleTaskModalProps) {
  const updateMutation = useUpdateTaskMutation();
  const [assignedToId, setAssignedToId] = useState(
    String(task.assignedToId ?? ""),
  );
  const [choice, setChoice] = useState(task.choice ?? "");
  const [receivingColleagueId, setReceivingColleagueId] = useState(
    String(task.receivingColleagueId ?? ""),
  );
  const [status, setStatus] = useState<OffboardingTaskStatus>(task.status);
  const { t } = useTranslation();
  const localized = localizeTask(task);

  const hasOptions = task.options.length > 0;

  return (
    <Modal
      title={localized.text}
      description={`${employeeName} · ${categoryLabel(task.category)}`}
      onClose={onClose}>
      {updateMutation.isError && (
        <div className="mb-6">
          <Alert>{t(getErrorKey(updateMutation.error))}</Alert>
        </div>
      )}
      <form
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault();
          updateMutation.mutate(
            {
              id: task.id,
              input: {
                assignedToId: toId(assignedToId),
                choice: choice || null,
                receivingColleagueId: toId(receivingColleagueId),
                status,
              },
            },
            { onSuccess: onClose },
          );
        }}>
        {canAssign && (
          <div className="flex flex-col gap-2">
            <Select
              label={t("offboarding.owner")}
              value={assignedToId}
              disabled={peopleLoading}
              onChange={(event) => setAssignedToId(event.target.value)}>
              <option value="">{t("handleTask.noOwner")}</option>
              {people.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name}
                </option>
              ))}
            </Select>
            <p className="text-small text-neutral-700">
              {t("handleTask.ownerHint")}
            </p>
          </div>
        )}

        {hasOptions && (
          <div className="grid grid-cols-2 gap-4">
            <Select
              label={t("offboarding.choice")}
              value={choice}
              onChange={(event) => setChoice(event.target.value)}>
              <option value="">{t("offboarding.notSelected")}</option>
              {task.options.map((option, index) => (
                <option key={option} value={option}>
                  {localized.options[index] ?? option}
                </option>
              ))}
            </Select>
            <Select
              label={t("offboarding.receiving")}
              value={receivingColleagueId}
              disabled={peopleLoading}
              onChange={(event) => setReceivingColleagueId(event.target.value)}>
              <option value="">{t("handleTask.none")}</option>
              {people.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name}
                </option>
              ))}
            </Select>
          </div>
        )}

        <Select
          label={t("common.status")}
          value={status}
          onChange={(event) =>
            setStatus(event.target.value as OffboardingTaskStatus)
          }>
          {TASK_STATUSES.map((value) => (
            <option key={value} value={value}>
              {t(`handleTask.status.${value}`)}
            </option>
          ))}
        </Select>

        <p className="flex items-start gap-2 rounded-md bg-neutral-100 px-4 py-3 text-body text-neutral-700">
          <InfoIcon aria-hidden="true" size={16} className="mt-0.5 shrink-0" />
          {t("handleTask.doneInfo")}
        </p>

        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" disabled={updateMutation.isPending}>
            {updateMutation.isPending
              ? t("common.saving")
              : t("handleTask.save")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
