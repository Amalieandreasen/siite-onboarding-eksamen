import { SignOutIcon } from "@phosphor-icons/react";
import { useLogoutMutation } from "../../api/mutations/auth/useLogoutMutation";
import logo from "../../assets/siite-logo.svg";
import type { User } from "../../types/auth";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "./LanguageSwitcher";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export default function Header({ user }: { user: User }) {
  const logoutMutation = useLogoutMutation();
  const { t } = useTranslation();

  return (
    <header className="flex h-20 items-center justify-between border-b border-neutral-300 bg-neutral-0 px-6">
      <img
        src={logo}
        alt="Siite"
        className="
        h-12.5 w-auto"
      />
      <div className="flex items-center gap-6">
        <LanguageSwitcher />
        <button
          type="button"
          aria-label={t("header.logout")}
          title={t("header.logout")}
          disabled={logoutMutation.isPending}
          onClick={() => logoutMutation.mutate()}
          className="cursor-pointer rounded-md p-1 text-neutral-900 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-neutral-900">
          <SignOutIcon aria-hidden="true" size={24} />
        </button>
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 items-center justify-center rounded-full bg-primary-100 text-body font-semibold text-neutral-900">
            {initials(user.name)}
          </span>
          <div className="leading-tight">
            <p className="text-body font-semibold text-neutral-900">
              {user.name}
            </p>
            <p className="text-small text-neutral-700">
              {user.role === "admin" ? t("header.admin") : t("header.employee")}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
