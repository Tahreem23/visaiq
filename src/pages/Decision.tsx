import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  SectionCard,
  StatusBadge,
  type StatusBadgeStatus,
} from '../components/ui';
import {
  analyzeApplication,
  type AnalysisResult,
  type ApplicationDocument,
  type ApplicationInput,
} from '../lib/aiEngine';
import { cleanDemoApplication } from '../lib/demoMode';

type CaseStatus = 'auto-approved' | 'manual-review' | 'escalated';
type SelectedCaseStatus = CaseStatus | null;

type CaseOutcome = {
  applicantName: string;
  confidence: number;
  riskLevel: string;
  scenario: string;
  status: CaseStatus;
  statusLabel: string;
  decidedAt: string;
};

function getStoredApplication(): ApplicationInput {
  const storedApplication = sessionStorage.getItem('visaiq.application');

  if (!storedApplication) {
    return cleanDemoApplication;
  }

  try {
    return JSON.parse(storedApplication) as ApplicationInput;
  } catch {
    return cleanDemoApplication;
  }
}

function getStoredAnalysis(application: ApplicationInput): AnalysisResult {
  const storedAnalysis = sessionStorage.getItem('visaiq.analysis');

  if (!storedAnalysis) {
    return analyzeApplication(application);
  }

  try {
    return JSON.parse(storedAnalysis) as AnalysisResult;
  } catch {
    return analyzeApplication(application);
  }
}

function normalizeDocuments(
  documents: ApplicationInput['documents'],
): ApplicationDocument[] {
  return Array.isArray(documents) ? documents : Object.values(documents);
}

function formatCurrency(value: string | number) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return String(value);
  }

  return new Intl.NumberFormat('en-US', {
    currency: 'USD',
    maximumFractionDigits: 0,
    style: 'currency',
  }).format(numericValue);
}

function getRecommendedStatus(decision: AnalysisResult['decision']): CaseStatus {
  if (decision === 'auto') {
    return 'auto-approved';
  }

  if (decision === 'escalate') {
    return 'escalated';
  }

  return 'manual-review';
}

function getStatusLabel(status: CaseStatus) {
  if (status === 'auto-approved') {
    return 'Auto-Approved';
  }

  if (status === 'escalated') {
    return 'Escalated';
  }

  return 'Manual Review Required';
}

function getStatusBadge(status: CaseStatus): StatusBadgeStatus {
  if (status === 'auto-approved') {
    return 'approved';
  }

  if (status === 'escalated') {
    return 'escalated';
  }

  return 'review';
}

function getAiReviewLabel(decision: AnalysisResult['decision']) {
  if (decision === 'auto') {
    return 'Auto-Approval';
  }

  if (decision === 'escalate') {
    return 'Escalate';
  }

  return 'Manual Review';
}

function getAiReviewTone(decision: AnalysisResult['decision']) {
  if (decision === 'auto') {
    return 'border-emerald-200 bg-emerald-50 text-emerald-800';
  }

  if (decision === 'escalate') {
    return 'border-rose-200 bg-rose-50 text-rose-800';
  }

  return 'border-amber-200 bg-amber-50 text-amber-800';
}

function getRiskLevel(result: AnalysisResult) {
  if (result.decision === 'escalate' || result.anomalyScore < 45) {
    return 'High';
  }

  if (
    result.decision === 'review' ||
    result.consistencyScore < 75 ||
    result.dataQualityScore < 75
  ) {
    return 'Medium';
  }

  return 'Low';
}

function saveOutcome(outcome: CaseOutcome) {
  sessionStorage.setItem('visaiq.caseOutcome', JSON.stringify(outcome));
}

function getScoreToneClass(score: number) {
  if (score >= 80) {
    return 'border-emerald-200 bg-emerald-50 text-emerald-700';
  }

  if (score >= 50) {
    return 'border-amber-200 bg-amber-50 text-amber-700';
  }

  return 'border-rose-200 bg-rose-50 text-rose-700';
}

function DecisionActionButton({
  children,
  isActive,
  onClick,
}: {
  children: string;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      className={[
        'inline-flex min-h-10 items-center justify-center rounded-md px-4 py-2 text-sm font-semibold transition duration-200',
        isActive
          ? 'bg-brand-700 text-white shadow-sm shadow-blue-900/10'
          : 'border border-slate-300 bg-white text-slate-700 shadow-sm hover:border-slate-400 hover:bg-slate-50',
      ].join(' ')}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}

export default function Decision() {
  const navigate = useNavigate();
  const application = useMemo(getStoredApplication, []);
  const result = useMemo(() => getStoredAnalysis(application), [application]);
  const scenario = sessionStorage.getItem('visaiq.scenario') || 'Submitted case';
  const [status, setStatus] = useState<SelectedCaseStatus>(null);
  const [confirmation, setConfirmation] = useState('');
  const documents = normalizeDocuments(application.documents);
  const riskLevel = getRiskLevel(result);
  const statusLabel = status ? getStatusLabel(status) : 'Awaiting Decision';

  function handleDecisionAction(nextStatus: CaseStatus) {
    const nextStatusLabel = getStatusLabel(nextStatus);
    const outcome: CaseOutcome = {
      applicantName: application.name,
      confidence: result.finalConfidenceScore,
      riskLevel,
      scenario,
      status: nextStatus,
      statusLabel: nextStatusLabel,
      decidedAt: new Date().toISOString(),
    };

    setStatus(nextStatus);
    setConfirmation(`${nextStatusLabel} recorded for ${application.name}.`);
    saveOutcome(outcome);
  }

  const dataSummary = [
    ['Applicant', application.name],
    ['Case Type', application.visaType],
    ['Age', application.age],
    ['Nationality', application.nationality],
    ['Job', application.job],
    ['Salary', formatCurrency(application.salary)],
    ['Duration', application.duration],
  ];

  const validationSummary = [
    {
      label: 'Required fields',
      passed: result.dataQualityScore >= 60,
      detail: 'Core intake data is present for review.',
    },
    {
      label: 'Document authenticity',
      passed: result.documentAuthenticityScore >= 70,
      detail: result.scoreExplanations.documentAuthenticityScore,
    },
    {
      label: 'Cross validation',
      passed: result.consistencyScore >= 70,
      detail: result.scoreExplanations.consistencyScore,
    },
    {
      label: 'Anomaly screening',
      passed: result.anomalyScore >= 50,
      detail: result.scoreExplanations.anomalyScore,
    },
  ];

  return (
    <section className="mx-auto max-w-7xl space-y-6">
      <div className="enterprise-surface p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">
              Decision
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
              Case outcome for {application.name}
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
              {scenario} · {application.visaType}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              AI Review Result
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <p
                className={[
                  'inline-flex rounded-md border px-3 py-2 text-lg font-semibold',
                  getAiReviewTone(result.decision),
                ].join(' ')}
              >
                {getAiReviewLabel(result.decision)}
              </p>
            </div>
            <div className="mt-3 border-t border-slate-200 pt-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Final Status
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                {status ? (
                  <StatusBadge status={getStatusBadge(status)} />
                ) : (
                  <p className="text-sm font-semibold text-slate-700">
                    {statusLabel}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {confirmation ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-800">
          {confirmation} You can now view how this case affects the operational
          dashboard.
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        <div className="enterprise-surface p-5">
          <p className="text-sm font-semibold text-slate-500">
            Confidence Score
          </p>
          <p
            className={[
              'mt-3 inline-flex rounded-md border px-3 py-2 text-3xl font-semibold tracking-tight tabular-nums',
              getScoreToneClass(result.finalConfidenceScore),
            ].join(' ')}
          >
            {result.finalConfidenceScore}
          </p>
        </div>
        <div className="enterprise-surface p-5">
          <p className="text-sm font-semibold text-slate-500">Risk Level</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
            {riskLevel}
          </p>
        </div>
        <div className="enterprise-surface p-5">
          <p className="text-sm font-semibold text-slate-500">Case Type</p>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
            {application.visaType}
          </p>
        </div>
      </div>

      <SectionCard title="Decision actions">
        <div className="grid gap-3 md:grid-cols-5">
          <DecisionActionButton
            isActive={status === 'auto-approved'}
            onClick={() => handleDecisionAction('auto-approved')}
          >
            Approve
          </DecisionActionButton>
          <DecisionActionButton
            isActive={status === 'manual-review'}
            onClick={() => handleDecisionAction('manual-review')}
          >
            Send to Manual Review
          </DecisionActionButton>
          <DecisionActionButton
            isActive={status === 'escalated'}
            onClick={() => handleDecisionAction('escalated')}
          >
            Escalate
          </DecisionActionButton>
          <Button onClick={() => navigate('/intake')} variant="secondary">
            Back to Intake
          </Button>
          <Button
            disabled={!confirmation}
            onClick={() => navigate('/dashboard')}
            variant={confirmation ? 'primary' : 'secondary'}
          >
            View Dashboard Impact
          </Button>
        </div>
      </SectionCard>

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <SectionCard
          title="Extracted data summary"
          description="Data used by the AI and rules engines for this case."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {dataSummary.map(([label, value]) => (
              <div className="enterprise-muted-surface p-4" key={label}>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {label}
                </p>
                <p className="mt-2 text-sm font-medium text-slate-900">
                  {value}
                </p>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Validation summary"
          description="Pass/fail checks behind the routed outcome."
        >
          <div className="space-y-3">
            {validationSummary.map((item) => (
              <div className="flex gap-3" key={item.label}>
                <span
                  className={[
                    'mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                    item.passed
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-rose-100 text-rose-700',
                  ].join(' ')}
                >
                  {item.passed ? '\u2713' : '\u00d7'}
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {item.label}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <SectionCard
          compact
          showDivider={false}
          title="Top reasons for outcome"
        >
          <div className="space-y-2">
            {result.reasons.slice(0, 3).map((reason) => (
              <p className="text-sm leading-5 text-slate-700" key={reason}>
                {reason}
              </p>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          compact
          showDivider={false}
          title="Document evidence"
        >
          <div className="grid gap-2 md:grid-cols-3">
            {documents.map((document) => (
              <div
                className="rounded-md bg-slate-50/70 px-3 py-2"
                key={`${document.label}-${document.fileName}`}
              >
                <p className="text-sm font-semibold text-slate-900">
                  {document.label}
                </p>
                <p className="mt-1 break-words text-sm text-slate-700">
                  {document.fileName || 'No file provided'}
                </p>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </section>
  );
}
