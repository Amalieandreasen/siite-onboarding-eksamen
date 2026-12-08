import { useState } from "react";
import { InfoIcon } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";
import { useCreateCaseMutation } from "../../api/mutations/offboarding/useCreateCaseMutation";
import { useUsersQuery } from "../../api/queries/users/useUsersQuery";
import { APIError } from "../../lib/api";
import { REASONS, reasonLabel } from "../../lib/offboarding";
import type { OffboardingReason } from "../../types/offboarding";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import Select from "../ui/Select";
import TextField from "../ui/TextField";

function getErrorKey(error: Error) {
  if (error instanceof APIError && error.status === 409) {
    return "createCase.alreadyOpen" as const;
  }
  if (error instanceof APIError && error.status === 400) {
    return "employee.notFound" as const;
  }

  return "common.somethingWrong" as const;
}

export default function CreateCaseModal({ onClose }: { onClose: () => void }) {
  const usersQuery = useUsersQuery();
  const createMutation = useCreateCaseMutation();

  const [userId, setUserId] = useState("");
  const [reason, setReason] = useState<OffboardingReason>("leaving");
  const [startDate, setStartDate] = useState("");
  const { t } = useTranslation();

  const employees = (usersQuery.data ?? []).filter(
    (user) => user.status !== "offboarded",
  );

  return (
    <Modal
      title={t("offboarding.create")}
      description={t("createCase.description")}
      onClose={onClose}>
      {createMutation.isError && (
        <div className="mb-6">
          <Alert>{t(getErrorKey(createMutation.error))}</Alert>
        </div>
      )}
      <form
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault();
          createMutation.mutate(
            { userId: Number(userId), reason, startDate },
            { onSuccess: onClose },
          );
        }}>
        <Select
          label={t("header.employee")}
          required
          value={userId}
          disabled={usersQuery.isPending}
          onChange={(event) => setUserId(event.target.value)}>
          <option value="" disabled>
            {usersQuery.isPending
              ? t("employees.loading")
              : t("createCase.selectEmployee")}
          </option>
          {employees.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </Select>
        <Select
          label={t("offboarding.reason")}
          value={reason}
          onChange={(event) =>
            setReason(event.target.value as OffboardingReason)
          }>
          {REASONS.map((value) => (
            <option key={value} value={value}>
              {reasonLabel(value)}
            </option>
          ))}
        </Select>
        <TextField
          label={t("offboarding.lastWorkingDay")}
          type="date"
          required
          value={startDate}
          onChange={(event) => setStartDate(event.target.value)}
        />
        <p className="flex items-start gap-2 rounded-md bg-neutral-100 px-4 py-3 text-body text-neutral-700">
          <InfoIcon aria-hidden="true" size={16} className="mt-0.5 shrink-0" />
          {t("createCase.reasonInfo")}
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending
              ? t("createEmployee.creating")
              : t("offboarding.create")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
