import { useTranslation } from "react-i18next";
import { useSystemsQuery } from "../../api/queries/systems/useSystemsQuery";
import { formatDate } from "../../lib/format";
import { useOrganisationContext } from "../../lib/organisationContext";
import Alert from "../ui/Alert";
import Button from "../ui/Button";

export default function SystemAccessTab() {
  const systemsQuery = useSystemsQuery();
  const { openSystem } = useOrganisationContext();
  const systems = systemsQuery.data ?? [];
  const { t } = useTranslation();

  if (systemsQuery.isError) {
    return <Alert>{t("systemAccess.loadErrorAdmin")}</Alert>;
  }

  return (
    <>
      <p className="text-body" aria-live="polite">
        <span className="font-semibold">
          {systemsQuery.isPending
            ? t("systemAccess.loadingAdmin")
            : t("organisation.systemCount", { count: systems.length })}
        </span>
        <span className="ml-2 text-neutral-700">
          {t("organisation.systemsIntro")}
        </span>
      </p>
      <div className="mt-4 overflow-hidden rounded-md border border-neutral-300 bg-neutral-0">
        <table className="w-full text-left">
          <thead className="bg-primary-50 text-small font-semibold uppercase tracking-wide text-neutral-700">
            <tr>
              <th scope="col" className="px-6 py-5">
                {t("systemAccess.colSystem")}
              </th>
              <th scope="col" className="px-6 py-5">
                {t("systemAccess.colUsedFor")}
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
            {systems.map((system) => (
              <tr key={system.id}>
                <td className="px-6 py-4 text-body-lg font-semibold">
                  {system.name}
                </td>
                <td className="px-6 py-4">{system.category}</td>
                <td className="px-6 py-4">{formatDate(system.updatedAt)}</td>
                <td className="px-6 py-4 text-right">
                  <Button
                    variant="secondary"
                    size="small"
                    aria-label={t("common.editName", { name: system.name })}
                    onClick={() => openSystem(system)}>
                    {t("common.edit")}
                  </Button>
                </td>
              </tr>
            ))}
            {!systemsQuery.isPending && systems.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="px-6 py-8 text-center text-neutral-700">
                  {t("organisation.systemsEmpty")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
