import { CheckCircleIcon, CircleIcon } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";
import { statusLabel } from "../../lib/userStatus";
import type { UserStatus } from "../../types/user";

const colors: Record<UserStatus, string> = {
  active: "bg-success-50 text-neutral-900",
  invited: "bg-neutral-100 text-neutral-900",
  offboarded: "bg-neutral-100 text-neutral-700",
};

export default function StatusBadge({ status }: { status: UserStatus }) {
  useTranslation();
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-body font-semibold ${colors[status]}`}>
      {status === "active" ? (
        <CheckCircleIcon
          aria-hidden="true"
          size={14}
          weight="fill"
          className="text-success-600"
        />
      ) : (
        <CircleIcon aria-hidden="true" size={14} className="text-neutral-500" />
      )}
      {statusLabel(status)}
    </span>
  );
}
