import DemoModeButton from '../components/DemoModeButton';
import { KPICard, SectionCard } from '../components/ui';

const kpis = [
  {
    title: '% Auto Processed',
    value: '68%',
    description: 'Applications eligible for automated triage and decisioning.',
  },
  {
    title: 'Processing Time Reduction',
    value: '54%',
    description: 'Estimated reduction from intake to decision readiness.',
  },
  {
    title: 'Cost Savings Estimate',
    value: '$1.8M',
    description: 'Annualized operational savings across review workflows.',
  },
  {
    title: 'Workload Reduction',
    value: '42%',
    description: 'Manual review effort redirected to higher-risk exceptions.',
  },
];

const aiNeeds = [
  'Handles messy documents across formats, languages, and quality levels.',
  'Detects patterns beyond rigid business rules and static checklists.',
  'Enables exception-based processing so reviewers focus where judgment matters.',
];

const currentFlow = ['Application', 'Manual Review', 'Decision'];
const proposedFlow = ['Application', 'AI', 'Auto or Manual'];

function FlowRow({
  label,
  steps,
}: {
  label: string;
  steps: string[];
}) {
  return (
    <div className="rounded border border-slate-200 bg-slate-50 p-4">
      <p className="text-sm font-semibold text-slate-700">{label}</p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        {steps.map((step, index) => (
          <div key={step} className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="rounded border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-sm">
              {step}
            </div>
            {index < steps.length - 1 ? (
              <span className="hidden text-slate-400 sm:inline">{'->'}</span>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Overview() {
  return (
    <section className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-5 rounded border border-slate-200 bg-white p-6 shadow-soft lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">
            VisaIQ Overview
          </p>
          <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-slate-950">
            AI-Powered Visa Processing Engine
          </h2>
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
            A decision-support workspace for accelerating visa intake, review,
            and adjudication while preserving oversight for complex cases.
          </p>
        </div>
        <DemoModeButton floating={false} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <KPICard
            key={kpi.title}
            title={kpi.title}
            value={kpi.value}
            description={kpi.description}
          />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <SectionCard
          title="Why AI is needed"
          description="Visa operations require judgment at scale, especially when inputs are inconsistent."
        >
          <div className="space-y-4">
            {aiNeeds.map((item) => (
              <div key={item} className="flex gap-3">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-700" />
                <p className="text-sm leading-6 text-slate-700">{item}</p>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Before vs after flow"
          description="A simpler operating model that separates routine approvals from exceptions."
        >
          <div className="space-y-4">
            <FlowRow label="Current" steps={currentFlow} />
            <FlowRow label="Proposed" steps={proposedFlow} />
          </div>
        </SectionCard>
      </div>
    </section>
  );
}
