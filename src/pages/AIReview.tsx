import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DemoModeButton from '../components/DemoModeButton';
import { Button, ScoreCard, SectionCard, StatusBadge } from '../components/ui';
import {
  analyzeApplication,
  type AnalysisResult,
  type ApplicationInput,
} from '../lib/aiEngine';
import {
  completeDemoMode,
  completeReviewRun,
  isReviewRunActive,
  startReviewRun,
} from '../lib/demoMode';

type PipelineStep = {
  id: number;
  title: string;
  engine: 'Rules Engine' | 'AI Engine';
  explanation: string;
  score?: number;
};

function getStoredApplication(): ApplicationInput | null {
  const storedApplication = sessionStorage.getItem('visaiq.application');

  if (!storedApplication) {
    return null;
  }

  try {
    return JSON.parse(storedApplication) as ApplicationInput;
  } catch {
    return null;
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

function getDecisionTone(decision: AnalysisResult['decision']) {
  if (decision === 'auto') {
    return 'border-emerald-200 bg-emerald-50 text-emerald-800';
  }

  if (decision === 'escalate') {
    return 'border-rose-200 bg-rose-50 text-rose-800';
  }

  return 'border-amber-200 bg-amber-50 text-amber-800';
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
        'rounded-lg border bg-white p-4 shadow-sm transition duration-300',
        isComplete
          ? 'border-brand-100 shadow-sm'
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
    <div className="enterprise-muted-surface p-3 transition duration-300">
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

function CheckItem({
  children,
  passed = true,
}: {
  children: string;
  passed?: boolean;
}) {
  return (
    <div className="flex items-start gap-2.5 text-sm leading-6 text-slate-700">
      <span
        className={[
          'mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold',
          passed ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700',
        ].join(' ')}
      >
        {passed ? '✓' : '×'}
      </span>
      <span>{children}</span>
    </div>
  );
}

export default function AIReview() {
  const navigate = useNavigate();
  const [runKey, setRunKey] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const application = useMemo(getStoredApplication, [runKey]);
  const result = useMemo(
    () => (application ? analyzeApplication(application) : null),
    [application],
  );
  const pipelineSteps = useMemo(
    () => (result ? getPipelineSteps(result) : []),
    [result],
  );
  const scenario = sessionStorage.getItem('visaiq.scenario') || 'Demo case';
  const isPipelineComplete = activeStep >= pipelineSteps.length;

  useEffect(() => {
    if (!application || !isReviewRunActive()) {
      setActiveStep(pipelineSteps.length);
      return;
    }

    setActiveStep(0);
    const interval = window.setInterval(() => {
      setActiveStep((currentStep) => {
        if (currentStep >= pipelineSteps.length) {
          window.clearInterval(interval);
          return currentStep;
        }

        return currentStep + 1;
      });
    }, 4200);

    return () => window.clearInterval(interval);
  }, [application, pipelineSteps.length, runKey]);

  useEffect(() => {
    if (!isReviewRunActive() || activeStep < pipelineSteps.length) {
      return;
    }

    completeReviewRun();
    completeDemoMode();
    sessionStorage.setItem('visaiq.analysis', JSON.stringify(result));
  }, [activeStep, pipelineSteps.length, result]);

  function handleRunAgain() {
    startReviewRun();
    setRunKey((currentKey) => currentKey + 1);
  }

  if (!application || !result) {
    return (
      <section className="mx-auto max-w-7xl space-y-6">
        <div className="enterprise-surface p-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">
            AI Review
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
            No application selected
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Select a demo case or submit an application from Intake to start an
            AI review.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <DemoModeButton floating={false} />
            <Button onClick={() => navigate('/intake')} variant="secondary">
              Go to Intake
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl space-y-6">
      <div className="enterprise-surface p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">
              AI Review
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
              Application analysis
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
              Review engine output and move the case to decision when ready.
            </p>
          </div>

          <div className="w-full rounded-lg border border-slate-200 bg-slate-50/80 p-4 lg:w-[25rem]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  AI Result
                </p>
                {isPipelineComplete ? (
                  <div
                    className={[
                      'mt-2 inline-flex rounded-md border px-3 py-2 text-lg font-semibold',
                      getDecisionTone(result.decision),
                    ].join(' ')}
                  >
                    {formatDecision(result.decision)}
                  </div>
                ) : (
                  <div className="mt-2 inline-flex items-center gap-2 rounded-md border border-brand-100 bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-800">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-brand-700" />
                    Analysis running
                  </div>
                )}
              </div>
              {isPipelineComplete ? (
                <StatusBadge status={getDecisionStatus(result.decision)} />
              ) : null}
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <Button
                className="w-full"
                disabled={!isPipelineComplete}
                onClick={() => navigate('/decision')}
              >
                Make Decision
              </Button>
              <Button
                className="w-full"
                onClick={handleRunAgain}
                variant="secondary"
              >
                Run Again
              </Button>
            </div>
          </div>
        </div>
      </div>

      {isPipelineComplete ? (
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
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {['Authenticity', 'Plausibility', 'Final Confidence'].map((title) => (
            <div className="enterprise-surface min-h-40 p-5" key={title}>
              <p className="text-sm font-semibold text-slate-500">{title}</p>
              <div className="mt-4 h-8 w-24 animate-pulse rounded bg-slate-100" />
              <div className="mt-4 h-2 animate-pulse rounded-full bg-slate-100" />
              <p className="mt-3 text-sm leading-6 text-slate-500">
                Score will appear after review completes.
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-6">
          <SectionCard
            compact
            showDivider={false}
            title="Rules Engine"
            description="Deterministic policy and completeness checks."
          >
            <div className="space-y-2">
              {[
                'Passport validity confirmed against uploaded passport file.',
                'Required fields checked: name, age, nationality, job, salary, visa type, and duration.',
              ].map((item) => (
                <CheckItem key={item}>
                  {item}
                </CheckItem>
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
                {isPipelineComplete ? formatDecision(result.decision) : 'Pending'}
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
        compact
        showDivider={false}
        title="Review rationale"
        description="Clear reasons generated by the mock AI engine."
      >
        <div className="space-y-2">
          {result.reasons.map((reason) => (
            <CheckItem
              key={reason}
              passed={result.decision === 'auto'}
            >
              {reason}
            </CheckItem>
          ))}
        </div>
      </SectionCard>
    </section>
  );
}
