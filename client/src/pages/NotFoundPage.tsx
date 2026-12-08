import { Link } from "react-router";
import { useTranslation } from "react-i18next";

export default function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">{t("notFound.title")}</h1>
      <Link to="/" className="text-blue-700 underline">
        {t("notFound.back")}
      </Link>
    </section>
  );
}
