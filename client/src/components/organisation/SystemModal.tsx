import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSaveSystemMutation } from "../../api/mutations/systems/useSaveSystemMutation";
import { APIError } from "../../lib/api";
import type { SystemItem } from "../../types/system";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import TextField from "../ui/TextField";

function getErrorKey(error: Error) {
  if (error instanceof APIError && error.status === 409) {
    return "systemModal.exists" as const;
  }
  if (error instanceof APIError && error.status === 404) {
    return "systemModal.gone" as const;
  }
  return "systemModal.error" as const;
}

interface SystemModalProps {
  system: SystemItem | null;
  onClose: () => void;
}

export default function SystemModal({ system, onClose }: SystemModalProps) {
  const saveMutation = useSaveSystemMutation(system?.id ?? null);
  const [name, setName] = useState(system?.name ?? "");
  const [category, setCategory] = useState(system?.category ?? "");
  const { t } = useTranslation();

  return (
    <Modal
      title={
        system
          ? t("common.editName", { name: system.name })
          : t("organisation.addSystem")
      }
      description={t("systemModal.description")}
      onClose={onClose}>
      {saveMutation.isError && (
        <div className="mb-6">
          <Alert>{t(getErrorKey(saveMutation.error))}</Alert>
        </div>
      )}
      <form
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault();
          saveMutation.mutate({ name, category }, { onSuccess: onClose });
        }}>
        <TextField
          label={t("systemModal.name")}
          placeholder={t("systemModal.namePlaceholder")}
          autoComplete="off"
          required
          maxLength={100}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <TextField
          label={t("systemAccess.colUsedFor")}
          placeholder={t("systemModal.usedForPlaceholder")}
          autoComplete="off"
          required
          maxLength={100}
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        />
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" disabled={saveMutation.isPending}>
            {saveMutation.isPending
              ? t("common.saving")
              : system
                ? t("systemModal.save")
                : t("organisation.addSystem")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
