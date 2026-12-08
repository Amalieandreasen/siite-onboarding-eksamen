import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useModulesQuery } from "../../api/queries/modules/useModulesQuery";
import { LANGUAGES, languageLabel } from "../../lib/language";
import { moduleSteps } from "../../lib/moduleSteps";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import Select from "../ui/Select";
import TextField from "../ui/TextField";

export default function ModulesTab() {
  const modulesQuery = useModulesQuery();
  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState("");
  const { t } = useTranslation();

  const query = search.trim().toLowerCase();
  const all = modulesQuery.data ?? [];
  const modules = all.filter(
    (module) =>
      module.title.toLowerCase().includes(query) &&
      (!language || module.languages.includes(language)),
  );
  const hasFilters = search !== "" || language !== "";

  if (modulesQuery.isError) {
    return <Alert>{t("picker.loadError")}</Alert>;
  }
  return (
    <>
      <div className="grid grid-cols-[1fr_1fr_auto] items-end gap-4 rounded-md border border-neutral-200 bg-neutral-100 p-4">
        <TextField
          label={t("picker.search")}
          type="search"
          placeholder={t("picker.searchPlaceholder")}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Select
          label={t("common.language")}
          value={language}
          onChange={(event) => setLanguage(event.target.value)}>
          <option value="">{t("content.allLanguages")}</option>
          {LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {languageLabel(lang.code)}
            </option>
          ))}
        </Select>
        <Button
          variant="secondary"
          disabled={!hasFilters}
          onClick={() => {
            setSearch("");
            setLanguage("");
          }}>
          {t("employees.clearFilters")}
        </Button>
      </div>
      <p className="mt-8 text-body" aria-live="polite">
        <span className="font-semibold">
          {modulesQuery.isPending
            ? t("picker.loading")
            : t("common.moduleCount", { count: modules.length })}
        </span>
        {!modulesQuery.isPending && (
          <span className="ml-2 text-neutral-700">
            {hasFilters
              ? t("content.ofTotal", { total: all.length })
              : t("content.showingAll")}
          </span>
        )}
      </p>
      <div className="mt-4 overflow-hidden rounded-md border border-neutral-300 bg-neutral-0">
        <table className="w-full text-left">
          <thead className="bg-primary-50 text-small font-semibold uppercase tracking-wide text-neutral-700">
            <tr>
              <th scope="col" className="px-6 py-5">
                {t("plan.colModule")}
              </th>
              <th scope="col" className="px-6 py-5">
                {t("content.colSteps")}
              </th>
              <th scope="col" className="px-6 py-5">
                {t("plan.colTime")}
              </th>
              <th scope="col" className="px-6 py-5">
                {t("content.colQuestions")}
              </th>
              <th scope="col" className="px-6 py-5">
                {t("content.colLanguages")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 text-body">
            {modules.map((module) => (
              <tr key={module.id}>
                <td className="px-6 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-body-lg font-semibold">
                      {module.title}
                    </span>
                    {module.departmentName && (
                      <span className="rounded-full border border-neutral-500 px-2 py-0.5 text-small font-semibold">
                        {t("picker.departmentOnly", {
                          department: module.departmentName,
                        })}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">{moduleSteps(module) || "—"}</td>
                <td className="px-6 py-4">
                  {t("common.minutes", { minutes: module.estimatedMinutes })}
                </td>
                <td className="px-6 py-4">{module.questionCount}</td>
                <td className="px-6 py-4">
                  {module.languages.map((code) => languageLabel(code)).join(", ")}
                </td>
              </tr>
            ))}
            {!modulesQuery.isPending && modules.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-6 py-8 text-center text-neutral-700">
                  {hasFilters
                    ? t("content.noMatch")
                    : t("content.noModules")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
