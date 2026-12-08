import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import SystemModal from "../../components/organisation/SystemModal";
import Button from "../../components/ui/Button";
import Tabs from "../../components/ui/Tabs";
import type { OrganisationContext } from "../../lib/organisationContext";
import type { SystemItem } from "../../types/system";
import DepartmentModal from "../../components/organisation/DepartmentModal";
import type { Department } from "../../types/department";

type OrganisationTab = "departments" | "system-access";

export default function OrganisationPage() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const tabs: { id: OrganisationTab; label: string }[] = [
    { id: "departments", label: t("organisation.departments") },
    { id: "system-access", label: t("nav.systemAccess") },
  ];
  const active: OrganisationTab = pathname.startsWith(
    "/organisation/system-access",
  )
    ? "system-access"
    : "departments";

  const [editingSystem, setEditingSystem] = useState<
    SystemItem | null | undefined
  >();
  const [editingDepartment, setEditingDepartment] = useState<
    Department | null | undefined
  >();

  const context: OrganisationContext = {
    openSystem: setEditingSystem,
    openDepartment: setEditingDepartment,
  };

  return (
    <section>
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-display font-bold">{t("nav.organisation")}</h1>
          <p className="mt-2 text-body-lg text-neutral-700">
            {t("organisation.intro")}
          </p>
        </div>
        {active === "departments" ? (
          <Button onClick={() => setEditingDepartment(null)}>
            {t("organisation.addDepartment")}
          </Button>
        ) : (
          <Button onClick={() => setEditingSystem(null)}>
            {t("organisation.addSystem")}
          </Button>
        )}
      </div>
      <div className="mt-8">
        <Tabs
          tabs={tabs}
          active={active}
          onChange={(id) => navigate(`/organisation/${id}`)}
          label={t("nav.organisation")}
        />
      </div>
      <div
        role="tabpanel"
        id={`panel-${active}`}
        aria-labelledby={`tab-${active}`}
        className="mt-6">
        <Outlet context={context} />
      </div>
      {editingSystem !== undefined && (
        <SystemModal
          system={editingSystem}
          onClose={() => setEditingSystem(undefined)}
        />
      )}
      {editingDepartment !== undefined && (
        <DepartmentModal
          department={editingDepartment}
          onClose={() => setEditingDepartment(undefined)}
        />
      )}
    </section>
  );
}
