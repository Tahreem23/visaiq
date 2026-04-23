import { SectionCard } from '../components/ui';

type WorkflowStage = {
  title: string;
  description: string;
  accent: string;
  items: Array<{
    title: string;
    detail: string;
  }>;
};

const stages: WorkflowStage[] = [
  {
    title: 'Input',
    description: 'Application data enters the platform.',
    accent: 'bg-sky-600',
    items: [
      {
        title: 'Form',
        detail: 'Applicant identity, role, salary, visa type, and duration.',
      },
      {
        title: 'Documents',
        detail: 'Passport, bank statement, employment letter, and evidence files.',
      },
    ],
  },
  {
    title: 'Processing',
    description: 'Rules and AI convert evidence into decision signals.',
    accent: 'bg-brand-700',
    items: [
      {
        title: 'Document Ingestion',
        detail: 'Classifies uploads and prepares files for extraction.',
      },
      {
        title: 'AI Extraction',
        detail: 'Reads document content and pulls structured applicant facts.',
      },
      {
        title: 'Validation Engine',
        detail: 'Checks required fields, passport validity, and cross-document rules.',
      },
      {
        title: 'Scoring Engine',
        detail: 'Calculates authenticity, plausibility, anomaly, and quality scores.',
      },
    ],
  },
  {
    title: 'Decision',
    description: 'Scores are converted into operational routing.',
    accent: 'bg-indigo-700',
    items: [
      {
        title: 'Confidence Score',
        detail: 'Weighted final confidence summarizes system certainty.',
      },
      {
        title: 'Routing',
        detail: 'Routes cases to auto approval, manual review, or escalation.',
      },
    ],
  },
  {
    title: 'Output',
    description: 'The case moves to the right operational lane.',
    accent: 'bg-emerald-600',
    items: [
      {
        title: 'Auto Approval',
        detail: 'Low-risk, high-confidence cases proceed without manual handling.',
      },
      {
        title: 'Manual Queue',
        detail: 'Exceptions are sent to reviewers with reasons and extracted data.',
      },
    ],
  },
];

function Connector() {
  return (
    <div className="flex items-center justify-center lg:w-10">
      <div className="hidden h-px w-full bg-slate-300 lg:block" />
      <div className="h-8 w-px bg-slate-300 lg:hidden" />
    </div>
  );
}

function StageCard({ stage }: { stage: WorkflowStage }) {
  return (
    <article className="min-w-0 flex-1 rounded border border-slate-200 bg-white shadow-soft">
      <div className="border-b border-slate-200 p-5">
        <div className="flex items-center gap-3">
          <span className={['h-3 w-3 rounded-full', stage.accent].join(' ')} />
          <h3 className="text-base font-semibold text-slate-950">
            {stage.title}
          </h3>
        </div>
        <p className="mt-2 text-sm leading-5 text-slate-600">
          {stage.description}
        </p>
      </div>

      <div className="space-y-3 p-5">
        {stage.items.map((item) => (
          <div
            className="rounded border border-slate-200 bg-slate-50 p-4"
            key={item.title}
          >
            <p className="text-sm font-semibold text-slate-900">{item.title}</p>
            <p className="mt-2 text-sm leading-5 text-slate-600">
              {item.detail}
            </p>
          </div>
        ))}
      </div>
    </article>
  );
}

export default function TechnicalWorkflow() {
  return (
    <section className="mx-auto max-w-7xl space-y-6">
      <div className="rounded border border-slate-200 bg-white p-6 shadow-soft">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">
          Technical Workflow
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
          VisaIQ system architecture
        </h2>
        <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
          A clear operating model showing how form data and documents move
          through ingestion, AI extraction, validation, scoring, and routing.
        </p>
      </div>

      <SectionCard
        title="Architecture flow"
        description="Cards are grouped by responsibility and connected in the order data moves through the system."
      >
        <div className="flex flex-col lg:flex-row lg:items-stretch">
          {stages.map((stage, index) => (
            <div className="flex flex-col lg:flex-row lg:flex-1" key={stage.title}>
              <StageCard stage={stage} />
              {index < stages.length - 1 ? <Connector /> : null}
            </div>
          ))}
        </div>
      </SectionCard>

      <div className="grid gap-6 lg:grid-cols-3">
        <SectionCard
          title="Rules layer"
          description="Deterministic checks for completeness and policy requirements."
        >
          <div className="space-y-3 text-sm leading-6 text-slate-700">
            <p className="rounded border border-slate-200 bg-slate-50 p-3">
              Required fields must be present before downstream scoring.
            </p>
            <p className="rounded border border-slate-200 bg-slate-50 p-3">
              Passport validity and document presence are evaluated consistently.
            </p>
          </div>
        </SectionCard>

        <SectionCard
          title="AI layer"
          description="Probabilistic interpretation for messy evidence and edge cases."
        >
          <div className="space-y-3 text-sm leading-6 text-slate-700">
            <p className="rounded border border-slate-200 bg-slate-50 p-3">
              Extraction turns unstructured documents into structured facts.
            </p>
            <p className="rounded border border-slate-200 bg-slate-50 p-3">
              Plausibility, anomaly, authenticity, and quality scores guide routing.
            </p>
          </div>
        </SectionCard>

        <SectionCard
          title="Operations layer"
          description="Review teams receive the right case with the right context."
        >
          <div className="space-y-3 text-sm leading-6 text-slate-700">
            <p className="rounded border border-slate-200 bg-slate-50 p-3">
              High-confidence cases can proceed to auto approval.
            </p>
            <p className="rounded border border-slate-200 bg-slate-50 p-3">
              Exceptions move to manual queues with reasons and extracted data.
            </p>
          </div>
        </SectionCard>
      </div>
    </section>
  );
}
