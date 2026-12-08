interface ProgressBarProps {
  percent: number;
  label: string;
  showValue?: boolean;
}

export default function ProgressBar({
  percent,
  label,
  showValue = true,
}: ProgressBarProps) {
  const value = Math.min(100, Math.max(0, Math.round(percent)));
  return (
    <div className="flex items-center gap-4">
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2.5 flex-1 overflow-hidden rounded-full bg-neutral-200">
        <div
          className="h-full rounded-full bg-primary-600"
          style={{ width: `${value}%` }}
        />
      </div>
      {showValue && (
        <span
          aria-hidden="true"
          className="w-11 text-right text-body font-semibold tabular-nums text-neutral-900">
          {value}%
        </span>
      )}
    </div>
  );
}
