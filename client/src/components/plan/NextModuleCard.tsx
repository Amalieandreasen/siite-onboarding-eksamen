import { PlayCircleIcon } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";
import ButtonLink from "../ui/ButtonLink";
import type { PlanItem } from "../../types/plan";

export default function NextModuleCard({ item }: { item: PlanItem }) {
  const { t } = useTranslation();

  return (
    <section
      aria-labelledby="next-module-title"
      className="flex items-center gap-6 rounded-lg bg-linear-to-r from-primary-50 to-primary-100 p-6">
      <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-neutral-0">
        <PlayCircleIcon
          aria-hidden="true"
          size={24}
          className="text-primary-600"
        />
      </span>
      <div className="flex-1">
        <p className="text-body font-semibold text-neutral-700">{t("myPlan.nextModule")}</p>
        <h2 id="next-module-title" className="mt-1 text-h2 font-bold">
          {item.title}
        </h2>
        <p className="mt-2 text-body text-neutral-700">
          {t("myPlan.estimated", { minutes: item.estimatedMinutes })}
        </p>
      </div>
      <ButtonLink to={`/modules/${item.moduleId}`}>
        {item.status === "in_progress" ? t("common.continue") : t("common.start")}
      </ButtonLink>
    </section>
  );
}
