import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { useAcceptInvitationMutation } from "../../api/mutations/auth/useAcceptInvitationMutation";
import { useInvitationQuery } from "../../api/queries/auth/useInvitationQuery";
import LinkExpired from "../../components/auth/LinkExpired";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import TextField from "../../components/ui/TextField";
import { APIError } from "../../lib/api";

export default function SetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const invitationQuery = useInvitationQuery(token);
  const acceptMutation = useAcceptInvitationMutation();
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [mismatch, setMismatch] = useState(false);
  const { t } = useTranslation();

  const linkInvalid =
    !token ||
    (invitationQuery.error instanceof APIError &&
      invitationQuery.error.status === 400) ||
    (acceptMutation.error instanceof APIError &&
      acceptMutation.error.status === 400);

  if (linkInvalid) {
    return <LinkExpired message={t("setPassword.expired")} showResetButton={false} />;
  }

  if (invitationQuery.isPending) {
    return <p className="text-body-lg text-neutral-700">{t("common.loading")}</p>;
  }

  if (invitationQuery.isError) {
    return <Alert>{t("common.somethingWrong")}</Alert>;
  }

  if (acceptMutation.isSuccess) {
    return (
      <>
        <h1 className="text-display font-bold text-neutral-900">
          {t("setPassword.doneTitle")}
        </h1>
        <p className="mt-2 text-body-lg text-neutral-700">
          {t("setPassword.doneText")}
        </p>
        <Button className="mt-8 w-full" onClick={() => navigate("/login")}>
          {t("auth.goToLogin")}
        </Button>
      </>
    );
  }

  const { name, email } = invitationQuery.data;
  return (
    <>
      <h1 className="text-display font-bold text-neutral-900">
        {t("setPassword.title")}
      </h1>
      <p className="mt-2 text-body-lg text-neutral-700">
        {t("setPassword.intro", { name })}
      </p>
      {mismatch && (
        <div className="mt-8">
          <Alert>{t("auth.mismatch")}</Alert>
        </div>
      )}
      {acceptMutation.isError && (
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
          acceptMutation.mutate({ token, password });
        }}>
        <TextField
          label={t("login.email")}
          type="email"
          autoComplete="username"
          value={email}
          readOnly
        />
        <TextField
          className="mt-6"
          label={t("login.password")}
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
          disabled={acceptMutation.isPending}>
          {acceptMutation.isPending ? t("common.saving") : t("setPassword.submit")}
        </Button>
      </form>
    </>
  );
}
