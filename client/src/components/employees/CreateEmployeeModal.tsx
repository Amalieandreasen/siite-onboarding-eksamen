import { useState } from "react";
import { InfoIcon } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";
import { useCreateUserMutation } from "../../api/mutations/users/useCreateUserMutation";
import { useMeQuery } from "../../api/queries/auth/useMeQuery";
import { useDepartmentsQuery } from "../../api/queries/departments/useDepartmentQuery";
import { useTemplatesQuery } from "../../api/queries/templates/useTemplatesQuery";
import { APIError } from "../../lib/api";
import { JOB_ROLES, jobRoleLabel } from "../../lib/jobRole";
import { LANGUAGES, languageLabel } from "../../lib/language";
import type { Role } from "../../types/auth";
import type { JobRole, TemplateListItem } from "../../types/template";
import type { CreatedUser } from "../../types/user";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import Select from "../ui/Select";
import TextField from "../ui/TextField";

function getErrorKey(error: Error) {
  if (error instanceof APIError && error.status === 409) {
    return "createEmployee.emailExists" as const;
  }
  if (error instanceof APIError && error.status === 400) {
    return "common.checkDetails" as const;
  }
  return "common.somethingWrong" as const;
}

function filterByJobRole(
  templates: TemplateListItem[],
  jobRole: JobRole | "",
): TemplateListItem[] {
  return jobRole === ""
    ? templates
    : templates.filter((template) => template.jobRole === jobRole);
}

interface CreateEmployeeModalProps {
  onClose: () => void;
  onCreated: (user: CreatedUser) => void;
}

export default function CreateEmployeeModal({
  onClose,
  onCreated,
}: CreateEmployeeModalProps) {
  const { data: me } = useMeQuery();
  const { data: departments } = useDepartmentsQuery();
  const templatesQuery = useTemplatesQuery();
  const createMutation = useCreateUserMutation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [language, setLanguage] = useState("en");
  const [role, setRole] = useState<Role>("employee");
  const [jobRole, setJobRole] = useState<JobRole | "">("");
  const [templateId, setTemplateId] = useState("");
  const [departmentId, setDepartmentId] = useState(
    String(me?.departmentId ?? ""),
  );
  const { t } = useTranslation();

  const templates = templatesQuery.data ?? [];
  const templateOptions = filterByJobRole(templates, jobRole);
  const isAdmin = role === "admin";

  function handleJobRoleChange(value: JobRole | "") {
    setJobRole(value);
    const matches = filterByJobRole(templates, value);
    const stillValid = matches.some((t) => String(t.id) === templateId);
    if (!stillValid) {
      setTemplateId(matches.length === 1 ? String(matches[0].id) : "");
    }
  }

  function handleDepartmentChange(value: string) {
    setDepartmentId(value);
    const department = departments?.find((d) => String(d.id) === value);
    if (department) setLanguage(department.defaultLanguage);
  }

  function handleTemplateChange(value: string) {
    setTemplateId(value);
    const template = templates.find((t) => String(t.id) === value);
    if (template) setJobRole(template.jobRole);
  }

  function templatePlaceholder() {
    if (templatesQuery.isPending) return t("createEmployee.loadingTemplates");
    if (templatesQuery.isError) return t("createEmployee.templatesError");
    if (templateOptions.length === 0) return t("createEmployee.noTemplates");
    return t("createEmployee.selectTemplate");
  }

  return (
    <Modal
      title={t("employees.create")}
      description={t(
        isAdmin
          ? "createEmployee.descriptionAdmin"
          : "createEmployee.description",
      )}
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
            {
              name,
              email,
              language,
              role,
              templateId: isAdmin ? undefined : Number(templateId),
              departmentId: Number(departmentId),
            },
            { onSuccess: onCreated },
          );
        }}>
        <TextField
          label={t("common.fullName")}
          placeholder={t("createEmployee.namePlaceholder")}
          autoComplete="off"
          required
          maxLength={100}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <TextField
          label={t("createEmployee.workEmail")}
          type="email"
          placeholder="name@company.com"
          autoComplete="off"
          required
          maxLength={254}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <div className="grid grid-cols-2 gap-4">
          <Select
            label={t("common.department")}
            required
            value={departmentId}
            onChange={(event) => handleDepartmentChange(event.target.value)}>
            {(departments ?? []).map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </Select>
          {!isAdmin && (
            <Select
              label={t("common.jobRole")}
              value={jobRole}
              onChange={(event) =>
                handleJobRoleChange(event.target.value as JobRole | "")
              }>
              <option value="">{t("createEmployee.selectJobRole")}</option>
              {JOB_ROLES.map((value) => (
                <option key={value} value={value}>
                  {jobRoleLabel(value)}
                </option>
              ))}
            </Select>
          )}
          <Select
            label={t("common.language")}
            value={language}
            onChange={(event) => setLanguage(event.target.value)}>
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {languageLabel(lang.code)}
              </option>
            ))}
          </Select>
          <Select
            label={t("common.role")}
            value={role}
            onChange={(event) => setRole(event.target.value as Role)}>
            <option value="employee">{t("header.employee")}</option>
            <option value="admin">{t("header.admin")}</option>
          </Select>
        </div>
        {!isAdmin && (
          <Select
            label={t("createEmployee.planTemplate")}
            required
            value={templateId}
            disabled={templatesQuery.isPending || templatesQuery.isError}
            onChange={(event) => handleTemplateChange(event.target.value)}>
            <option value="" disabled>
              {templatePlaceholder()}
            </option>
            {templateOptions.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name} (
                {t("common.moduleCount", { count: template.moduleCount })})
              </option>
            ))}
          </Select>
        )}
        <p className="flex items-start gap-2 rounded-md bg-neutral-100 px-4 py-3 text-body text-neutral-700">
          <InfoIcon aria-hidden="true" size={16} className="mt-0.5 shrink-0" />
          {t("createEmployee.invitationInfo")}
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending
              ? t("createEmployee.creating")
              : t("createEmployee.submit")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
