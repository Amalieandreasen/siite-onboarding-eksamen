import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSaveDepartmentMutation } from "../../api/mutations/departments/useSaveDepartmentMutation";
import { APIError } from "../../lib/api";
import { LANGUAGES, languageLabel } from "../../lib/language";
import type { Department } from "../../types/department";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import Select from "../ui/Select";
import TextField from "../ui/TextField";

function getErrorKey(error: Error) {
  if (error instanceof APIError && error.status === 409) {
    return "departmentModal.exists" as const;
  }
  if (error instanceof APIError && error.status === 404) {
    return "departmentModal.gone" as const;
  }
  return "departmentModal.error" as const;
}

interface DepartmentModalProps {
  department: Department | null;
  onClose: () => void;
}

export default function DepartmentModal({
  department,
  onClose,
}: DepartmentModalProps) {
  const saveMutation = useSaveDepartmentMutation(department?.id ?? null);
  const [name, setName] = useState(department?.name ?? "");
  const [country, setCountry] = useState(department?.country ?? "");
  const [defaultLanguage, setDefaultLanguage] = useState(
    department?.defaultLanguage ?? "en",
  );
  const { t } = useTranslation();

  return (
    <Modal
      title={
        department
          ? t("common.editName", { name: department.name })
          : t("organisation.addDepartment")
      }
      description={t("departmentModal.description")}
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
          saveMutation.mutate(
            { name, country, defaultLanguage },
            { onSuccess: onClose },
          );
        }}>
        <TextField
          label={t("departmentModal.name")}
          placeholder={t("departmentModal.namePlaceholder")}
          autoComplete="off"
          required
          maxLength={100}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <TextField
          label={t("organisation.country")}
          placeholder={t("departmentModal.countryPlaceholder")}
          autoComplete="off"
          required
          maxLength={100}
          value={country}
          onChange={(event) => setCountry(event.target.value)}
        />
        <Select
          label={t("organisation.defaultLanguage")}
          value={defaultLanguage}
          onChange={(event) => setDefaultLanguage(event.target.value)}>
          {LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {languageLabel(lang.code)}
            </option>
          ))}
        </Select>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" disabled={saveMutation.isPending}>
            {saveMutation.isPending
              ? t("common.saving")
              : department
                ? t("departmentModal.save")
                : t("organisation.addDepartment")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
