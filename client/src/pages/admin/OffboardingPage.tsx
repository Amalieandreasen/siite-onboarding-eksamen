import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import Button from "../../components/ui/Button";
import Tabs from "../../components/ui/Tabs";
import type { OffboardingContext } from "../../lib/offboardingContext";
import type { OffboardingTemplateItem } from "../../types/offboarding";
import CreateCaseModal from "../../components/offboarding/CreateCaseModal";
import TaskTemplateModal from "../../components/offboarding/TaskTemplateModal";

type OffboardingTab = "cases" | "checklist";

export default function OffboardingPage() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const tabs: { id: OffboardingTab; label: string }[] = [
    { id: "cases", label: t("offboarding.cases") },
    { id: "checklist", label: t("offboarding.checklist") },
  ];

  const active: OffboardingTab = pathname.startsWith("/offboarding/checklist")
    ? "checklist"
    : "cases";

  const [createOpen, setCreateOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<
    undefined | null | OffboardingTemplateItem
  >();

  const context: OffboardingContext = { openTask: setEditingTask };

  return (
    <section>
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-display font-bold">{t("nav.offboarding")}</h1>
          <p className="mt-2 text-body-lg text-neutral-700">
            {t("offboarding.intro")}
          </p>
        </div>
        {active === "cases" ? (
          <Button onClick={() => setCreateOpen(true)}>
            {t("offboarding.create")}
          </Button>
        ) : (
          <Button onClick={() => setEditingTask(null)}>
            {t("offboarding.addTask")}
          </Button>
        )}
      </div>
      <div className="mt-8">
        <Tabs
          tabs={tabs}
          active={active}
          onChange={(id) => navigate(`/offboarding/${id}`)}
          label={t("nav.offboarding")}
        />
      </div>
      <div
        role="tabpanel"
        id={`panel-${active}`}
        aria-labelledby={`tab-${active}`}
        className="mt-6">
        <Outlet context={context} />
      </div>

      {createOpen && <CreateCaseModal onClose={() => setCreateOpen(false)} />}
      {editingTask !== undefined && (
        <TaskTemplateModal
          item={editingTask}
          onClose={() => setEditingTask(undefined)}
        />
      )}
    </section>
  );
}
