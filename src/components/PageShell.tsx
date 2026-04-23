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

      <div className="enterprise-surface border-dashed p-8">
        <div className="enterprise-muted-surface min-h-80" />
      </div>
    </section>
  );
}
