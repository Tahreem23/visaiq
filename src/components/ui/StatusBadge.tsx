export type StatusBadgeStatus = 'approved' | 'review' | 'escalated';

export type StatusBadgeProps = {
  status: StatusBadgeStatus;
};

const statusConfig: Record<
  StatusBadgeStatus,
  {
    label: string;
    className: string;
  }
> = {
  approved: {
    label: 'Approved',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  review: {
    label: 'Review',
    className: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  escalated: {
    label: 'Escalated',
    className: 'border-rose-200 bg-rose-50 text-rose-700',
  },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={[
        'inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold',
        config.className,
      ].join(' ')}
    >
      {config.label}
    </span>
  );
}
