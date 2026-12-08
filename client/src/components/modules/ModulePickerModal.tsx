import { useState } from "react";
import { useTranslation } from "react-i18next";
import i18n from "../../i18n";
import { useModulesQuery } from "../../api/queries/modules/useModulesQuery";
import { moduleSteps } from "../../lib/moduleSteps";
import type { ModuleListItem } from "../../types/module";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import TextField from "../ui/TextField";

function moduleMeta(module: ModuleListItem) {
  return [
    i18n.t("common.minutes", { minutes: module.estimatedMinutes }),
    moduleSteps(module),
  ]
    .filter(Boolean)
    .join(" · ");
}

interface ModulePickerModalProps {
  description: string;
  isAvailable: (module: ModuleListItem) => boolean;
  addedIds: Set<number>;
  addedLabel: string;
  onAdd: (modules: ModuleListItem[]) => void;
  isPending?: boolean;
  error?: string | null;
  onClose: () => void;
}

export default function ModulePickerModal({
  description,
  isAvailable,
  addedIds,
  addedLabel,
  onAdd,
  isPending = false,
  error = null,
  onClose,
}: ModulePickerModalProps) {
  const modulesQuery = useModulesQuery();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const { t } = useTranslation();

  const available = (modulesQuery.data ?? []).filter(isAvailable);
  const query = search.trim().toLowerCase();
  const shown = available.filter((module) =>
    module.title.toLowerCase().includes(query),
  );
  const count = selected.size;

  function toggle(moduleId: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(moduleId)) next.delete(moduleId);
      else next.add(moduleId);
      return next;
    });
  }

  return (
    <Modal
      title={t("plan.addModule")}
      description={description}
      onClose={onClose}>
      {error && (
        <div className="mb-4">
          <Alert>{error}</Alert>
        </div>
      )}
      <TextField
        label={t("picker.search")}
        type="search"
        placeholder={t("picker.searchPlaceholder")}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <fieldset className="mt-4">
        <legend className="sr-only">{t("picker.modules")}</legend>
        {modulesQuery.isPending ? (
          <p aria-live="polite">{t("picker.loading")}</p>
        ) : modulesQuery.isError ? (
          <Alert>{t("picker.loadError")}</Alert>
        ) : shown.length === 0 ? (
          <p className="rounded-md border border-neutral-300 p-4 text-body text-neutral-700">
            {t("picker.noMatch")}
          </p>
        ) : (
          <ul className="max-h-80 divide-y divide-neutral-200 overflow-y-auto rounded-md border border-neutral-300">
            {shown.map((module) => {
              const alreadyAdded = addedIds.has(module.id);
              return (
                <li key={module.id}>
                  <label
                    className={`flex items-center gap-3 px-4 py-3 ${
                      alreadyAdded
                        ? "cursor-not-allowed"
                        : "cursor-pointer hover:bg-neutral-100"
                    }`}>
                    <input
                      type="checkbox"
                      className="size-5 shrink-0 accent-primary-600"
                      checked={alreadyAdded || selected.has(module.id)}
                      disabled={alreadyAdded}
                      onChange={() => toggle(module.id)}
                    />
                    <span className="flex-1">
                      <span
                        className={`block text-body font-semibold ${
                          alreadyAdded ? "text-neutral-700" : "text-neutral-900"
                        }`}>
                        {module.title}
                      </span>
                      <span className="block text-small text-neutral-700">
                        {moduleMeta(module)}
                      </span>
                    </span>
                    {alreadyAdded ? (
                      <span className="shrink-0 rounded-full bg-neutral-100 px-2 py-0.5 text-small font-semibold text-neutral-900">
                        {addedLabel}
                      </span>
                    ) : (
                      module.departmentName && (
                        <span className="shrink-0 rounded-full border border-neutral-500 px-2 py-0.5 text-small font-semibold text-neutral-900">
                          {t("picker.departmentOnly", {
                            department: module.departmentName,
                          })}
                        </span>
                      )
                    )}
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </fieldset>
      <div className="mt-6 flex items-center justify-between gap-3">
        <p className="text-body font-semibold" aria-live="polite">
          {t("picker.selected", { count })}
        </p>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button
            disabled={count === 0 || isPending}
            onClick={() => onAdd(available.filter((m) => selected.has(m.id)))}>
            {isPending
              ? t("picker.adding")
              : count === 0
                ? t("picker.addModules")
                : t("picker.addCount", { count })}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
