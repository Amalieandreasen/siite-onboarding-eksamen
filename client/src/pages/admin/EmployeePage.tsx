import { useState } from "react";
import { useParams } from "react-router";
import { useTranslation } from "react-i18next";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Select from "../../components/ui/Select";
import StatusBadge from "../../components/ui/StatusBadge";
import TextField from "../../components/ui/TextField";
import { useUserQuery } from "../../api/queries/users/useUserQuery";
import { useResendInvitationMutation } from "../../api/mutations/users/useResendInvitationMutation";
import Tabs from "../../components/ui/Tabs";
import { APIError } from "../../lib/api";
import { LANGUAGES, languageLabel } from "../../lib/language";
import Breadcrumb from "../../components/ui/BreadCrumb";
import Card from "../../components/ui/Card";
import { useUserPlanQuery } from "../../api/queries/plans/useUserPlanQuery";
import EmployeePlanTab from "../../components/plan/EmployeePlanTab";
import OverallProgressCard from "../../components/plan/OverallProgressCard";
import { jobRoleLabel } from "../../lib/jobRole";

type TabId = "plan" | "details";

function getResendErrorKey(error: Error) {
  if (error instanceof APIError && error.status === 409) {
    return "employee.alreadyActive" as const;
  }
  return "employee.resendError" as const;
}

export default function EmployeePage() {
  const { id } = useParams();
  const userQuery = useUserQuery(Number(id));
  const planQuery = useUserPlanQuery(Number(id));
  const resendMutation = useResendInvitationMutation();
  const [tab, setTab] = useState<TabId>("plan");
  const { t } = useTranslation();
  const tabs: { id: TabId; label: string }[] = [
    { id: "plan", label: t("employee.tabPlan") },
    { id: "details", label: t("employee.tabDetails") },
  ];

  if (userQuery.isError || !Number.isInteger(Number(id))) {
    return (
      <section>
        <Breadcrumb />
        <div className="mt-6">
          <Alert>
            {userQuery.error instanceof APIError &&
            userQuery.error.status !== 404
              ? t("employee.loadError")
              : t("employee.notFound")}
          </Alert>
        </div>
      </section>
    );
  }

  if (userQuery.isPending) {
    return <p aria-live="polite">{t("employee.loading")}</p>;
  }

  const user = userQuery.data;
  const plan = planQuery.data ?? null;
  const canResend = user?.status === "invited";
  const canEditPlan = true;

  return (
    <section className="flex flex-col gap-6">
      <Breadcrumb name={user.name} />

      <header>
        <h1 className="text-display font-bold">{user.name}</h1>
        <p className="mt-1 text-body-lg text-neutral-700">
          {[
            plan && jobRoleLabel(plan.jobRole),
            user.departmentName,
            languageLabel(user.language),
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </header>

      {plan && (
        <OverallProgressCard
          completedCount={plan.completedCount}
          totalCount={plan.totalCount}
        />
      )}

      <Tabs
        label={t("employee.sections")}
        tabs={tabs}
        active={tab}
        onChange={setTab}
      />

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "plan" &&
          (planQuery.isPending ? (
            <p aria-live="polite">{t("employee.loadingPlan")}</p>
          ) : planQuery.isError ? (
            <Alert>{t("employee.planError")}</Alert>
          ) : (
            <EmployeePlanTab
              userId={user.id}
              employeeName={user.name}
              employeeDepartmentId={user.departmentId}
              plan={plan}
              canEdit={canEditPlan}
            />
          ))}
        {tab === "details" && (
          <div className="flex flex-col gap-6">
            <Card title={t("employee.personal")}>
              <div className="grid grid-cols-3 gap-4">
                <TextField
                  label={t("common.fullName")}
                  value={user.name}
                  readOnly
                />
                <TextField
                  label={t("login.email")}
                  value={user.email}
                  readOnly
                />
                <Select
                  label={t("common.language")}
                  value={user.language}
                  disabled>
                  {LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {languageLabel(lang.code)}
                    </option>
                  ))}
                </Select>
              </div>
            </Card>
            <Card title={t("employee.work")}>
              <div className="grid grid-cols-2 gap-4">
                <TextField
                  label={t("common.department")}
                  value={user.departmentName}
                  readOnly
                />
              </div>
            </Card>
            <Card title={t("employee.access")}>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Select label={t("common.role")} value={user.role} disabled>
                    <option value="employee">{t("header.employee")}</option>
                    <option value="admin">{t("header.admin")}</option>
                  </Select>
                  <p className="text-small text-neutral-700">
                    {t("employee.adminHint")}
                  </p>
                </div>
                <div className="flex flex-col items-start gap-2">
                  <p className="text-body font-semibold text-neutral-900">
                    {t("common.status")}
                  </p>
                  <StatusBadge status={user.status} />
                  {canResend && (
                    <>
                      {resendMutation.isSuccess && (
                        <p
                          role="status"
                          className="text-small text-neutral-700">
                          {t("employee.resent", { email: user.email })}
                        </p>
                      )}
                      {resendMutation.isError && (
                        <Alert>
                          {t(getResendErrorKey(resendMutation.error))}
                        </Alert>
                      )}
                      <Button
                        variant="secondary"
                        disabled={resendMutation.isPending}
                        onClick={() => resendMutation.mutate(user.id)}>
                        {resendMutation.isPending
                          ? t("forgot.sending")
                          : t("employee.resend")}
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </section>
  );
}
