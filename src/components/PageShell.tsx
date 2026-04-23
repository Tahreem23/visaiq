type PageShellProps = {
  title: string;
  description: string;
};

export default function PageShell({ title, description }: PageShellProps) {
  return (
    <section className="mx-auto max-w-7xl">
      <div className="mb-6">
        <p className="text-sm font-medium text-brand-700">VisaIQ workspace</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
          {title}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          {description}
        </p>
      </div>

      <div className="rounded border border-dashed border-slate-300 bg-white p-8 shadow-soft">
        <div className="min-h-80 rounded border border-slate-200 bg-slate-50" />
      </div>
    </section>
  );
}
