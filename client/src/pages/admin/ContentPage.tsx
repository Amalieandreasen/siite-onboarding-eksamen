import { Outlet, useLocation, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import ButtonLink from "../../components/ui/ButtonLink";
import Tabs from "../../components/ui/Tabs";

type ContentTab = "modules" | "templates";

export default function ContentPage() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const tabs: { id: ContentTab; label: string }[] = [
    { id: "modules", label: t("content.modules") },
    { id: "templates", label: t("content.templates") },
  ];

  const active: ContentTab = pathname.startsWith("/content/templates")
    ? "templates"
    : "modules";

  return (
    <section>
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-display font-bold">{t("nav.content")}</h1>
          <p className="mt-2 text-body-lg text-neutral-700">
            {t("content.intro")}
          </p>
        </div>
        {active === "templates" && (
          <ButtonLink to="/content/templates/new">
            {t("content.createTemplate")}
          </ButtonLink>
        )}
      </div>
      <div className="mt-8">
        <Tabs
          tabs={tabs}
          active={active}
          onChange={(id) => navigate(`/content/${id}`)}
          label={t("nav.content")}
        />
      </div>
      <div
        role="tabpanel"
        id={`panel-${active}`}
        aria-labelledby={`tab-${active}`}
        className="mt-6">
        <Outlet />
      </div>
    </section>
  );
}
