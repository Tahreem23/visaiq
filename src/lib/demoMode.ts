import type { ApplicationInput } from './aiEngine';

const demoStorageKeys = {
  application: 'visaiq.application',
  scenario: 'visaiq.scenario',
  scenarioId: 'visaiq.scenarioId',
  demoMode: 'visaiq.demoMode',
  reviewRun: 'visaiq.reviewRun',
  analysis: 'visaiq.analysis',
  caseOutcome: 'visaiq.caseOutcome',
  demoStartedAt: 'visaiq.demoStartedAt',
};

export type DemoScenarioId =
  | 'clean-case'
  | 'salary-mismatch'
  | 'duplicate-document'
  | 'poor-quality-documents';

export type DemoScenario = {
  id: DemoScenarioId;
  label: string;
  description: string;
  application: ApplicationInput;
};

export const demoScenarios: DemoScenario[] = [
  {
    id: 'clean-case',
    label: 'Clean case',
    description: 'High-confidence applicant with consistent documents.',
    application: {
      name: 'Aisha Rahman',
      age: '34',
      nationality: 'United Arab Emirates',
      job: 'Product Manager',
      salary: '185000',
      visaType: 'Skilled Worker',
      duration: '24 months',
      documents: {
        passport: {
          label: 'Passport',
          fileName: 'aisha-rahman-passport.pdf',
          note: 'Readable, valid, complete',
        },
        bankStatement: {
          label: 'Bank Statement',
          fileName: 'aisha-bank-statement.pdf',
          note: 'Income aligns with declared salary',
        },
        employmentLetter: {
          label: 'Employment Letter',
          fileName: 'aisha-employment-letter.pdf',
          note: 'Employer and role verified',
        },
      },
    },
  },
  {
    id: 'salary-mismatch',
    label: 'Salary mismatch',
    description: 'Income evidence conflicts with declared salary.',
    application: {
      name: 'Daniel Kim',
      age: '41',
      nationality: 'South Korea',
      job: 'Finance Analyst',
      salary: '210000',
      visaType: 'Employment',
      duration: '36 months',
      documents: {
        passport: {
          label: 'Passport',
          fileName: 'daniel-kim-passport.pdf',
          note: 'Readable, valid, complete',
        },
        bankStatement: {
          label: 'Bank Statement',
          fileName: 'daniel-bank-statement.pdf',
          note: 'Observed deposits below declared salary',
        },
        employmentLetter: {
          label: 'Employment Letter',
          fileName: 'daniel-employment-letter.pdf',
          note: 'Salary amount requires review',
        },
      },
    },
  },
  {
    id: 'duplicate-document',
    label: 'Duplicate document',
    description: 'Same file appears in multiple evidence slots.',
    application: {
      name: 'Marta Silva',
      age: '29',
      nationality: 'Brazil',
      job: 'Software Engineer',
      salary: '160000',
      visaType: 'Technology Talent',
      duration: '18 months',
      documents: {
        passport: {
          label: 'Passport',
          fileName: 'marta-passport.pdf',
          note: 'Readable, valid, complete',
        },
        bankStatement: {
          label: 'Bank Statement',
          fileName: 'marta-supporting-document.pdf',
          note: 'Potential duplicate detected',
        },
        employmentLetter: {
          label: 'Employment Letter',
          fileName: 'marta-supporting-document.pdf',
          note: 'Matches bank statement upload',
        },
      },
    },
  },
  {
    id: 'poor-quality-documents',
    label: 'Poor quality documents',
    description: 'Low-quality images reduce extraction confidence.',
    application: {
      name: 'Omar Hassan',
      age: '52',
      nationality: 'Egypt',
      job: 'Operations Director',
      salary: '240000',
      visaType: 'Executive Transfer',
      duration: '48 months',
      documents: {
        passport: {
          label: 'Passport',
          fileName: 'omar-passport-scan.jpg',
          note: 'Blurred scan, low confidence OCR',
        },
        bankStatement: {
          label: 'Bank Statement',
          fileName: 'omar-bank-photo.jpg',
          note: 'Glare across transaction area',
        },
        employmentLetter: {
          label: 'Employment Letter',
          fileName: 'omar-employment-letter-photo.jpg',
          note: 'Skewed image, signature partially cropped',
        },
      },
    },
  },
];

export const cleanDemoApplication = demoScenarios[0].application;

export function startDemoMode(scenarioId: DemoScenarioId = 'clean-case') {
  const scenario =
    demoScenarios.find((demoScenario) => demoScenario.id === scenarioId) ??
    demoScenarios[0];

  sessionStorage.removeItem(demoStorageKeys.analysis);
  sessionStorage.removeItem(demoStorageKeys.caseOutcome);
  sessionStorage.setItem(
    demoStorageKeys.application,
    JSON.stringify(scenario.application),
  );
  sessionStorage.setItem(demoStorageKeys.scenario, scenario.label);
  sessionStorage.setItem(demoStorageKeys.scenarioId, scenario.id);
  sessionStorage.setItem(demoStorageKeys.demoMode, 'active');
  sessionStorage.setItem(demoStorageKeys.reviewRun, 'active');
  sessionStorage.setItem(demoStorageKeys.demoStartedAt, new Date().toISOString());
}

export function isDemoModeActive() {
  return sessionStorage.getItem(demoStorageKeys.demoMode) === 'active';
}

export function completeDemoMode() {
  sessionStorage.setItem(demoStorageKeys.demoMode, 'complete');
}

export function startReviewRun() {
  sessionStorage.removeItem(demoStorageKeys.analysis);
  sessionStorage.removeItem(demoStorageKeys.caseOutcome);
  sessionStorage.setItem(demoStorageKeys.reviewRun, 'active');
}

export function isReviewRunActive() {
  return sessionStorage.getItem(demoStorageKeys.reviewRun) === 'active';
}

export function completeReviewRun() {
  sessionStorage.setItem(demoStorageKeys.reviewRun, 'complete');
}

export function clearDemoApplication() {
  sessionStorage.removeItem(demoStorageKeys.application);
  sessionStorage.removeItem(demoStorageKeys.scenario);
  sessionStorage.removeItem(demoStorageKeys.scenarioId);
  sessionStorage.removeItem(demoStorageKeys.demoMode);
  sessionStorage.removeItem(demoStorageKeys.reviewRun);
  sessionStorage.removeItem(demoStorageKeys.analysis);
  sessionStorage.removeItem(demoStorageKeys.caseOutcome);
  sessionStorage.removeItem(demoStorageKeys.demoStartedAt);
}
