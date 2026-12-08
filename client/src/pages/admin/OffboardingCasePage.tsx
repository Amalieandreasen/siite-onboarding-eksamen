import { useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { useCaseQuery } from "../../api/queries/offboarding/useCaseQuery";
import Alert from "../../components/ui/Alert";
import Breadcrumb from "../../components/ui/BreadCrumb";
import ProgressBar from "../../components/ui/ProgressBar";
import { APIError } from "../../lib/api";
import { formatDate } from "../../lib/format";
import { jobRoleLabel } from "../../lib/jobRole";
import CaseTaskGroup from "../../components/offboarding/CaseTaskGroup";
import {
  offboardingCategories,
  reasonLabel,
  categoryLabel,
  caseStatus,
} from "../../lib/offboarding";
import { useState } from "react";
import HandleTaskModal from "../../components/offboarding/HandleTaskModal";
import type { OffboardingTask } from "../../types/offboarding";
import CompleteCaseCard from "../../components/offboarding/CompleteCaseCard";
import { LockSimpleIcon } from "@phosphor-icons/react";
import ProgressBadge from "../../components/ui/ProgressBadge";
import { useUsersQuery } from "../../api/queries/users/useUsersQuery";

export default function OffboardingCasePage() {
  const { id } = useParams();
  const caseId = Number(id);
  const caseQuery = useCaseQuery(caseId);
  const usersQuery = useUsersQuery();
  const [handlingTask, setHandlingTask] = useState<OffboardingTask | null>(
    null,
  );
  const { t } = useTranslation();
  const parents = [{ label: t("nav.offboarding"), to: "/offboarding/cases" }];

  if (caseQuery.isError || !Number.isInteger(Number(id)) || caseId <= 0) {
    return (
      <section>
        <Breadcrumb parents={parents} />
        <div className="mt-6">
          <Alert>
            {caseQuery.error instanceof APIError &&
            caseQuery.error.status !== 404
              ? t("offboarding.caseLoadError")
              : t("offboarding.caseNotFound")}
          </Alert>
        </div>
      </section>
    );
  }

  if (caseQuery.isPending) {
    return <p aria-live="polite">{t("offboarding.caseLoading")}</p>;
  }

  const c = caseQuery.data;
  const users = usersQuery.data ?? [];
  const people = users.filter(
    (user) => user.status === "active" && user.id !== c.userId,
  );

  const percent = c.totalCount === 0 ? 0 : (c.doneCount / c.totalCount) * 100;

  const subtitle = [c.jobRole && jobRoleLabel(c.jobRole), c.departmentName]
    .filter(Boolean)
    .join(" · ");

  return (
    <section className="flex flex-col gap-6">
      <Breadcrumb name={c.employeeName} parents={parents} />

      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-display font-bold">{c.employeeName}</h1>
          <p className="mt-1 text-body-lg text-neutral-700">{subtitle}</p>
        </div>
        <ProgressBadge status={caseStatus(c)} />
      </header>

      {c.closedAt && (
        <div className="flex items-start gap-3 rounded-md border border-neutral-300 bg-neutral-100 px-4 py-3 text-body text-neutral-900">
          <LockSimpleIcon
            aria-hidden="true"
            size={18}
            className="mt-0.5 shrink-0 text-neutral-700"
          />
          <p>
            <span className="font-semibold">
              {t("offboarding.closedOn", { date: formatDate(c.closedAt) })}
            </span>{" "}
            {c.reason === "leaving"
              ? t("offboarding.closedLeaving", { name: c.employeeName })
              : t("offboarding.closedRoleChange", {
                  name: c.employeeName,
                })}{" "}
            {t("offboarding.closedLocked")}
          </p>
        </div>
      )}

      <dl className="grid grid-cols-[1fr_1fr_1fr_2fr] divide-x divide-neutral-300 rounded-md border border-neutral-300 bg-neutral-0">
        <div className="px-4 py-3">
          <dt className="text-small text-neutral-700">
            {t("offboarding.reason")}
          </dt>
          <dd className="mt-1 text-body-lg font-semibold">
            {reasonLabel(c.reason)}
          </dd>
        </div>
        <div className="px-4 py-3">
          <dt className="text-small text-neutral-700">
            {t("offboarding.lastWorkingDay")}
          </dt>
          <dd className="mt-1 text-body-lg font-semibold">
            {formatDate(c.startDate)}
          </dd>
        </div>
        <div className="px-4 py-3">
          <dt className="text-small text-neutral-700">
            {t("offboarding.tasksCompleted")}
          </dt>
          <dd className="mt-1 text-body-lg font-semibold tabular-nums">
            {t("common.xOfY", { x: c.doneCount, y: c.totalCount })}
          </dd>
        </div>
        <div className="px-4 py-3">
          <dt className="text-small text-neutral-700">{t("myPlan.overall")}</dt>
          <dd className="mt-2">
            <ProgressBar
              percent={percent}
              label={t("offboarding.overallLabel")}
            />
          </dd>
        </div>
      </dl>

      <div className="flex flex-col gap-4">
        <div>
          <h2 className="text-h2 font-bold">
            {t("offboarding.checklistTitle")}
          </h2>
          <p className="mt-1 text-body text-neutral-700">
            {c.closedAt
              ? t("offboarding.checklistClosed")
              : t("offboarding.checklistOpen")}
          </p>
        </div>
        {offboardingCategories.map((category) => {
          const tasks = c.tasks.filter((task) => task.category === category);
          if (tasks.length === 0) return null;

          return (
            <CaseTaskGroup
              key={category}
              title={categoryLabel(category)}
              tasks={tasks}
              onHandle={setHandlingTask}
              readOnly={c.closedAt !== null}
            />
          );
        })}
      </div>

      {handlingTask && (
        <HandleTaskModal
          key={handlingTask.id}
          task={handlingTask}
          employeeName={c.employeeName}
          people={people}
          peopleLoading={usersQuery.isPending}
          canAssign
          onClose={() => setHandlingTask(null)}
        />
      )}
      {!c.closedAt && <CompleteCaseCard offboardingCase={c} />}
    </section>
  );
}
