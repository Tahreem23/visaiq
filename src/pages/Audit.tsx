import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, SectionCard, StatusBadge } from '../components/ui';
import {
  analyzeApplication,
  type AnalysisResult,
  type ApplicationDocument,
  type ApplicationInput,
} from '../lib/aiEngine';
import { cleanDemoApplication } from '../lib/demoMode';

type AuditFilter = 'all' | 'rules' | 'ai' | 'warnings' | 'failures';
type CheckStatus = 'passed' | 'warning' | 'failed';
type CheckType = 'Rule' | 'AI';
type Severity = 'low' | 'medium' | 'high';

type AuditCheck = {
  id: string;
  name: string;
  type: CheckType;
  status: CheckStatus;
  score?: number;
  explanation: string;
  detail: string;
};

type EvidenceItem = {
  item: string;
  source: string;
  value: string;
  confidence: string;
};

type ReasonItem = {
  reason: string;
  severity: Severity;
  source: 'rule' | 'ai';
  impact: string;
};

type TimelineItem = {
  time: string;
  title: string;
  description: string;
  status: CheckStatus;
};

type CaseOutcome = {
  applicantName: string;
  confidence: number;
  riskLevel: string;
  scenario: string;
  status: 'auto-approved' | 'manual-review' | 'escalated';
  statusLabel: string;
  decidedAt: string;
};

const thresholds = {
  autoApproval: '85+',
  manualReview: '50-84',
  escalation: 'Below 50 or high anomaly',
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

function getStoredOutcome(result: AnalysisResult, application: ApplicationInput) {
  const storedOutcome = sessionStorage.getItem('visaiq.caseOutcome');

  if (storedOutcome) {
    try {
      return JSON.parse(storedOutcome) as CaseOutcome;
    } catch {
      // Fall through to recommendation fallback.
    }
  }

  const status =
    result.decision === 'auto'
      ? 'auto-approved'
      : result.decision === 'escalate'
        ? 'escalated'
        : 'manual-review';

  return {
    applicantName: application.name,
    confidence: result.finalConfidenceScore,
    riskLevel: getRiskLevel(result),
    scenario: sessionStorage.getItem('visaiq.scenario') || 'Current case',
    status,
    statusLabel: getStatusLabel(status),
    decidedAt: new Date().toISOString(),
  } satisfies CaseOutcome;
}

function normalizeDocuments(
  documents: ApplicationInput['documents'],
): ApplicationDocument[] {
  return Array.isArray(documents) ? documents : Object.values(documents);
}

function getStatusLabel(status: CaseOutcome['status']) {
  if (status === 'auto-approved') {
    return 'Auto-Approved';
  }

  if (status === 'escalated') {
    return 'Escalated';
  }

  return 'Manual Review Required';
}

function getStatusBadge(status: CaseOutcome['status']) {
  if (status === 'auto-approved') {
    return 'approved';
  }

  if (status === 'escalated') {
    return 'escalated';
  }

  return 'review';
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

function getCheckStatus(score: number): CheckStatus {
  if (score >= 80) {
    return 'passed';
  }

  if (score >= 50) {
    return 'warning';
  }

  return 'failed';
}

function getScoreTone(score: number) {
  if (score >= 80) {
    return 'bg-emerald-500';
  }

  if (score >= 50) {
    return 'bg-amber-500';
  }

  return 'bg-rose-500';
}

function getStatusClass(status: CheckStatus) {
  if (status === 'passed') {
    return 'border-emerald-200 bg-emerald-50 text-emerald-700';
  }

  if (status === 'warning') {
    return 'border-amber-200 bg-amber-50 text-amber-700';
  }

  return 'border-rose-200 bg-rose-50 text-rose-700';
}

function formatTimestamp(offsetSeconds: number) {
  const baseTime = new Date();
  baseTime.setSeconds(baseTime.getSeconds() - 62 + offsetSeconds);
  return baseTime.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function getDecisionBanner(result: AnalysisResult, application: ApplicationInput) {
  if (result.decision === 'auto') {
    return `This case was auto-approved because all mandatory rules passed, ${application.visaType.toLowerCase()} evidence was consistent, documents were authentic, profile plausibility was high, and no anomaly signals were detected.`;
  }

  if (result.decision === 'escalate') {
    return 'This case was escalated due to duplicate document reuse and strong anomaly indicators that require high-priority exception handling.';
  }

  if (result.consistencyScore < 70) {
    return 'This case was routed to manual review due to salary inconsistency and moderate profile plausibility risk.';
  }

  return 'This case was routed to manual review because AI-derived confidence signals require reviewer verification before final routing.';
}

function buildChecks(result: AnalysisResult): AuditCheck[] {
  return [
    {
      id: 'passport-validity',
      name: 'Passport Validity',
      type: 'Rule',
      status: result.dataQualityScore >= 50 ? 'passed' : 'warning',
      explanation: 'Passport file is present and available for validation.',
      detail: 'Passport expiry and identity fields were extracted from the uploaded passport.',
    },
    {
      id: 'mandatory-documents',
      name: 'Mandatory Documents Present',
      type: 'Rule',
      status: result.dataQualityScore >= 60 ? 'passed' : 'warning',
      explanation: 'Required passport, bank statement, and employment evidence were checked.',
      detail: 'The rules engine verified required document slots before AI scoring.',
    },
    {
      id: 'visa-duration',
      name: 'Visa Duration Allowed',
      type: 'Rule',
      status: 'passed',
      explanation: 'Requested duration falls within configured policy limits.',
      detail: 'Duration was checked against the visa type configuration.',
    },
    {
      id: 'required-fields',
      name: 'Required Fields Completed',
      type: 'Rule',
      status: result.dataQualityScore >= 60 ? 'passed' : 'warning',
      explanation: 'Name, age, nationality, job, salary, visa type, and duration were evaluated.',
      detail: 'Missing or low-quality fields lower data quality and can block auto-approval.',
    },
    {
      id: 'document-authenticity',
      name: 'Document Authenticity',
      type: 'AI',
      status: getCheckStatus(result.documentAuthenticityScore),
      score: result.documentAuthenticityScore,
      explanation: result.scoreExplanations.documentAuthenticityScore,
      detail: 'AI contributes explainable confidence signals for tampering, reuse, and authenticity indicators.',
    },
    {
      id: 'cross-document-consistency',
      name: 'Cross-Document Consistency',
      type: 'AI',
      status: getCheckStatus(result.consistencyScore),
      score: result.consistencyScore,
      explanation: result.scoreExplanations.consistencyScore,
      detail: 'Applicant data was compared against extracted salary, employer, and bank evidence.',
    },
    {
      id: 'profile-plausibility',
      name: 'Profile Plausibility',
      type: 'AI',
      status: getCheckStatus(result.plausibilityScore),
      score: result.plausibilityScore,
      explanation: result.scoreExplanations.plausibilityScore,
      detail: 'Profile coherence was evaluated against expected job, salary, visa, and duration patterns.',
    },
    {
      id: 'anomaly-detection',
      name: 'Behavioral Anomaly Detection',
      type: 'AI',
      status: getCheckStatus(result.anomalyScore),
      score: result.anomalyScore,
      explanation: result.scoreExplanations.anomalyScore,
      detail: 'Document fingerprinting and anomaly checks were used to detect unusual submission patterns.',
    },
    {
      id: 'data-quality',
      name: 'Data Quality Assessment',
      type: 'AI',
      status: getCheckStatus(result.dataQualityScore),
      score: result.dataQualityScore,
      explanation: result.scoreExplanations.dataQualityScore,
      detail: 'OCR confidence, image quality, and completeness signals were included in final routing.',
    },
  ];
}

function buildReasons(result: AnalysisResult): ReasonItem[] {
  if (result.reasons.length === 1 && result.decision === 'auto') {
    return [
      {
        reason: result.reasons[0],
        severity: 'low',
        source: 'ai',
        impact: 'Supported auto-approval by keeping all risk indicators below exception thresholds.',
      },
    ];
  }

  return result.reasons.map((reason) => {
    const severity: Severity =
      reason.toLowerCase().includes('duplicate') || result.decision === 'escalate'
        ? 'high'
        : result.finalConfidenceScore < 70
          ? 'medium'
          : 'low';
    const source = reason.toLowerCase().includes('required') ? 'rule' : 'ai';

    return {
      reason,
      severity,
      source,
      impact:
        severity === 'high'
          ? 'Strongly influenced escalation routing and reduced final confidence.'
          : severity === 'medium'
            ? 'Contributed to manual review routing and lowered confidence.'
            : 'No material exception impact detected.',
    };
  });
}

function buildEvidence(
  application: ApplicationInput,
  documents: ApplicationDocument[],
  result: AnalysisResult,
): EvidenceItem[] {
  const evidence: EvidenceItem[] = [
    {
      item: 'Applicant identity',
      source: 'Intake form',
      value: application.name,
      confidence: 'Verified from submitted case data',
    },
    {
      item: 'Declared salary',
      source: 'Intake form / employment evidence',
      value: String(application.salary),
      confidence:
        result.consistencyScore >= 80
          ? 'Aligned with supporting evidence'
          : 'Requires reviewer validation',
    },
    {
      item: 'Visa type and duration',
      source: 'Intake form',
      value: `${application.visaType}, ${application.duration}`,
      confidence: 'Policy-compatible request captured',
    },
  ];

  documents.forEach((document) => {
    evidence.push({
      item: document.label,
      source: document.fileName || 'Missing upload',
      value: document.note || 'Document received',
      confidence:
        result.dataQualityScore >= 80
          ? 'High extraction confidence'
          : 'Extraction confidence requires review',
    });
  });

  return evidence;
}

function buildTimeline(result: AnalysisResult, documents: ApplicationDocument[]) {
  return [
    {
      time: formatTimestamp(0),
      title: 'Application Submitted',
      description: 'Applicant form and supporting document package received.',
      status: 'passed',
    },
    {
      time: formatTimestamp(4),
      title: 'Documents Ingested',
      description: `${documents.map((document) => document.label).join(', ')} received.`,
      status: result.dataQualityScore >= 50 ? 'passed' : 'warning',
    },
    {
      time: formatTimestamp(8),
      title: 'Rules Checks Completed',
      description: 'Mandatory fields, document presence, duration, and passport checks completed.',
      status: 'passed',
    },
    {
      time: formatTimestamp(13),
      title: 'AI Extraction Completed',
      description: 'Structured facts extracted from the submitted evidence package.',
      status: result.dataQualityScore >= 70 ? 'passed' : 'warning',
    },
    {
      time: formatTimestamp(18),
      title: 'Authenticity Analysis Completed',
      description: result.scoreExplanations.documentAuthenticityScore,
      status: getCheckStatus(result.documentAuthenticityScore),
    },
    {
      time: formatTimestamp(24),
      title: 'Plausibility Scoring Completed',
      description: result.scoreExplanations.plausibilityScore,
      status: getCheckStatus(result.plausibilityScore),
    },
    {
      time: formatTimestamp(31),
      title: 'Final Confidence Score Calculated',
      description: `Final confidence score calculated at ${result.finalConfidenceScore}.`,
      status: getCheckStatus(result.finalConfidenceScore),
    },
    {
      time: formatTimestamp(37),
      title: 'Routing Decision Generated',
      description: 'Final routing combines deterministic rules with AI-derived risk indicators.',
      status: getCheckStatus(result.finalConfidenceScore),
    },
  ] satisfies TimelineItem[];
}

function ScoreMeter({
  label,
  score,
  explanation,
}: {
  label: string;
  score: number;
  explanation: string;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4" title={explanation}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-950">{label}</p>
          <p className="mt-1 text-sm leading-5 text-slate-600">{explanation}</p>
        </div>
        <p className="text-lg font-semibold tabular-nums text-slate-950">
          {score}
        </p>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className={['h-full rounded-full', getScoreTone(score)].join(' ')}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: CheckStatus }) {
  return (
    <span
      className={[
        'inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold capitalize',
        getStatusClass(status),
      ].join(' ')}
    >
      {status}
    </span>
  );
}

export default function Audit() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<AuditFilter>('all');
  const [expandedCheckId, setExpandedCheckId] = useState<string | null>(null);
  const [selectedReason, setSelectedReason] = useState<ReasonItem | null>(null);
  const [exported, setExported] = useState(false);
  const application = useMemo(getStoredApplication, []);
  const analysis = useMemo(() => getStoredAnalysis(application), [application]);
  const documents = useMemo(
    () => normalizeDocuments(application.documents),
    [application.documents],
  );
  const outcome = useMemo(
    () => getStoredOutcome(analysis, application),
    [analysis, application],
  );
  const checks = useMemo(() => buildChecks(analysis), [analysis]);
  const reasons = useMemo(() => buildReasons(analysis), [analysis]);
  const evidence = useMemo(
    () => buildEvidence(application, documents, analysis),
    [application, documents, analysis],
  );
  const timeline = useMemo(() => buildTimeline(analysis, documents), [analysis, documents]);
  const riskLevel = getRiskLevel(analysis);
  const caseId = `VIQ-${application.name.replace(/\s+/g, '').slice(0, 3).toUpperCase()}-${String(
    Math.abs(application.name.length * 137 + Number(application.age || 0)),
  ).padStart(5, '0')}`;
  const filteredChecks = checks.filter((check) => {
    if (filter === 'rules') {
      return check.type === 'Rule';
    }

    if (filter === 'ai') {
      return check.type === 'AI';
    }

    if (filter === 'warnings') {
      return check.status === 'warning';
    }

    if (filter === 'failures') {
      return check.status === 'failed';
    }

    return true;
  });
  const processingDuration = '42 seconds';

  return (
    <section className="mx-auto max-w-7xl space-y-6">
      <div className="enterprise-surface p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">
              Audit / Explainability
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
              Governance record for {application.name}
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
              AI contributes explainable confidence signals. Final routing
              combines deterministic rules with AI-derived risk indicators and
              full audit traceability.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button onClick={() => navigate('/decision')} variant="secondary">
              Back to Decision
            </Button>
            <Button onClick={() => navigate('/dashboard')} variant="secondary">
              View Dashboard Impact
            </Button>
            <Button
              onClick={() => {
                setExported(true);
                window.setTimeout(() => setExported(false), 2200);
              }}
            >
              Export Audit Summary
            </Button>
          </div>
        </div>
      </div>

      {exported ? (
        <div className="rounded-lg border border-brand-100 bg-brand-50 px-5 py-4 text-sm font-medium text-brand-800">
          Mock audit summary export prepared for {caseId}.
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <SectionCard title="Case audit summary">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ['Applicant', application.name],
              ['Case ID', caseId],
              ['Case Type', application.visaType],
              ['Timestamp', new Date(outcome.decidedAt).toLocaleString()],
              ['Processing Duration', processingDuration],
              ['Risk Level', riskLevel],
            ].map(([label, value]) => (
              <div className="enterprise-muted-surface p-3" key={label}>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {label}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-950">
                  {value}
                </p>
              </div>
            ))}
            <div className="enterprise-muted-surface p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Final Status
              </p>
              <div className="mt-2">
                <StatusBadge status={getStatusBadge(outcome.status)} />
              </div>
            </div>
            <div className="enterprise-muted-surface p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Confidence
              </p>
              <p className="mt-1 text-lg font-semibold tabular-nums text-slate-950">
                {analysis.finalConfidenceScore}
              </p>
            </div>
          </div>
        </SectionCard>

        <div className="rounded-lg border border-brand-100 bg-brand-50 p-5">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">
            Why this case was routed this way
          </p>
          <p className="mt-3 text-sm leading-6 text-brand-900">
            {getDecisionBanner(analysis, application)}
          </p>
        </div>
      </div>

      <SectionCard
        title="Rules vs AI checks"
        description="Traditional controls and AI confidence signals are separated for review."
        action={
          <div className="flex flex-wrap gap-2">
            {[
              ['all', 'All'],
              ['rules', 'Rules'],
              ['ai', 'AI'],
              ['warnings', 'Warnings'],
              ['failures', 'Failures'],
            ].map(([key, label]) => (
              <button
                className={[
                  'rounded-md border px-3 py-1.5 text-xs font-semibold transition',
                  filter === key
                    ? 'border-brand-700 bg-brand-50 text-brand-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
                ].join(' ')}
                key={key}
                onClick={() => setFilter(key as AuditFilter)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
        }
      >
        <div className="overflow-hidden rounded-lg border border-slate-200">
          <div className="grid grid-cols-[1.2fr_0.5fr_0.6fr_0.5fr] bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <p>Check</p>
            <p>Type</p>
            <p>Status</p>
            <p>Score</p>
          </div>
          <div className="divide-y divide-slate-200">
            {filteredChecks.map((check) => {
              const isExpanded = expandedCheckId === check.id;

              return (
                <button
                  className="block w-full px-4 py-3 text-left transition hover:bg-slate-50"
                  key={check.id}
                  onClick={() => setExpandedCheckId(isExpanded ? null : check.id)}
                  type="button"
                >
                  <div className="grid grid-cols-[1.2fr_0.5fr_0.6fr_0.5fr] items-center gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-950">
                        {check.name}
                      </p>
                      <p className="mt-1 text-sm leading-5 text-slate-600">
                        {check.explanation}
                      </p>
                    </div>
                    <p className="text-sm font-medium text-slate-700">
                      {check.type}
                    </p>
                    <StatusPill status={check.status} />
                    <p className="text-sm font-semibold tabular-nums text-slate-900">
                      {check.score ?? '-'}
                    </p>
                  </div>
                  {isExpanded ? (
                    <p className="mt-3 rounded-md bg-slate-50 p-3 text-sm leading-6 text-slate-600">
                      {check.detail}
                    </p>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="Score breakdown"
        description="Final outcome is built from multiple explainable signals."
      >
        <div className="grid gap-4 lg:grid-cols-2">
          <ScoreMeter
            explanation={analysis.scoreExplanations.documentAuthenticityScore}
            label="Document Authenticity Score"
            score={analysis.documentAuthenticityScore}
          />
          <ScoreMeter
            explanation={analysis.scoreExplanations.consistencyScore}
            label="Cross-Document Consistency Score"
            score={analysis.consistencyScore}
          />
          <ScoreMeter
            explanation={analysis.scoreExplanations.plausibilityScore}
            label="Profile Plausibility Score"
            score={analysis.plausibilityScore}
          />
          <ScoreMeter
            explanation={analysis.scoreExplanations.anomalyScore}
            label="Behavioral / Anomaly Score"
            score={analysis.anomalyScore}
          />
          <ScoreMeter
            explanation={analysis.scoreExplanations.dataQualityScore}
            label="Data Quality Score"
            score={analysis.dataQualityScore}
          />
          <ScoreMeter
            explanation={analysis.scoreExplanations.finalConfidenceScore}
            label="Final Confidence Score"
            score={analysis.finalConfidenceScore}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Why was this flagged?"
        description="Top reasons affecting the case outcome, with severity and source."
      >
        <div className="grid gap-4 lg:grid-cols-[1fr_0.9fr]">
          <div className="space-y-3">
            {reasons.map((reason) => (
              <button
                className={[
                  'block w-full rounded-lg border p-4 text-left transition hover:bg-slate-50',
                  selectedReason?.reason === reason.reason
                    ? 'border-brand-300 bg-brand-50'
                    : 'border-slate-200 bg-white',
                ].join(' ')}
                key={reason.reason}
                onClick={() => setSelectedReason(reason)}
                type="button"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-950">
                    {reason.reason}
                  </p>
                  <span
                    className={[
                      'rounded-full border px-2.5 py-1 text-xs font-semibold capitalize',
                      reason.severity === 'high'
                        ? 'border-rose-200 bg-rose-50 text-rose-700'
                        : reason.severity === 'medium'
                          ? 'border-amber-200 bg-amber-50 text-amber-700'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700',
                    ].join(' ')}
                  >
                    {reason.severity}
                  </span>
                </div>
                <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Source: {reason.source}
                </p>
              </button>
            ))}
          </div>
          <div className="enterprise-muted-surface p-4">
            <p className="text-sm font-semibold text-slate-950">
              Reason inspection
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {selectedReason
                ? selectedReason.impact
                : 'Select a reason to inspect how it affected routing and final confidence.'}
            </p>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Audit timeline">
        <div className="space-y-0">
          {timeline.map((item, index) => (
            <div className="flex gap-4" key={`${item.time}-${item.title}`}>
              <div className="flex flex-col items-center">
                <span
                  className={[
                    'mt-1 h-3 w-3 rounded-full',
                    item.status === 'passed'
                      ? 'bg-emerald-500'
                      : item.status === 'warning'
                        ? 'bg-amber-500'
                        : 'bg-rose-500',
                  ].join(' ')}
                />
                {index < timeline.length - 1 ? (
                  <span className="h-full min-h-12 w-px bg-slate-200" />
                ) : null}
              </div>
              <div className="pb-5">
                <p className="text-xs font-semibold text-slate-500">
                  {item.time}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-950">
                  {item.title}
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="Evidence references"
        description="Traceable evidence used to support routing and review."
      >
        <div className="overflow-hidden rounded-lg border border-slate-200">
          <div className="grid grid-cols-[1fr_1fr_1.2fr_1fr] bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <p>Evidence Item</p>
            <p>Source</p>
            <p>Extracted Value</p>
            <p>Confidence / Note</p>
          </div>
          <div className="divide-y divide-slate-200">
            {evidence.map((item) => (
              <div
                className="grid grid-cols-[1fr_1fr_1.2fr_1fr] gap-3 px-4 py-3 text-sm"
                key={`${item.item}-${item.source}`}
              >
                <p className="font-semibold text-slate-900">{item.item}</p>
                <p className="break-words text-slate-600">{item.source}</p>
                <p className="break-words text-slate-700">{item.value}</p>
                <p className="text-slate-600">{item.confidence}</p>
              </div>
            ))}
          </div>
        </div>
      </SectionCard>

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <SectionCard
          title="Routing logic explanation"
          description="Business thresholds and trigger conditions behind routing."
        >
          <div className="space-y-3">
            {[
              ['Auto-approval threshold', thresholds.autoApproval],
              ['Manual review range', thresholds.manualReview],
              ['Escalation threshold', thresholds.escalation],
              ['Current case score', String(analysis.finalConfidenceScore)],
            ].map(([label, value]) => (
              <div
                className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2"
                key={label}
              >
                <p className="text-sm font-medium text-slate-600">{label}</p>
                <p className="text-sm font-semibold text-slate-950">{value}</p>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <p className="text-sm font-semibold text-slate-950">
              Triggered conditions
            </p>
            <div className="mt-2 space-y-2 text-sm leading-6 text-slate-600">
              {reasons.map((reason) => (
                <p key={reason.reason}>{reason.reason}</p>
              ))}
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Reviewer notes"
          description="Human reviewers can record governance comments."
        >
          <textarea
            className="min-h-36 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm leading-6 text-slate-800 shadow-sm outline-none transition focus:border-brand-700 focus:ring-2 focus:ring-brand-100"
            defaultValue={
              analysis.decision === 'auto'
                ? 'No exception concerns. Case suitable for straight-through routing subject to final authority.'
                : analysis.decision === 'escalate'
                  ? 'Escalate if duplicate fingerprint is confirmed. Preserve document evidence for supervisory review.'
                  : 'Recommend manual verification of salary source and supporting document consistency.'
            }
          />
          <p className="mt-3 text-xs leading-5 text-slate-500">
            The system supports exception-based processing with full audit
            traceability; AI signals support review and do not replace legal
            authority.
          </p>
        </SectionCard>
      </div>
    </section>
  );
}
