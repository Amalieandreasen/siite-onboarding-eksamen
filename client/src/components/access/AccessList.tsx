import { useTranslation } from "react-i18next";
import { useReportMissingMutation } from "../../api/mutations/access/useReportMissingMutation";
import { useSetAccessMutation } from "../../api/mutations/access/useSetAccessMutation";
import { getAccessStatus } from "../../lib/accessStatus";
import type { AccessItem } from "../../types/access";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import AccessBadge from "./AccessBadge";

export default function AccessList({ items }: { items: AccessItem[] }) {
  const setAccessMutation = useSetAccessMutation();
  const reportMutation = useReportMissingMutation();
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-4">
      {(setAccessMutation.isError || reportMutation.isError) && (
        <Alert>{t("common.saveError")}</Alert>
      )}

      <div className="overflow-hidden rounded-md border border-neutral-300 bg-neutral-0">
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
                {t("common.status")}
              </th>
              <th scope="col" className="px-6 py-5">
                <span className="sr-only">{t("common.actions")}</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 text-body">
            {items.map((item) => {
              const isSaving =
                setAccessMutation.isPending &&
                setAccessMutation.variables?.systemId === item.id;
              const isReporting =
                reportMutation.isPending &&
                reportMutation.variables === item.id;

              return (
                <tr key={item.id}>
                  <td className="px-6 py-4">
                    <label className="inline-flex cursor-pointer items-center gap-4">
                      <input
                        type="checkbox"
                        className="size-5 shrink-0 cursor-pointer accent-primary-600 disabled:cursor-not-allowed"
                        checked={item.hasAccess}
                        disabled={isSaving}
                        onChange={(event) =>
                          setAccessMutation.mutate({
                            systemId: item.id,
                            hasAccess: event.target.checked,
                          })
                        }
                      />
                      <span className="text-body-lg font-semibold">
                        {item.name}
                      </span>
                    </label>
                  </td>
                  <td className="px-6 py-4">{item.category}</td>
                  <td className="px-6 py-4">
                    <AccessBadge item={item} />
                  </td>
                  <td className="px-6 py-4 text-right">
                    {getAccessStatus(item) === "not_checked" && (
                      <Button
                        variant="secondary"
                        size="small"
                        aria-label={t("systemAccess.reportAria", { name: item.name })}
                        disabled={isReporting}
                        onClick={() => reportMutation.mutate(item.id)}>
                        {isReporting ? t("systemAccess.reporting") : t("systemAccess.report")}
                      </Button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
