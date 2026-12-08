import { Fragment } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";

interface Crumb {
  label: string;
  to: string;
}

interface BreadcrumbProps {
  name?: string;
  parents?: Crumb[];
}

export default function Breadcrumb({
  name,
  parents,
}: BreadcrumbProps) {
  const { t } = useTranslation();
  const crumbs = parents ?? [{ label: t("nav.employees"), to: "/employees" }];

  return (
    <nav aria-label={t("common.breadcrumb")} className="text-body text-neutral-700">
      {crumbs.map((crumb, index) => (
        <Fragment key={crumb.to}>
          {index > 0 && " / "}
          <Link to={crumb.to} className="hover:underline">
            {crumb.label}
          </Link>
        </Fragment>
      ))}
      {name && (
        <>
          {" / "}
          <span aria-current="page">{name}</span>
        </>
      )}
    </nav>
  );
}
