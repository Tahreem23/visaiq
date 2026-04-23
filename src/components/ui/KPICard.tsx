export type KPICardProps = {
  title: string;
  value: string | number;
  description: string;
};

export default function KPICard({ title, value, description }: KPICardProps) {
  return (
    <article className="enterprise-surface min-h-40 p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-panel">
      <p className="text-sm font-semibold text-slate-500">{title}</p>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 tabular-nums">
        {value}
      </p>
      <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
    </article>
  );
}
