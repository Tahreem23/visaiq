export type ApplicationDecision = 'auto' | 'review' | 'escalate';

export type ApplicationDocument = {
  label: string;
  fileName: string;
  note?: string;
};

export type ApplicationInput = {
  name: string;
  age: string | number;
  nationality: string;
  job: string;
  salary: string | number;
  visaType: string;
  duration: string;
  observedSalary?: string | number;
  documents:
    | ApplicationDocument[]
    | Record<string, ApplicationDocument>;
};

export type ScoreExplanationKey =
  | 'documentAuthenticityScore'
  | 'consistencyScore'
  | 'plausibilityScore'
  | 'anomalyScore'
  | 'dataQualityScore'
  | 'finalConfidenceScore';

export type AnalysisResult = {
  documentAuthenticityScore: number;
  consistencyScore: number;
  plausibilityScore: number;
  anomalyScore: number;
  dataQualityScore: number;
  finalConfidenceScore: number;
  decision: ApplicationDecision;
  reasons: string[];
  scoreExplanations: Record<ScoreExplanationKey, string>;
};

type Signals = {
  duplicateDocument: boolean;
  poorQualityDocuments: boolean;
  salaryMismatch: boolean;
  missingRequiredData: boolean;
};

const poorQualityTerms = [
  'blur',
  'blurred',
  'cropped',
  'glare',
  'low confidence',
  'poor quality',
  'skewed',
];

const salaryMismatchTerms = [
  'below declared',
  'differs',
  'mismatch',
  'requires review',
  'salary amount',
];

function normalizeDocuments(
  documents: ApplicationInput['documents'],
): ApplicationDocument[] {
  return Array.isArray(documents) ? documents : Object.values(documents);
}

function normalizeText(value: string | undefined) {
  return value?.toLowerCase().trim() ?? '';
}

function hasRepeatedFileName(documents: ApplicationDocument[]) {
  const fileNames = documents
    .map((document) => normalizeText(document.fileName))
    .filter(Boolean);

  return new Set(fileNames).size !== fileNames.length;
}

function hasTerm(value: string, terms: string[]) {
  return terms.some((term) => value.includes(term));
}

function hasSalaryVariance(application: ApplicationInput) {
  if (!application.observedSalary) {
    return false;
  }

  const declaredSalary = Number(application.salary);
  const observedSalary = Number(application.observedSalary);

  if (!Number.isFinite(declaredSalary) || !Number.isFinite(observedSalary)) {
    return false;
  }

  const difference = Math.abs(declaredSalary - observedSalary);
  return difference / declaredSalary > 0.15;
}

function getSignals(application: ApplicationInput): Signals {
  const documents = normalizeDocuments(application.documents);
  const documentText = documents
    .map((document) =>
      [document.label, document.fileName, document.note].map(normalizeText).join(' '),
    )
    .join(' ');
  const requiredValues = [
    application.name,
    application.age,
    application.nationality,
    application.job,
    application.salary,
    application.visaType,
    application.duration,
  ];

  return {
    duplicateDocument:
      hasRepeatedFileName(documents) || documentText.includes('duplicate'),
    poorQualityDocuments: hasTerm(documentText, poorQualityTerms),
    salaryMismatch:
      hasTerm(documentText, salaryMismatchTerms) || hasSalaryVariance(application),
    missingRequiredData:
      requiredValues.some((value) => String(value).trim() === '') ||
      documents.some((document) => !document.fileName),
  };
}

function getReasons(signals: Signals) {
  const reasons: string[] = [];

  if (signals.duplicateDocument) {
    reasons.push(
      'Duplicate document evidence detected across required upload slots.',
    );
  }

  if (signals.salaryMismatch) {
    reasons.push(
      'Declared salary does not align with supporting income evidence.',
    );
  }

  if (signals.poorQualityDocuments) {
    reasons.push(
      'Document quality may limit reliable text extraction and validation.',
    );
  }

  if (signals.missingRequiredData) {
    reasons.push('Required applicant details or documents are incomplete.');
  }

  if (reasons.length === 0) {
    reasons.push(
      'Application data and documents appear complete, consistent, and low risk.',
    );
  }

  return reasons;
}

function getDecision(scores: Omit<AnalysisResult, 'decision' | 'reasons' | 'scoreExplanations'>) {
  if (scores.anomalyScore < 45) {
    return 'escalate';
  }

  if (
    scores.consistencyScore < 70 ||
    scores.plausibilityScore < 70 ||
    scores.dataQualityScore < 70
  ) {
    return 'review';
  }

  return 'auto';
}

function weightedConfidence(scores: {
  documentAuthenticityScore: number;
  consistencyScore: number;
  plausibilityScore: number;
  anomalyScore: number;
  dataQualityScore: number;
}) {
  return Math.round(
    scores.documentAuthenticityScore * 0.2 +
      scores.consistencyScore * 0.22 +
      scores.plausibilityScore * 0.18 +
      scores.anomalyScore * 0.2 +
      scores.dataQualityScore * 0.2,
  );
}

export function analyzeApplication(application: ApplicationInput): AnalysisResult {
  const signals = getSignals(application);

  const documentAuthenticityScore = signals.duplicateDocument
    ? 35
    : signals.missingRequiredData
      ? 68
      : signals.poorQualityDocuments
        ? 72
        : 94;

  const consistencyScore = signals.salaryMismatch
    ? 48
    : signals.duplicateDocument
      ? 55
      : signals.missingRequiredData
        ? 62
        : 94;

  const plausibilityScore = signals.salaryMismatch
    ? 58
    : signals.missingRequiredData
      ? 64
      : 91;

  const anomalyScore = signals.duplicateDocument
    ? 25
    : signals.salaryMismatch
      ? 66
      : signals.poorQualityDocuments
        ? 72
        : 93;

  const dataQualityScore = signals.poorQualityDocuments
    ? 38
    : signals.missingRequiredData
      ? 60
      : 95;

  const finalConfidenceScore = weightedConfidence({
    documentAuthenticityScore,
    consistencyScore,
    plausibilityScore,
    anomalyScore,
    dataQualityScore,
  });

  const scores = {
    documentAuthenticityScore,
    consistencyScore,
    plausibilityScore,
    anomalyScore,
    dataQualityScore,
    finalConfidenceScore,
  };

  return {
    ...scores,
    decision: getDecision(scores),
    reasons: getReasons(signals),
    scoreExplanations: {
      documentAuthenticityScore: signals.duplicateDocument
        ? 'Low score because the same uploaded file appears in more than one required document slot.'
        : signals.poorQualityDocuments
          ? 'Reduced score because document quality issues make authenticity checks less reliable.'
          : 'High score because required documents are present, readable, and do not show duplicate-file signals.',
      consistencyScore: signals.salaryMismatch
        ? 'Low score because salary evidence conflicts with the declared applicant salary.'
        : signals.duplicateDocument
          ? 'Reduced score because duplicate evidence weakens cross-document consistency.'
          : 'High score because applicant details and supporting documents align.',
      plausibilityScore: signals.salaryMismatch
        ? 'Reduced score because the income profile is not plausible against the available supporting evidence.'
        : 'High score because the applicant profile, role, salary, visa type, and duration are coherent.',
      anomalyScore: signals.duplicateDocument
        ? 'Low score because duplicate document use is treated as a high-risk anomaly.'
        : signals.salaryMismatch
          ? 'Reduced score because salary variance is an exception requiring reviewer attention.'
          : signals.poorQualityDocuments
            ? 'Reduced score because poor-quality files can hide extraction and verification anomalies.'
            : 'High score because no duplicate, mismatch, or unusual document signals were detected.',
      dataQualityScore: signals.poorQualityDocuments
        ? 'Low score because scans show quality issues such as blur, glare, skew, or cropped content.'
        : signals.missingRequiredData
          ? 'Reduced score because required fields or document uploads are incomplete.'
          : 'High score because the application fields are complete and documents are readable.',
      finalConfidenceScore:
        'Weighted confidence score combining authenticity, consistency, plausibility, anomaly, and data-quality signals.',
    },
  };
}
