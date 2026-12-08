import { useState } from "react";
import { Link, Navigate } from "react-router";
import { useTranslation } from "react-i18next";
import { useLoginMutation } from "../../api/mutations/auth/useLoginMutation";
import { useMeQuery } from "../../api/queries/auth/useMeQuery";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import TextField from "../../components/ui/TextField";
import { APIError } from "../../lib/api";

// returnerer en nøgle, fordi funktionen ligger uden for komponenten og ikke kan bruge useTranslation
function getErrorKey(error: Error) {
  if (
    error instanceof APIError &&
    (error.status === 400 || error.status === 401)
  ) {
    return "login.errorWrong" as const;
  }
  if (error instanceof APIError && error.status === 429) {
    return "login.errorTooMany" as const;
  }
  return "common.somethingWrong" as const;
}

export default function LoginPage() {
  const { data: user } = useMeQuery();
  const loginMutation = useLoginMutation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { t } = useTranslation();

  if (user) return <Navigate to="/" replace />;

  return (
    <>
      <h1 className="text-display font-bold text-neutral-900">
        {t("login.title")}
      </h1>
      <p className="mt-2 text-body-lg text-neutral-700">{t("login.intro")}</p>

      {loginMutation.isError && (
        <div className="mt-8">
          <Alert>{t(getErrorKey(loginMutation.error))}</Alert>
        </div>
      )}

      <form
        className="mt-8 flex flex-col"
        onSubmit={(event) => {
          event.preventDefault();
          loginMutation.mutate(
            { email, password },
            { onError: () => setPassword("") },
          );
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
        <TextField
          className="mt-6"
          label={t("login.password")}
          type="password"
          autoComplete="current-password"
          placeholder={t("login.passwordPlaceholder")}
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <Link
          to="/forgot-password"
          className="mt-3 self-start text-body font-semibold text-neutral-900 hover:underline">
          {t("login.forgot")}
        </Link>
        <Button
          type="submit"
          className="mt-8 w-full"
          disabled={loginMutation.isPending}>
          {loginMutation.isPending ? t("login.submitting") : t("login.submit")}
        </Button>
      </form>
    </>
  );
}
