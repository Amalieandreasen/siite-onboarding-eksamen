import type { ComponentProps } from "react";

type Variant = "primary" | "secondary" | "danger";
type Size = "default" | "small";

interface ButtonProps extends ComponentProps<"button"> {
  variant?: Variant;
  size?: Size;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-primary-600 text-neutral-0 enabled:hover:bg-primary-700 disabled:bg-neutral-200 disabled:text-neutral-500",
  secondary:
    "border border-neutral-300 bg-neutral-0 text-neutral-900 enabled:hover:border-neutral-500 enabled:hover:bg-neutral-100 disabled:border-neutral-200 disabled:text-neutral-500",
  danger:
    "bg-danger-600 text-neutral-0 enabled:hover:brightness-90 disabled:bg-neutral-200 disabled:text-neutral-500",
};

const sizeClasses: Record<Size, string> = {
  default: "px-6 py-3",
  small: "px-4 py-2",
};

export default function Button({
  variant = "primary",
  size = "default",
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  const textClasses =
    variant === "primary"
      ? "text-button-lg font-bold"
      : size === "small"
        ? "text-body font-semibold"
        : "text-body-lg font-semibold";

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 disabled:cursor-not-allowed cursor-pointer ${variantClasses[variant]} ${sizeClasses[size]} ${textClasses} ${className}`}
      {...props}
    />
  );
}
