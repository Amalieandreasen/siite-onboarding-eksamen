import { ArrowRightIcon } from "@phosphor-icons/react";
import { Link, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { useCasesQuery } from "../../api/queries/offboarding/useCasesQuery";
import { formatDate } from "../../lib/format";
import { caseStatus, reasonLabel } from "../../lib/offboarding";
import Alert from "../ui/Alert";
import ProgressBadge from "../ui/ProgressBadge";
import ProgressBar from "../ui/ProgressBar";

export default function CasesTab() {
  const casesQuery = useCasesQuery();
  const cases = casesQuery.data ?? [];
  const sortedCases = [...cases].sort(
    (a, b) => Number(a.closedAt !== null) - Number(b.closedAt !== null),
  );
  const navigate = useNavigate();
  const { t } = useTranslation();

  if (casesQuery.isError) {
    return (
      <Alert>{t("offboarding.casesLoadError")}</Alert>
    );
  }

  return (
    <>
      <p className="text-body" aria-live="polite">
        <span className="font-semibold">
          {casesQuery.isPending
            ? t("offboarding.casesLoading")
            : t("offboarding.caseCount", { count: cases.length })}
        </span>
        <span className="ml-2 text-neutral-700">
          {t("offboarding.showingAll")}
        </span>
      </p>
      <div className="mt-4 overflow-hidden rounded-md border border-neutral-300 bg-neutral-0">
        <table className="w-full text-left">
          <thead className="bg-primary-50 text-small font-semibold uppercase tracking-wide text-neutral-700">
            <tr>
              <th scope="col" className="px-6 py-5">
                {t("header.employee")}
              </th>
              <th scope="col" className="px-6 py-5">
                {t("common.department")}
              </th>
              <th scope="col" className="px-6 py-5">
                {t("offboarding.reason")}
              </th>
              <th scope="col" className="px-6 py-5">
                {t("offboarding.lastWorkingDay")}
              </th>
              <th scope="col" className="px-6 py-5">
                {t("offboarding.tasksCompleted")}
              </th>
              <th scope="col" className="px-6 py-5">
                {t("common.status")}
              </th>
              <th scope="col" className="px-6 py-5">
                <span className="sr-only">{t("common.open")}</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 text-body">
            {sortedCases.map((c) => {
              const percent =
                c.totalCount === 0 ? 0 : (c.doneCount / c.totalCount) * 100;

              return (
                <tr
                  key={c.id}
                  onClick={() => navigate(`/offboarding/cases/${c.id}`)}
                  className={`cursor-pointer hover:bg-neutral-50 ${c.closedAt ? "text-neutral-700" : ""}`}>
                  <td className="px-6 py-4">
                    <Link
                      to={`/offboarding/cases/${c.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="text-body-lg font-semibold hover:underline">
                      {c.employeeName}
                    </Link>
                  </td>
                  <td className="px-6 py-4">{c.departmentName}</td>
                  <td className="px-6 py-4">{reasonLabel(c.reason)}</td>
                  <td className="px-6 py-4">{formatDate(c.startDate)}</td>
                  <td className="px-6 py-4">
                    <div className="flex min-w-48 items-center gap-3">
                      <div className="flex-1">
                        <ProgressBar
                          percent={percent}
                          label={t("offboarding.tasksCompletedFor", {
                            name: c.employeeName,
                          })}
                          showValue={false}
                        />
                      </div>
                      <span className="whitespace-nowrap font-semibold tabular-nums">
                        {t("common.xOfY", { x: c.doneCount, y: c.totalCount })}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <ProgressBadge status={caseStatus(c)} />
                  </td>
                  <td className="px-6 py-4 text-right text-neutral-700">
                    <ArrowRightIcon aria-hidden="true" size={20} />
                  </td>
                </tr>
              );
            })}
            {!casesQuery.isPending && cases.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-6 py-8 text-center text-neutral-700">
                  {t("offboarding.casesEmpty")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
