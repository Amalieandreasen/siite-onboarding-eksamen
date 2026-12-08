import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { useForgotPasswordMutation } from "../../api/mutations/auth/useForgotPasswordMutation";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import TextField from "../../components/ui/TextField";
import { APIError } from "../../lib/api";

// returnerer en nøgle, ligesom getErrorKey på login-siden
function getErrorKey(error: Error) {
  if (error instanceof APIError && error.status === 429) {
    return "auth.tooManyAttempts" as const;
  }
  return "common.somethingWrong" as const;
}

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const forgotMutation = useForgotPasswordMutation();
  const [email, setEmail] = useState("");
  const { t } = useTranslation();

  if (forgotMutation.isSuccess) {
    return (
      <>
        <h1 className="text-display font-bold text-neutral-900">
          {t("forgot.checkEmail")}
        </h1>
        <p className="mt-2 wrap-break-word text-body-lg text-neutral-700">
          {t("forgot.sent", { email })}
        </p>
        <Button className="mt-8 w-full" onClick={() => navigate("/login")}>
          {t("auth.backToLogin")}
        </Button>
      </>
    );
  }

  return (
    <>
      <h1 className="text-display font-bold text-neutral-900">
        {t("forgot.title")}
      </h1>
      <p className="mt-2 text-body-lg text-neutral-700">
        {t("forgot.intro")}
      </p>

      {forgotMutation.isError && (
        <div className="mt-8">
          <Alert>{t(getErrorKey(forgotMutation.error))}</Alert>
        </div>
      )}

      <form
        className="mt-8 flex flex-col"
        onSubmit={(event) => {
          event.preventDefault();
          forgotMutation.mutate(email);
        }}>
        <TextField
          label={t("login.email")}
          type="email"
          autoComplete="email"
          placeholder="name@company.com"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <Link
          to="/login"
          className="mt-3 self-start text-body font-semibold text-neutral-900 hover:underline">
          {t("auth.backToLogin")}
        </Link>
        <Button
          type="submit"
          className="mt-8 w-full"
          disabled={forgotMutation.isPending}>
          {forgotMutation.isPending ? t("forgot.sending") : t("forgot.submit")}
        </Button>
      </form>
    </>
  );
}
