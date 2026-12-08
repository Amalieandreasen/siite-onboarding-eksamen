import { useId, type ComponentProps } from "react";
import { CaretDownIcon } from "@phosphor-icons/react";

interface SelectProps extends ComponentProps<"select"> {
  label: string;
}

export default function Select({
  label,
  id,
  className = "",
  children,
  ...props
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label
        htmlFor={selectId}
        className="text-body font-semibold text-neutral-900">
        {label}
      </label>
      <div className="relative">
        <select
          id={selectId}
          className="w-full appearance-none rounded-md border border-neutral-500 bg-neutral-0 py-3 pl-4 pr-10 text-body-lg text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 disabled:bg-neutral-100 disabled:text-neutral-700"
          {...props}>
          {children}
        </select>
        <CaretDownIcon
          aria-hidden="true"
          size={16}
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-neutral-900"
        />
      </div>
    </div>
  );
}
