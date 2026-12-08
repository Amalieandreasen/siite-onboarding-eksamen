import { useId, type ComponentProps } from "react";

interface TextFieldProps extends ComponentProps<"input"> {
  label: string;
}

export default function TextField({
  label,
  id,
  className = "",
  ...props
}: TextFieldProps) {
  const generateId = useId();
  const inputId = id ?? generateId;

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label
        htmlFor={inputId}
        className="text-body font-semibold text-neutral-900">
        {label}
      </label>
      <input
        id={inputId}
        className="rounded-md border border-neutral-500 bg-neutral-0 px-4 py-3 text-body-lg text-neutral-900 placeholder:text-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 read-only:bg-neutral-100 read-only:text-neutral-700"
        {...props}
      />
    </div>
  );
}
