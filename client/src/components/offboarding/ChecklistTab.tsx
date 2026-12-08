import { useTranslation } from "react-i18next";
import { useTemplateItemsQuery } from "../../api/queries/offboarding/useTemplateItemsQuery";
import { formatDate } from "../../lib/format";
import { categoryLabel, localizeTask } from "../../lib/offboarding";
import { useOffboardingContext } from "../../lib/offboardingContext";
import Alert from "../ui/Alert";
import Button from "../ui/Button";

export default function ChecklistTab() {
  const itemsQuery = useTemplateItemsQuery();
  const { openTask } = useOffboardingContext();
  const items = itemsQuery.data ?? [];
  const { t } = useTranslation();

  if (itemsQuery.isError) {
    return <Alert>{t("offboarding.checklistLoadError")}</Alert>;
  }

  return (
    <>
      <p className="text-body" aria-live="polite">
        <span className="font-semibold">
          {itemsQuery.isPending
            ? t("myTasks.loading")
            : t("offboarding.taskCount", { count: items.length })}
        </span>
        <span className="ml-2 text-neutral-700">
          {t("offboarding.checklistIntro")}
        </span>
      </p>
      <div className="mt-4 overflow-hidden rounded-md border border-neutral-300 bg-neutral-0">
        <table className="w-full text-left">
          <thead className="bg-primary-50 text-small font-semibold uppercase tracking-wide text-neutral-700">
            <tr>
              <th scope="col" className="px-6 py-5">
                {t("offboarding.task")}
              </th>
              <th scope="col" className="px-6 py-5">
                {t("offboarding.category")}
              </th>
              <th scope="col" className="px-6 py-5">
                {t("offboarding.hasChoice")}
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
            {items.map((item) => (
              <tr key={item.id}>
                <td
                  className="px-6 py-4 text-body-lg font-semibold"
                  lang={localizeTask(item).language}>
                  {localizeTask(item).text}
                </td>
                <td className="px-6 py-4">{categoryLabel(item.category)}</td>
                <td className="px-6 py-4">
                  {item.options.length > 0 ? t("common.yes") : t("common.no")}
                </td>
                <td className="px-6 py-4">{formatDate(item.updatedAt)}</td>
                <td className="px-6 py-4 text-right">
                  <Button
                    variant="secondary"
                    size="small"
                    aria-label={t("common.editName", {
                      name: localizeTask(item).text,
                    })}
                    onClick={() => openTask(item)}>
                    {t("common.edit")}
                  </Button>
                </td>
              </tr>
            ))}
            {!itemsQuery.isPending && items.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-6 py-8 text-center text-neutral-700">
                  {t("offboarding.checklistEmpty")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
