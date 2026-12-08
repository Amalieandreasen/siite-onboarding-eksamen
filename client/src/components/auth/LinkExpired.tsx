import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import Alert from "../ui/Alert";
import Button from "../ui/Button";

interface LinkExpiredProps {
  message: string;
  showResetButton?: boolean;
}

export default function LinkExpired({
  message,
  showResetButton = true,
}: LinkExpiredProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <>
      <h1 className="text-display font-bold text-neutral-900">
        {t("linkExpired.title")}
      </h1>
      <p className="mt-2 text-body-lg text-neutral-700">
        {t("linkExpired.intro")}
      </p>
      <div className="mt-8">
        <Alert>{message}</Alert>
      </div>
      <Button className="mt-8 w-full" onClick={() => navigate("/login")}>
        {t("auth.goToLogin")}
      </Button>
      {showResetButton && (
        <Button
          variant="secondary"
          className="mt-4 w-full"
          onClick={() => navigate("/forgot-password")}>
          {t("linkExpired.reset")}
        </Button>
      )}
    </>
  );
}
