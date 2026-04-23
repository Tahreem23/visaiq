export type KPICardProps = {
  title: string;
  value: string | number;
  description: string;
};

export default function KPICard({ title, value, description }: KPICardProps) {
  return (
    <article className="rounded border border-slate-200 bg-white p-5 shadow-soft">
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
        {value}
      </p>
      <p className="mt-2 text-sm leading-5 text-slate-600">{description}</p>
    </article>
  );
}
