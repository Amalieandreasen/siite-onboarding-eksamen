import { Link, type LinkProps } from "react-router";

type Variant = "primary" | "secondary";
type Size = "default" | "small";

interface ButtonLinkProps extends LinkProps {
  variant?: Variant;
  size?: Size;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-primary-600 text-button-lg font-bold text-neutral-0 hover:bg-primary-700",
  secondary:
    "border border-neutral-300 bg-neutral-0 font-semibold text-neutral-900 hover:border-neutral-500 hover:bg-neutral-100",
};

const sizeClasses: Record<Size, string> = {
  default: "px-6 py-3",
  small: "px-4 py-2 text-body",
};

// et link, der ligner den primære knap. Bruges, når handlingen er navigation
export default function ButtonLink({
  variant = "primary",
  size = "default",
  className = "",
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={`inline-flex items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    />
  );
}
