import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { useResetPasswordMutation } from "../../api/mutations/auth/useResetPasswordMutation";
import LinkExpired from "../../components/auth/LinkExpired";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import TextField from "../../components/ui/TextField";
import { APIError } from "../../lib/api";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const resetMutation = useResetPasswordMutation();
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [mismatch, setMismatch] = useState(false);
  const { t } = useTranslation();

  const Linkinvalid =
    !token ||
    (resetMutation.error instanceof APIError &&
      resetMutation.error.status === 400);

  if (Linkinvalid) {
    return <LinkExpired message={t("reset.expired")} />;
  }

  if (resetMutation.isSuccess) {
    return (
      <>
        <h1 className="text-display font-bold text-neutral-900">
          {t("reset.doneTitle")}
        </h1>
        <p className="mt-2 text-body-lg text-neutral-700">
          {t("reset.doneText")}
        </p>
        <Button className="mt-8 w-full" onClick={() => navigate("/login")}>
          {t("auth.goToLogin")}
        </Button>
      </>
    );
  }
  return (
    <>
      <h1 className="text-display font-bold text-neutral-900">
        {t("reset.title")}
      </h1>
      <p className="mt-2 text-body-lg text-neutral-700">
        {t("reset.intro")}
      </p>
      {mismatch && (
        <div className="mt-8">
          <Alert>{t("auth.mismatch")}</Alert>
        </div>
      )}
      {resetMutation.isError && (
        <div className="mt-8">
          <Alert>{t("common.somethingWrong")}</Alert>
        </div>
      )}
      <form
        className="mt-8 flex flex-col"
        onSubmit={(event) => {
          event.preventDefault();
          if (password !== repeatPassword) {
            setMismatch(true);
            return;
          }
          setMismatch(false);
          resetMutation.mutate({ token, password });
        }}>
        <TextField
          label={t("reset.newPassword")}
          type="password"
          autoComplete="new-password"
          placeholder={t("auth.passwordPlaceholder")}
          required
          minLength={15}
          maxLength={128}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <TextField
          className="mt-6"
          label={t("auth.repeatPassword")}
          type="password"
          autoComplete="new-password"
          placeholder={t("auth.repeatPlaceholder")}
          required
          value={repeatPassword}
          onChange={(event) => setRepeatPassword(event.target.value)}
        />
        <p className="mt-3 text-small text-neutral-500">
          {t("auth.passwordHint")}
        </p>

        <Button
          type="submit"
          className="mt-8 w-full"
          disabled={resetMutation.isPending}>
          {resetMutation.isPending ? t("common.saving") : t("reset.submit")}
        </Button>
      </form>
    </>
  );
}
