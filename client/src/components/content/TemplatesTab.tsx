import { useTranslation } from "react-i18next";
import { useTemplatesQuery } from "../../api/queries/templates/useTemplatesQuery";
import { jobRoleLabel } from "../../lib/jobRole";
import Alert from "../ui/Alert";
import ButtonLink from "../ui/ButtonLink";
import { formatDate } from "../../lib/format";

export default function TemplatesTab() {
  const templatesQuery = useTemplatesQuery();
  const templates = templatesQuery.data ?? [];
  const { t } = useTranslation();

  if (templatesQuery.isError) {
    return <Alert>{t("template.listError")}</Alert>;
  }

  return (
    <>
      <p className="text-body" aria-live="polite">
        <span className="font-semibold">
          {templatesQuery.isPending
            ? t("createEmployee.loadingTemplates")
            : t("template.count", { count: templates.length })}
        </span>
        <span className="ml-2 text-neutral-700">{t("template.listIntro")}</span>
      </p>
      <div className="mt-4 overflow-hidden rounded-md border border-neutral-300 bg-neutral-0">
        <table className="w-full text-left">
          <thead className="bg-primary-50 text-small font-semibold uppercase tracking-wide text-neutral-700">
            <tr>
              <th scope="col" className="px-6 py-5">
                {t("template.colTemplate")}
              </th>
              <th scope="col" className="px-6 py-5">
                {t("common.jobRole")}
              </th>
              <th scope="col" className="px-6 py-5">
                {t("content.modules")}
              </th>
              <th scope="col" className="px-6 py-5">
                {t("template.colUsedBy")}
              </th>
              <th scope="col" className="px-6 py-5">
                {t("common.lastUpdated")}
              </th>
              <th scope="col" className="px-6 py-5">
                <span className="sr-only">{t("common.edit")}</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 text-body">
            {templates.map((template) => (
              <tr key={template.id}>
                <td className="px-6 py-4 text-body-lg font-semibold">
                  {template.name}
                </td>
                <td className="px-6 py-4">{jobRoleLabel(template.jobRole)}</td>
                <td className="px-6 py-4">
                  {t("common.moduleCount", { count: template.moduleCount })}
                </td>
                <td className="px-6 py-4">
                  {t("employees.count", { count: template.usedBy })}
                </td>
                <td className="px-6 py-4">{formatDate(template.updatedAt)}</td>
                <td className="px-6 py-4 text-left">
                  <ButtonLink
                    to={`/content/templates/${template.id}`}
                    variant="secondary"
                    size="small"
                    aria-label={t("common.editName", { name: template.name })}>
                    {t("common.edit")}
                  </ButtonLink>
                </td>
              </tr>
            ))}
            {!templatesQuery.isPending && templates.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-8 text-center text-neutral-700">
                  {t("template.empty")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
