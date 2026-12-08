import type { ReactNode } from "react";
import { WarningCircleIcon } from "@phosphor-icons/react";

interface AlertProps {
  children: ReactNode;
}

export default function Alert({ children }: AlertProps) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-md border border-danger-600 bg-danger-50 px-4 py-3 text-body text-neutral-900">
      <WarningCircleIcon
        aria-hidden="true"
        size={16}
        className="mt-0.5 shrink-0 text-danger-600"
      />
      <p>{children}</p>
    </div>
  );
}
