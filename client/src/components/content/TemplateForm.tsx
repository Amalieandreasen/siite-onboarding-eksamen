import { useRef, useState, type FormEvent } from "react";
import { useBlocker, useNavigate } from "react-router";
import { Trans, useTranslation } from "react-i18next";
import Modal from "../ui/Modal";
import { useCreateTemplateMutation } from "../../api/mutations/templates/useCreateTemplateMutation";
import { useUpdateTemplateMutation } from "../../api/mutations/templates/useUpdateTemplateMutation";
import { APIError } from "../../lib/api";
import { formatDate } from "../../lib/format";
import { JOB_ROLES, jobRoleLabel } from "../../lib/jobRole";
import type {
  JobRole,
  TemplateDetails,
  TemplateItem,
} from "../../types/template";
import Alert from "../ui/Alert";
import Breadcrumb from "../ui/BreadCrumb";
import Button from "../ui/Button";
import Card from "../ui/Card";
import Select from "../ui/Select";
import TextField from "../ui/TextField";
import EmptyState from "../ui/EmptyState";
import TemplateModulesTable from "./TemplateModulesTable";
import type { ModuleListItem } from "../../types/module";
import ModulePickerModal from "../modules/ModulePickerModal";
import { templateTrail } from "../../lib/templateTrails";

function getSaveErrorKey(error: Error) {
  if (error instanceof APIError && error.status === 404) {
    return "template.gone" as const;
  }
  if (error instanceof APIError && error.status === 400) {
    return "template.moduleGone" as const;
  }
  return "template.saveError" as const;
}

function toTemplateItem(module: ModuleListItem): TemplateItem {
  return {
    moduleId: module.id,
    position: 0,
    title: module.title,
    estimatedMinutes: module.estimatedMinutes,
    hasVideo: module.hasVideo,
    hasWalkthrough: module.hasWalkthrough,
    hasQuiz: module.hasQuiz,
  };
}

interface TemplateFormProps {
  template: TemplateDetails | null;
}

export default function TemplateForm({ template }: TemplateFormProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const createMutation = useCreateTemplateMutation();
  const updateMutation = useUpdateTemplateMutation(template?.id ?? 0);
  const saveMutation = template ? updateMutation : createMutation;

  const [name, setName] = useState(template?.name ?? "");
  const [jobRole, setJobRole] = useState<JobRole | "">(template?.jobRole ?? "");
  const [items, setItems] = useState<TemplateItem[]>(template?.items ?? []);
  const [modulesMissing, setModulesMissing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [confirmingRole, setConfirmingRole] = useState(false);
  const roleChanged = template !== null && jobRole !== template.jobRole;

  const initialModuleIds = (template?.items ?? [])
    .map((i) => i.moduleId)
    .join(",");

  const isDirty =
    name !== (template?.name ?? "") ||
    jobRole !== (template?.jobRole ?? "") ||
    items.map((i) => i.moduleId).join(",") !== initialModuleIds;

  const leavingAfterSave = useRef(false);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty &&
      !leavingAfterSave.current &&
      currentLocation.pathname !== nextLocation.pathname,
  );

  function save() {
    if (jobRole === "") return;

    saveMutation.mutate(
      {
        name: name.trim(),
        jobRole,
        language: template?.language ?? "en",
        moduleIds: items.map((item) => item.moduleId),
      },
      {
        onSuccess: () => {
          leavingAfterSave.current = true;
          navigate("/content/templates");
        },
      },
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (items.length === 0) {
      setModulesMissing(true);
      return;
    }
    if (name.trim() === "" || jobRole === "") return;

    if (roleChanged) {
      setConfirmingRole(true);
      return;
    }
    save();
  }

  return (
    <section className="flex flex-col gap-6">
      <Breadcrumb
        parents={templateTrail()}
        name={template?.name ?? t("content.createTemplate")}
      />
      <header>
        <h1 className="text-display font-bold">
          {template?.name ?? t("content.createTemplate")}
        </h1>
        {template && (
          <p className="mt-1 text-body-lg text-neutral-700">
            {t("template.usedBy", {
              count: template.usedBy,
              date: formatDate(template.updatedAt),
            })}
          </p>
        )}
      </header>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <Card title={t("template.details")}>
          <div className="grid grid-cols-2 gap-4">
            <TextField
              label={t("template.name")}
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              maxLength={100}
            />
            <Select
              label={t("common.jobRole")}
              value={jobRole}
              onChange={(event) => setJobRole(event.target.value as JobRole)}
              required>
              <option value="" disabled>
                {t("createEmployee.selectJobRole")}
              </option>
              {JOB_ROLES.map((value) => (
                <option key={value} value={value}>
                  {jobRoleLabel(value)}
                </option>
              ))}
            </Select>
            {roleChanged && (
              <p className="col-span-2 text-body text-neutral-700">
                {t("template.roleHint")}
              </p>
            )}
          </div>
        </Card>

        <section aria-labelledby="template-modules-heading">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="template-modules-heading" className="text-h2 font-bold">
                {t("template.modulesIn")}
              </h2>
              <p className="mt-1 text-body text-neutral-700">
                {t("template.dragHint")}
              </p>
            </div>
            <Button variant="secondary" onClick={() => setAdding(true)}>
              {t("plan.addModule")}
            </Button>
          </div>
          <div className="mt-4">
            {items.length === 0 ? (
              <EmptyState text={t("template.noModules")} />
            ) : (
              <TemplateModulesTable items={items} onChange={setItems} />
            )}
          </div>
        </section>
        {modulesMissing && items.length === 0 && (
          <Alert>{t("template.atLeastOne")}</Alert>
        )}
        {saveMutation.isError && (
          <Alert>{t(getSaveErrorKey(saveMutation.error))}</Alert>
        )}

        <div className="flex justify-end gap-3">
          <Button
            variant="secondary"
            onClick={() => navigate("/content/templates")}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" disabled={saveMutation.isPending}>
            {saveMutation.isPending ? t("common.saving") : t("template.save")}
          </Button>
        </div>
      </form>
      {adding && (
        <ModulePickerModal
          description={t("template.addDescription")}
          isAvailable={(module) => module.departmentId === null}
          addedIds={new Set(items.map((item) => item.moduleId))}
          addedLabel={t("template.alreadyIn")}
          onAdd={(modules) => {
            setItems([...items, ...modules.map(toTemplateItem)]);
            setAdding(false);
          }}
          onClose={() => setAdding(false)}
        />
      )}
      {confirmingRole && template && (
        <Modal
          title={t("template.roleChangeTitle")}
          onClose={() => setConfirmingRole(false)}>
          <p className="text-body-lg text-neutral-900">
            <Trans
              i18nKey="template.roleChangeText"
              values={{
                from: jobRoleLabel(template.jobRole),
                to: jobRoleLabel(jobRole as JobRole),
              }}
              components={{ strong: <strong /> }}
            />
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => setConfirmingRole(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              onClick={() => {
                setConfirmingRole(false);
                save();
              }}>
              {t("template.roleChangeConfirm")}
            </Button>
          </div>
        </Modal>
      )}
      {blocker.state === "blocked" && (
        <Modal
          title={t("template.discardTitle")}
          onClose={() => {
            if (blocker.state === "blocked") blocker.reset();
          }}>
          <p className="text-body-lg text-neutral-900">
            {t("template.discardText")}
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => blocker.reset()}>
              {t("template.keepEditing")}
            </Button>
            <Button variant="danger" onClick={() => blocker.proceed()}>
              {t("template.discard")}
            </Button>
          </div>
        </Modal>
      )}
    </section>
  );
}
