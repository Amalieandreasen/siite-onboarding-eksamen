import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";
import { useUsersQuery } from "../../api/queries/users/useUsersQuery";
import CreateEmployeeModal from "../../components/employees/CreateEmployeeModal";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Select from "../../components/ui/Select";
import StatusBadge from "../../components/ui/StatusBadge";
import TextField from "../../components/ui/TextField";
import { USER_STATUSES, statusLabel } from "../../lib/userStatus";
import type { CreatedUser, UserStatus } from "../../types/user";
import { useDepartmentsQuery } from "../../api/queries/departments/useDepartmentQuery";
import ProgressBar from "../../components/ui/ProgressBar";
import { jobRoleLabel } from "../../lib/jobRole";

export default function EmployeesPage() {
  const usersQuery = useUsersQuery();
  const { data: departments = [] } = useDepartmentsQuery();
  const [search, setSearch] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [status, setStatus] = useState<UserStatus | "">("");
  const [createOpen, setCreateOpen] = useState(false);
  const [created, setCreated] = useState<CreatedUser | null>(null);
  const navigate = useNavigate();
  const { t } = useTranslation();

  const query = search.trim().toLowerCase();
  const users = (usersQuery.data ?? []).filter(
    (user) =>
      (!query ||
        user.name.toLowerCase().includes(query) ||
        user.email.includes(query)) &&
      (!departmentId || user.departmentId === Number(departmentId)) &&
      (!status || user.status === status),
  );
  const hasFilters = search !== "" || departmentId !== "" || status !== "";

  return (
    <section>
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-display font-bold">{t("nav.employees")}</h1>
          <p className="mt-2 text-body-lg text-neutral-700">
            {t("employees.intro")}
          </p>
        </div>
        <Button
          onClick={() => {
            setCreated(null);
            setCreateOpen(true);
          }}>
          {t("employees.create")}
        </Button>
      </div>
      {created && (
        <p
          role="status"
          className="mt-6 rounded-md border border-success-600 bg-success-50 px-4 py-3 text-body">
          {created.invitationSent
            ? t("employees.createdSent", {
                name: created.name,
                email: created.email,
              })
            : t("employees.createdNotSent", { name: created.name })}
        </p>
      )}
      <div className="mt-8 grid grid-cols-[1fr_1fr_1fr_auto] items-end gap-4 rounded-md border border-neutral-200 bg-neutral-100 p-4">
        <TextField
          label={t("employees.search")}
          type="search"
          placeholder={t("employees.searchPlaceholder")}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Select
          label={t("common.department")}
          value={departmentId}
          onChange={(event) => setDepartmentId(event.target.value)}>
          <option value="">{t("employees.allDepartments")}</option>
          {departments.map((department) => (
            <option key={department.id} value={department.id}>
              {department.name}
            </option>
          ))}
        </Select>
        <Select
          label={t("common.status")}
          value={status}
          onChange={(event) =>
            setStatus(event.target.value as UserStatus | "")
          }>
          <option value="">{t("employees.allStatuses")}</option>
          {USER_STATUSES.map((value) => (
            <option key={value} value={value}>
              {statusLabel(value)}
            </option>
          ))}
        </Select>
        <Button
          variant="secondary"
          disabled={!hasFilters}
          onClick={() => {
            setSearch("");
            setDepartmentId("");
            setStatus("");
          }}>
          {t("employees.clearFilters")}
        </Button>
      </div>
      {usersQuery.isError ? (
        <div className="mt-8">
          <Alert>{t("employees.loadError")}</Alert>
        </div>
      ) : (
        <>
          <p className="mt-8 text-body-lg font-semibold" aria-live="polite">
            {usersQuery.isPending
              ? t("employees.loading")
              : t("employees.count", { count: users.length })}
          </p>
          <div className="mt-4 overflow-x-auto rounded-md border border-neutral-300 bg-neutral-0">
            <table className="w-full text-left">
              <thead className="bg-primary-50 text-small font-semibold uppercase tracking-wide text-neutral-700">
                <tr>
                  <th scope="col" className="px-4 py-5">
                    {t("common.name")}
                  </th>
                  <th scope="col" className="px-4 py-5">
                    {t("common.department")}
                  </th>
                  <th scope="col" className="px-4 py-5">
                    {t("common.jobRole")}
                  </th>
                  <th scope="col" className="px-4 py-5">
                    {t("plan.colProgress")}
                  </th>
                  <th scope="col" className="px-4 py-5">
                    {t("employees.colModulesCompleted")}
                  </th>
                  <th scope="col" className="px-4 py-5">
                    {t("common.status")}
                  </th>
                  <th scope="col" className="px-4 py-5">
                    <span className="sr-only">{t("common.open")}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 text-body">
                {users.map((user) => (
                  <tr
                    key={user.id}
                    onClick={() => navigate(`/employees/${user.id}`)}
                    className="cursor-pointer hover:bg-neutral-50">
                    <td className="px-6 py-4">
                      <Link
                        to={`/employees/${user.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-body-lg font-semibold text-neutral-900 hover:underline">
                        {user.name}
                      </Link>
                      <p className="text-neutral-700">{user.email}</p>
                    </td>
                    <td className="px-6 py-4">{user.departmentName}</td>
                    <td className="px-6 py-4">
                      {user.jobRole ? jobRoleLabel(user.jobRole) : "–"}
                    </td>
                    <td className="px-6 py-4">
                      {user.totalCount > 0 ? (
                        <div className="w-32">
                          <ProgressBar
                            percent={
                              (user.completedCount / user.totalCount) * 100
                            }
                            label={t("plan.colProgress")}
                          />
                        </div>
                      ) : (
                        "–"
                      )}
                    </td>
                    <td className="px-6 py-4 tabular-nums">
                      {user.totalCount > 0
                        ? t("employees.modulesOf", {
                            done: user.completedCount,
                            total: user.totalCount,
                          })
                        : "–"}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={user.status} />
                    </td>
                    <td className="px-6 py-4 text-right text-neutral-700">
                      <ArrowRightIcon aria-hidden="true" size={20} />
                    </td>
                  </tr>
                ))}
                {!usersQuery.isPending && users.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-8 text-center text-neutral-700">
                      {t("employees.noMatch")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
      {createOpen && (
        <CreateEmployeeModal
          onClose={() => setCreateOpen(false)}
          onCreated={(user) => {
            setCreated(user);
            setCreateOpen(false);
          }}
        />
      )}
    </section>
  );
}
