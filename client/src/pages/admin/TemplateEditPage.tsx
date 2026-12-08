import { useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { useTemplateQuery } from "../../api/queries/templates/useTemplateQuery";
import TemplateForm from "../../components/content/TemplateForm";
import Alert from "../../components/ui/Alert";
import Breadcrumb from "../../components/ui/BreadCrumb";
import { APIError } from "../../lib/api";
import { templateTrail } from "../../lib/templateTrails";

export default function TemplateEditPage() {
  const { id } = useParams();
  const templateId = Number(id);
  const templateQuery = useTemplateQuery(id === undefined ? 0 : templateId);
  const { t } = useTranslation();

  if (id === undefined) {
    return <TemplateForm key="new" template={null} />;
  }

  if (
    !Number.isInteger(templateId) ||
    templateId <= 0 ||
    templateQuery.isError
  ) {
    return (
      <section className="flex flex-col gap-6">
        <Breadcrumb parents={templateTrail()} />
        <Alert>
          {templateQuery.error instanceof APIError &&
          templateQuery.error.status !== 404
            ? t("template.loadError")
            : t("template.notFound")}
        </Alert>
      </section>
    );
  }

  if (templateQuery.isPending) {
    return <p aria-live="polite">{t("template.loading")}</p>;
  }

  return (
    <TemplateForm key={templateQuery.data.id} template={templateQuery.data} />
  );
}
