import { useTranslation } from "react-i18next";
import { useDepartmentsQuery } from "../../api/queries/departments/useDepartmentQuery";
import { languageLabel } from "../../lib/language";
import Alert from "../ui/Alert";
import { useOrganisationContext } from "../../lib/organisationContext";
import Button from "../ui/Button";

export default function DepartmentsTab() {
  const departmentsQuery = useDepartmentsQuery();
  const { openDepartment } = useOrganisationContext();
  const departments = departmentsQuery.data ?? [];
  const { t } = useTranslation();

  if (departmentsQuery.isError) {
    return <Alert>{t("organisation.departmentsError")}</Alert>;
  }

  return (
    <>
      <p className="text-body" aria-live="polite">
        <span className="font-semibold">
          {departmentsQuery.isPending
            ? t("organisation.departmentsLoading")
            : t("organisation.departmentCount", { count: departments.length })}
        </span>
        <span className="ml-2 text-neutral-700">
          {t("organisation.departmentsIntro")}
        </span>
      </p>

      <div className="mt-4 overflow-hidden rounded-md border border-neutral-300 bg-neutral-0">
        <table className="w-full text-left">
          <thead className="bg-primary-50 text-small font-semibold uppercase tracking-wide text-neutral-700">
            <tr>
              <th scope="col" className="px-6 py-5">
                {t("common.department")}
              </th>
              <th scope="col" className="px-6 py-5">
                {t("organisation.country")}
              </th>
              <th scope="col" className="px-6 py-5">
                {t("organisation.defaultLanguage")}
              </th>
              <th scope="col" className="px-6 py-5">
                <span className="sr-only">{t("common.edit")}</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 text-body">
            {departments.map((department) => (
              <tr key={department.id}>
                <td className="px-6 py-4 text-body-lg font-semibold">
                  {department.name}
                </td>
                <td className="px-6 py-4">{department.country}</td>
                <td className="px-6 py-4">
                  {languageLabel(department.defaultLanguage)}
                </td>
                <td className="px-6 py-4 text-right">
                  <Button
                    variant="secondary"
                    size="small"
                    aria-label={t("common.editName", { name: department.name })}
                    onClick={() => openDepartment(department)}>
                    {t("common.edit")}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
