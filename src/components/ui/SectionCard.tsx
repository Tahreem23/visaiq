import type { ReactNode } from 'react';

export type SectionCardProps = {
  title: string;
  description?: string;
  children: ReactNode;
  action?: ReactNode;
  showDivider?: boolean;
  compact?: boolean;
};

export default function SectionCard({
  title,
  description,
  children,
  action,
  showDivider = true,
  compact = false,
}: SectionCardProps) {
  return (
    <section className="enterprise-surface overflow-hidden transition duration-200">
      <div
        className={[
          'flex flex-col gap-3 bg-white px-5 py-4 sm:flex-row sm:items-start sm:justify-between',
          showDivider ? 'border-b border-slate-200/80' : '',
          compact ? 'px-4 py-3' : '',
        ].join(' ')}
      >
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-slate-950">{title}</h3>
          {description ? (
            <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">
              {description}
            </p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className={compact ? 'px-4 pb-4 pt-1' : 'p-5'}>{children}</div>
    </section>
  );
}
