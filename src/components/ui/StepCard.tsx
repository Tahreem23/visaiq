import StatusBadge, { type StatusBadgeStatus } from './StatusBadge';

export type StepCardProps = {
  step: number;
  title: string;
  description: string;
  status?: StatusBadgeStatus;
};

export default function StepCard({
  step,
  title,
  description,
  status,
}: StepCardProps) {
  return (
    <article className="enterprise-surface p-5 transition duration-200 hover:shadow-panel">
      <div className="flex items-start gap-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-brand-50 text-sm font-semibold text-brand-800 ring-1 ring-inset ring-brand-100">
          {step}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-base font-semibold text-slate-950">{title}</h3>
            {status ? <StatusBadge status={status} /> : null}
          </div>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {description}
          </p>
        </div>
      </div>
    </article>
  );
}
