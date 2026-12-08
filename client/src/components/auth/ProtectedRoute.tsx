import { Navigate, Outlet } from "react-router";
import { useTranslation } from "react-i18next";
import { useMeQuery } from "../../api/queries/auth/useMeQuery";

// Viser kun siderne, hvis brugeren er logget ind. Ellers sendes de til login.
// Intet vises, mens login tjekkes, så siden ikke blinker
export default function ProtectedRoute() {
  const { data: user, isPending, isError } = useMeQuery();
  const { t } = useTranslation();

  if (isPending) return null;
  if (isError) return <p className="p-6">{t("common.somethingWrong")}</p>;
  if (!user) return <Navigate to="/login" replace />;

  return <Outlet />;
}
