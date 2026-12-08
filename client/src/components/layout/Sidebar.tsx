import {
  BuildingsIcon,
  LayoutIcon,
  NotepadIcon,
  SignInIcon,
  UsersIcon,
  ListChecksIcon,
  ClipboardTextIcon,
  type Icon,
} from "@phosphor-icons/react";
import { NavLink } from "react-router";
import { useTranslation } from "react-i18next";
import type { Role } from "../../types/auth";
import { useMyTasksQuery } from "../../api/queries/offboarding/useMyTasksQuery";

interface NavItem {
  to: string;
  labelKey:
    | "nav.employees"
    | "nav.content"
    | "nav.offboarding"
    | "nav.organisation"
    | "nav.myTasks"
    | "nav.myPlan"
    | "nav.systemAccess";
  icon: Icon;
}

const adminNav: NavItem[] = [
  { to: "/employees", labelKey: "nav.employees", icon: UsersIcon },
  { to: "/content", labelKey: "nav.content", icon: LayoutIcon },
  { to: "/offboarding", labelKey: "nav.offboarding", icon: SignInIcon },
  { to: "/organisation", labelKey: "nav.organisation", icon: BuildingsIcon },
  { to: "/my-tasks", labelKey: "nav.myTasks", icon: ClipboardTextIcon },
];

const employeeNav: NavItem[] = [
  { to: "/", labelKey: "nav.myPlan", icon: NotepadIcon },
  { to: "/system-access", labelKey: "nav.systemAccess", icon: ListChecksIcon },
  { to: "/my-tasks", labelKey: "nav.myTasks", icon: ClipboardTextIcon },
];

export default function Sidebar({ role }: { role: Role }) {
  const items = role === "admin" ? adminNav : employeeNav;
  const myTasks = useMyTasksQuery();
  const tasks = myTasks.data ?? [];
  const openCount = tasks.filter((task) => task.status !== "done").length;
  const visibleItems = items.filter(
    (item) => item.to !== "/my-tasks" || tasks.length > 0,
  );
  const { t } = useTranslation();

  return (
    <nav
      aria-label={t("nav.main")}
      className="w-62 shrink-0 border-r border-neutral-300 bg-neutral-0 p-4">
      <ul className="flex flex-col gap-2">
        {visibleItems.map(({ to, labelKey, icon: ItemIcon }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-4 py-3 text-body-lg ${
                  isActive
                    ? "bg-primary-50 font-semibold text-neutral-900"
                    : "text-neutral-700 hover:bg-neutral-100"
                }`
              }>
              {({ isActive }) => (
                <>
                  <ItemIcon
                    aria-hidden="true"
                    size={20}
                    className={isActive ? "text-primary-600" : ""}
                  />
                  <span className="whitespace-nowrap">{t(labelKey)}</span>{" "}
                  {to === "/my-tasks" && openCount > 0 && (
                    <span className="ml-auto flex h-6 min-w-6 items-center justify-center rounded-full bg-danger-600 px-1.5 text-small font-semibold text-neutral-0">
                      <span aria-hidden="true">{openCount}</span>
                      <span className="sr-only">
                        {t("nav.openTasks", { count: openCount })}
                      </span>
                    </span>
                  )}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
