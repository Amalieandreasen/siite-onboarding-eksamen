import type { ReactNode } from "react";
import {
  CheckCircleIcon,
  CircleHalfIcon,
  CircleIcon,
} from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";
import { getAccessStatus, type AccessStatus } from "../../lib/accessStatus";
import { formatDate } from "../../lib/format";
import type { AccessItem } from "../../types/access";

const styles: Record<AccessStatus, { badge: string; icon: ReactNode }> = {
  ready: {
    badge: "bg-success-50",
    icon: (
      <CheckCircleIcon
        aria-hidden="true"
        size={14}
        weight="fill"
        className="text-success-600"
      />
    ),
  },
  reported: {
    badge: "bg-warning-50",
    icon: (
      <CircleHalfIcon
        aria-hidden="true"
        size={14}
        weight="fill"
        className="text-warning-600"
      />
    ),
  },
  not_checked: {
    badge: "bg-neutral-100",
    icon: (
      <CircleIcon aria-hidden="true" size={14} className="text-neutral-500" />
    ),
  },
};

export default function AccessBadge({ item }: { item: AccessItem }) {
  const { t } = useTranslation();
  const status = getAccessStatus(item);
  const { badge, icon } = styles[status];

  const label =
    status === "ready"
      ? t("systemAccess.statusReady")
      : status === "reported" && item.reportedAt
        ? t("systemAccess.statusReported", {
            date: formatDate(item.reportedAt),
          })
        : t("systemAccess.statusNotChecked");

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-body font-semibold text-neutral-900 ${badge}`}>
      {icon}
      {label}
    </span>
  );
}
