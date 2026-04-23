import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, ScoreCard, SectionCard, StatusBadge } from '../components/ui';
import {
  analyzeApplication,
  type AnalysisResult,
  type ApplicationInput,
} from '../lib/aiEngine';
import {
  cleanDemoApplication,
  completeDemoMode,
  isDemoModeActive,
} from '../lib/demoMode';

type PipelineStep = {
  id: number;
  title: string;
  engine: 'Rules Engine' | 'AI Engine';
  explanation: string;
  score?: number;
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

function getDecisionStatus(decision: AnalysisResult['decision']) {
  if (decision === 'auto') {
    return 'approved';
  }

  if (decision === 'escalate') {
    return 'escalated';
  }

  return 'review';
}

function formatDecision(decision: AnalysisResult['decision']) {
  if (decision === 'auto') {
    return 'Auto approve';
  }

  if (decision === 'escalate') {
    return 'Escalate';
  }

  return 'Manual review';
}

function getPipelineSteps(result: AnalysisResult): PipelineStep[] {
  return [
    {
      id: 1,
      title: 'Document Understanding',
      engine: 'Rules Engine',
      explanation:
        'Classifies uploaded files into passport, bank statement, and employment evidence.',
      score: result.dataQualityScore,
    },
    {
      id: 2,
      title: 'Data Extraction',
      engine: 'Rules Engine',
      explanation:
        'Extracts applicant identity, role, salary, visa type, and requested duration from structured fields and documents.',
      score: result.dataQualityScore,
    },
    {
      id: 3,
      title: 'Authenticity Checks',
      engine: 'AI Engine',
      explanation: result.scoreExplanations.documentAuthenticityScore,
      score: result.documentAuthenticityScore,
    },
    {
      id: 4,
      title: 'Cross Validation',
      engine: 'Rules Engine',
      explanation: result.scoreExplanations.consistencyScore,
      score: result.consistencyScore,
    },
    {
      id: 5,
      title: 'Plausibility Scoring',
      engine: 'AI Engine',
      explanation: result.scoreExplanations.plausibilityScore,
      score: result.plausibilityScore,
    },
    {
      id: 6,
      title: 'Anomaly Detection',
      engine: 'AI Engine',
      explanation: result.scoreExplanations.anomalyScore,
      score: result.anomalyScore,
    },
    {
      id: 7,
      title: 'Final Score',
      engine: 'AI Engine',
      explanation: result.scoreExplanations.finalConfidenceScore,
      score: result.finalConfidenceScore,
    },
    {
      id: 8,
      title: 'Decision',
      engine: 'Rules Engine',
      explanation: `Decision outcome: ${formatDecision(result.decision)}.`,
      score: result.finalConfidenceScore,
    },
  ];
}

function ScoreBar({ score }: { score: number }) {
  const tone =
    score >= 80
      ? 'bg-emerald-500'
      : score >= 50
        ? 'bg-amber-500'
        : 'bg-rose-500';

  return (
    <div className="mt-3">
      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className={['h-full rounded-full transition-all duration-500', tone].join(
            ' ',
          )}
          style={{ width: `${score}%` }}
        />
      </div>
      <p className="mt-1 text-xs font-medium tabular-nums text-slate-500">
        {score}/100
      </p>
    </div>
  );
}

function PipelineCard({
  step,
  status,
}: {
  step: PipelineStep;
  status: 'pending' | 'loading' | 'complete';
}) {
  const isComplete = status === 'complete';
  const isLoading = status === 'loading';

  return (
    <article
      className={[
        'rounded border bg-white p-4 shadow-sm transition',
        isComplete
          ? 'border-brand-100'
          : isLoading
            ? 'border-brand-300 ring-2 ring-brand-100'
            : 'border-slate-200 opacity-70',
      ].join(' ')}
    >
      <div className="flex items-start gap-4">
        <div
          className={[
            'flex h-9 w-9 shrink-0 items-center justify-center rounded text-sm font-semibold',
            isComplete
              ? 'bg-brand-700 text-white'
              : isLoading
                ? 'bg-brand-50 text-brand-800 ring-1 ring-inset ring-brand-100'
                : 'bg-slate-100 text-slate-500',
          ].join(' ')}
        >
          {isLoading ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand-200 border-t-brand-700" />
          ) : (
            step.id
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-950">
                {step.title}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-500">
                {step.engine}
              </p>
            </div>
            <span
              className={[
                'inline-flex w-fit items-center rounded-full border px-2.5 py-1 text-xs font-semibold',
                isComplete
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : isLoading
                    ? 'border-brand-100 bg-brand-50 text-brand-800'
                    : 'border-slate-200 bg-slate-50 text-slate-500',
              ].join(' ')}
            >
              {isComplete ? 'Result' : isLoading ? 'Loading' : 'Pending'}
            </span>
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            {isComplete
              ? step.explanation
              : isLoading
                ? 'Running checks and preparing result...'
                : 'Waiting for previous step.'}
          </p>
          {isComplete && typeof step.score === 'number' ? (
            <ScoreBar score={step.score} />
          ) : null}
        </div>
      </div>
    </article>
  );
}

function EngineMetric({
  label,
  score,
  isReady,
}: {
  label: string;
  score: number;
  isReady: boolean;
}) {
  return (
    <div className="rounded border border-slate-200 bg-slate-50 p-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-800">{label}</p>
        <p className="text-sm font-semibold tabular-nums text-slate-700">
          {isReady ? `${score}/100` : 'Pending'}
        </p>
      </div>
      {isReady ? (
        <ScoreBar score={score} />
      ) : (
        <div className="mt-3">
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full w-0 rounded-full bg-slate-300" />
          </div>
          <p className="mt-1 text-xs font-medium text-slate-500">
            Waiting for AI pipeline completion
          </p>
        </div>
      )}
    </div>
  );
}

export default function AIReview() {
  const navigate = useNavigate();
  const [runKey, setRunKey] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const application = useMemo(getStoredApplication, [runKey]);
  const result = useMemo(() => analyzeApplication(application), [application]);
  const pipelineSteps = useMemo(() => getPipelineSteps(result), [result]);
  const scenario = sessionStorage.getItem('visaiq.scenario') || 'Demo case';
  const isPipelineComplete = activeStep >= pipelineSteps.length;

  useEffect(() => {
    setActiveStep(0);
    const stepDuration = isDemoModeActive() ? 4200 : 700;

    const interval = window.setInterval(() => {
      setActiveStep((currentStep) => {
        if (currentStep >= pipelineSteps.length) {
          window.clearInterval(interval);
          return currentStep;
        }

        return currentStep + 1;
      });
    }, stepDuration);

    return () => window.clearInterval(interval);
  }, [pipelineSteps.length, runKey]);

  useEffect(() => {
    if (!isDemoModeActive() || activeStep < pipelineSteps.length) {
      return;
    }

    completeDemoMode();
  }, [activeStep, pipelineSteps.length]);

  return (
    <section className="mx-auto max-w-7xl space-y-6">
      <div className="rounded border border-slate-200 bg-white p-6 shadow-soft">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">
              AI Review
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
              Step-by-step application analysis
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
              VisaIQ separates deterministic rules from AI scoring so reviewers
              can see exactly how an application moves from intake to decision.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <StatusBadge status={getDecisionStatus(result.decision)} />
            {isPipelineComplete ? (
              <Button onClick={() => navigate('/decision')}>Make Decision</Button>
            ) : null}
            <Button
              onClick={() => setRunKey((currentKey) => currentKey + 1)}
              variant="secondary"
            >
              Run Review Again
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <ScoreCard
          description={result.scoreExplanations.documentAuthenticityScore}
          score={result.documentAuthenticityScore}
          title="Authenticity"
        />
        <ScoreCard
          description={result.scoreExplanations.plausibilityScore}
          score={result.plausibilityScore}
          title="Plausibility"
        />
        <ScoreCard
          description={result.scoreExplanations.finalConfidenceScore}
          score={result.finalConfidenceScore}
          title="Final Confidence"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-6">
          <SectionCard
            title="Rules Engine"
            description="Deterministic policy and completeness checks."
          >
            <div className="space-y-3">
              {[
                'Passport validity confirmed against uploaded passport file.',
                'Required fields checked: name, age, nationality, job, salary, visa type, and duration.',
              ].map((item) => (
                <div
                  className="rounded border border-slate-200 bg-slate-50 p-3 text-sm leading-6 text-slate-700"
                  key={item}
                >
                  {item}
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard
            title="AI Engine"
            description="Probabilistic scoring for judgment-heavy signals."
          >
            <div className="space-y-3">
              {[
                {
                  label: 'Plausibility',
                  score: result.plausibilityScore,
                },
                {
                  label: 'Anomaly',
                  score: result.anomalyScore,
                },
                {
                  label: 'Authenticity',
                  score: result.documentAuthenticityScore,
                },
              ].map((item) => (
                <EngineMetric
                  isReady={isPipelineComplete}
                  key={item.label}
                  label={item.label}
                  score={item.score}
                />
              ))}
            </div>
          </SectionCard>
        </div>

        <SectionCard
          title="Pipeline execution"
          description={`${scenario}: ${application.name}`}
          action={
            <div className="text-right">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Decision
              </p>
              <p className="text-sm font-semibold text-slate-950">
                {formatDecision(result.decision)}
              </p>
            </div>
          }
        >
          <div className="space-y-4">
            {pipelineSteps.map((step, index) => (
              <PipelineCard
                key={step.id}
                status={
                  index < activeStep
                    ? 'complete'
                    : index === activeStep
                      ? 'loading'
                      : 'pending'
                }
                step={step}
              />
            ))}
          </div>
        </SectionCard>
      </div>

      <SectionCard
        title="Review rationale"
        description="Clear reasons generated by the mock AI engine."
      >
        <div className="grid gap-3 md:grid-cols-2">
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
    </section>
  );
}
