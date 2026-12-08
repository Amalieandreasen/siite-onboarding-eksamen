import { useTranslation } from "react-i18next";
import { useMyAccessQuery } from "../../api/queries/access/useMyAccessQuery";
import AccessList from "../../components/access/AccessList";
import Alert from "../../components/ui/Alert";
import EmptyState from "../../components/ui/EmptyState";
import ProgressBar from "../../components/ui/ProgressBar";
import type { AccessItem } from "../../types/access";

function AccessOverview({ items }: { items: AccessItem[] }) {
  const { t } = useTranslation();

  if (items.length === 0) {
    return (
      <EmptyState text={t("systemAccess.empty")} />
    );
  }

  const readyCount = items.filter((item) => item.hasAccess).length;
  const totalCount = items.length;
  const percent = totalCount === 0 ? 0 : (readyCount / totalCount) * 100;

  return (
    <>
      <div className="rounded-lg border border-neutral-300 bg-neutral-0 p-6">
        <p className="text-body font-semibold text-neutral-700">{t("systemAccess.yourAccess")}</p>
        <p className="mb-4 mt-2 text-h2 font-bold">
          {t("systemAccess.ready", { ready: readyCount, total: totalCount })}
        </p>
        <ProgressBar percent={percent} label={t("systemAccess.readyLabel")} />
      </div>

      <section aria-labelledby="your-systems-title">
        <h2 id="your-systems-title" className="mb-4 text-h2 font-bold">
          {t("systemAccess.yourSystems")}
        </h2>
        <AccessList items={items} />
      </section>
    </>
  );
}

export default function SystemAccessPage() {
  const accessQuery = useMyAccessQuery();
  const { t } = useTranslation();

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h1 className="text-display font-bold">{t("nav.systemAccess")}</h1>
        <p className="mt-2 text-body text-neutral-700">
          {t("systemAccess.intro")}
        </p>
      </div>
      {accessQuery.isPending ? (
        <p aria-live="polite">{t("systemAccess.loading")}</p>
      ) : accessQuery.isError ? (
        <Alert>{t("systemAccess.loadError")}</Alert>
      ) : (
        <AccessOverview items={accessQuery.data} />
      )}
    </section>
  );
}
