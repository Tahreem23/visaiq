import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  ScoreCard,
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
import {
  cleanDemoApplication,
  clearDemoApplication,
  completeDemoMode,
  isDemoModeActive,
} from '../lib/demoMode';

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

function getRecommendationStatus(
  decision: AnalysisResult['decision'],
): StatusBadgeStatus {
  if (decision === 'auto') {
    return 'approved';
  }

  if (decision === 'escalate') {
    return 'escalated';
  }

  return 'review';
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
    maximumFractionDigits: 0,
    style: 'currency',
    currency: 'USD',
  }).format(numericValue);
}

function statusLabel(status: StatusBadgeStatus) {
  if (status === 'approved') {
    return 'Approved';
  }

  if (status === 'escalated') {
    return 'Escalated';
  }

  return 'Review';
}

export default function Decision() {
  const [resetKey, setResetKey] = useState(0);
  const application = useMemo(getStoredApplication, [resetKey]);
  const result = useMemo(() => analyzeApplication(application), [application]);
  const recommendation = getRecommendationStatus(result.decision);
  const [status, setStatus] = useState<StatusBadgeStatus>(recommendation);
  const documents = normalizeDocuments(application.documents);

  useEffect(() => {
    setStatus(recommendation);
  }, [recommendation]);

  useEffect(() => {
    if (!isDemoModeActive()) {
      return;
    }

    const timeout = window.setTimeout(() => {
      completeDemoMode();
    }, 12000);

    return () => window.clearTimeout(timeout);
  }, []);

  function resetDecision() {
    clearDemoApplication();
    setResetKey((currentKey) => currentKey + 1);
    setStatus(
      getRecommendationStatus(analyzeApplication(cleanDemoApplication).decision),
    );
  }

  const dataSummary = [
    ['Applicant', application.name],
    ['Age', application.age],
    ['Nationality', application.nationality],
    ['Job', application.job],
    ['Salary', formatCurrency(application.salary)],
    ['Visa Type', application.visaType],
    ['Duration', application.duration],
  ];

  return (
    <section className="mx-auto max-w-7xl space-y-6">
      <div className="rounded border border-slate-200 bg-white p-6 shadow-soft">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">
              Decision
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
              Final decision workspace
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
              Review the AI recommendation, confidence score, rationale, and
              extracted applicant data before confirming the case outcome.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={status} />
            <p className="text-sm font-semibold text-slate-700">
              {statusLabel(status)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <ScoreCard
          description={result.scoreExplanations.finalConfidenceScore}
          score={result.finalConfidenceScore}
          title="Confidence Score"
        />

        <SectionCard title="Decision actions">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Button onClick={() => setStatus('approved')}>Approve</Button>
            <Button onClick={() => setStatus('review')} variant="secondary">
              Send to Manual
            </Button>
            <Button onClick={() => setStatus('escalated')} variant="secondary">
              Escalate
            </Button>
            <Button onClick={resetDecision} variant="secondary">
              Reset
            </Button>
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <SectionCard
          title="Reasons"
          description="Generated rationale behind the current AI recommendation."
        >
          <div className="space-y-3">
            {result.reasons.map((reason) => (
              <div
                className="rounded border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-700"
                key={reason}
              >
                {reason}
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Extracted data summary"
          description="Applicant data captured during intake and used by the mock AI engine."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {dataSummary.map(([label, value]) => (
              <div
                className="rounded border border-slate-200 bg-slate-50 p-4"
                key={label}
              >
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
      </div>

      <SectionCard
        title="Document evidence"
        description="Uploaded or simulated documents used in the decision."
      >
        <div className="grid gap-3 md:grid-cols-3">
          {documents.map((document) => (
            <div
              className="rounded border border-slate-200 bg-slate-50 p-4"
              key={`${document.label}-${document.fileName}`}
            >
              <p className="text-sm font-semibold text-slate-900">
                {document.label}
              </p>
              <p className="mt-2 break-words text-sm text-slate-700">
                {document.fileName || 'No file provided'}
              </p>
              {document.note ? (
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  {document.note}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </SectionCard>
    </section>
  );
}
