import type { ReactNode } from "react";
import {
  CheckCircleIcon,
  CircleIcon,
  CircleHalfIcon,
} from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";
import { progressStatusLabel } from "../../lib/progressStatus";
import type { ProgressStatus } from "../../types/plan";

const styles: Record<ProgressStatus, { badge: string; icon: ReactNode }> = {
  completed: {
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
  in_progress: {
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
  not_started: {
    badge: "bg-neutral-100",
    icon: (
      <CircleIcon aria-hidden="true" size={14} className="text-neutral-500" />
    ),
  },
};

export default function ProgressBadge({ status }: { status: ProgressStatus }) {
  useTranslation();
  const { badge, icon } = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-body font-semibold text-neutral-900 ${badge}`}>
      {icon}
      {progressStatusLabel(status)}
    </span>
  );
}
