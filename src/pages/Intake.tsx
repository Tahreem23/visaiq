import { ChangeEvent, FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, SectionCard, StatusBadge } from '../components/ui';
import { startReviewRun } from '../lib/demoMode';

type IntakeForm = {
  name: string;
  age: string;
  nationality: string;
  job: string;
  salary: string;
  visaType: string;
  duration: string;
};

type DocumentKey = 'passport' | 'bankStatement' | 'employmentLetter';

type UploadedDocument = {
  label: string;
  fileName: string;
  note: string;
};

type Scenario = {
  label: string;
  description: string;
  form: IntakeForm;
  documents: Record<DocumentKey, UploadedDocument>;
};

const emptyForm: IntakeForm = {
  name: '',
  age: '',
  nationality: '',
  job: '',
  salary: '',
  visaType: '',
  duration: '',
};

const documentLabels: Record<DocumentKey, string> = {
  passport: 'Passport',
  bankStatement: 'Bank Statement',
  employmentLetter: 'Employment Letter',
};

const emptyDocuments: Record<DocumentKey, UploadedDocument> = {
  passport: {
    label: documentLabels.passport,
    fileName: '',
    note: 'Awaiting document',
  },
  bankStatement: {
    label: documentLabels.bankStatement,
    fileName: '',
    note: 'Awaiting document',
  },
  employmentLetter: {
    label: documentLabels.employmentLetter,
    fileName: '',
    note: 'Awaiting document',
  },
};

const scenarios: Scenario[] = [
  {
    label: 'Clean case',
    description: 'Consistent profile and complete supporting documents.',
    form: {
      name: 'Aisha Rahman',
      age: '34',
      nationality: 'United Arab Emirates',
      job: 'Product Manager',
      salary: '185000',
      visaType: 'Skilled Worker',
      duration: '24 months',
    },
    documents: {
      passport: {
        label: documentLabels.passport,
        fileName: 'aisha-rahman-passport.pdf',
        note: 'Readable, valid, complete',
      },
      bankStatement: {
        label: documentLabels.bankStatement,
        fileName: 'aisha-bank-statement.pdf',
        note: 'Income aligns with declared salary',
      },
      employmentLetter: {
        label: documentLabels.employmentLetter,
        fileName: 'aisha-employment-letter.pdf',
        note: 'Employer and role verified',
      },
    },
  },
  {
    label: 'Salary mismatch',
    description: 'Declared salary differs from bank statement evidence.',
    form: {
      name: 'Daniel Kim',
      age: '41',
      nationality: 'South Korea',
      job: 'Finance Analyst',
      salary: '210000',
      visaType: 'Employment',
      duration: '36 months',
    },
    documents: {
      passport: {
        label: documentLabels.passport,
        fileName: 'daniel-kim-passport.pdf',
        note: 'Readable, valid, complete',
      },
      bankStatement: {
        label: documentLabels.bankStatement,
        fileName: 'daniel-bank-statement.pdf',
        note: 'Observed deposits below declared salary',
      },
      employmentLetter: {
        label: documentLabels.employmentLetter,
        fileName: 'daniel-employment-letter.pdf',
        note: 'Salary amount requires review',
      },
    },
  },
  {
    label: 'Duplicate document',
    description: 'Same file appears across multiple required document slots.',
    form: {
      name: 'Marta Silva',
      age: '29',
      nationality: 'Brazil',
      job: 'Software Engineer',
      salary: '160000',
      visaType: 'Technology Talent',
      duration: '18 months',
    },
    documents: {
      passport: {
        label: documentLabels.passport,
        fileName: 'marta-passport.pdf',
        note: 'Readable, valid, complete',
      },
      bankStatement: {
        label: documentLabels.bankStatement,
        fileName: 'marta-supporting-document.pdf',
        note: 'Potential duplicate detected',
      },
      employmentLetter: {
        label: documentLabels.employmentLetter,
        fileName: 'marta-supporting-document.pdf',
        note: 'Matches bank statement upload',
      },
    },
  },
  {
    label: 'Poor quality documents',
    description: 'Files are complete but image quality may block extraction.',
    form: {
      name: 'Omar Hassan',
      age: '52',
      nationality: 'Egypt',
      job: 'Operations Director',
      salary: '240000',
      visaType: 'Executive Transfer',
      duration: '48 months',
    },
    documents: {
      passport: {
        label: documentLabels.passport,
        fileName: 'omar-passport-scan.jpg',
        note: 'Blurred scan, low confidence OCR',
      },
      bankStatement: {
        label: documentLabels.bankStatement,
        fileName: 'omar-bank-photo.jpg',
        note: 'Glare across transaction area',
      },
      employmentLetter: {
        label: documentLabels.employmentLetter,
        fileName: 'omar-employment-letter-photo.jpg',
        note: 'Skewed image, signature partially cropped',
      },
    },
  },
];

const fields: Array<{
  key: keyof IntakeForm;
  label: string;
  type?: string;
  placeholder: string;
}> = [
  { key: 'name', label: 'Name', placeholder: 'Applicant full name' },
  { key: 'age', label: 'Age', type: 'number', placeholder: 'Age' },
  { key: 'nationality', label: 'Nationality', placeholder: 'Nationality' },
  { key: 'job', label: 'Job', placeholder: 'Current role' },
  { key: 'salary', label: 'Salary', type: 'number', placeholder: 'Annual salary' },
  { key: 'visaType', label: 'Visa Type', placeholder: 'Requested visa type' },
  { key: 'duration', label: 'Duration', placeholder: 'Requested duration' },
];

const documentKeys: DocumentKey[] = [
  'passport',
  'bankStatement',
  'employmentLetter',
];

function InputField({
  field,
  value,
  onChange,
}: {
  field: (typeof fields)[number];
  value: string;
  onChange: (key: keyof IntakeForm, value: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{field.label}</span>
      <input
        className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition duration-200 placeholder:text-slate-400 focus:border-brand-700 focus:ring-2 focus:ring-brand-100"
        min={field.type === 'number' ? 0 : undefined}
        onChange={(event) => onChange(field.key, event.target.value)}
        placeholder={field.placeholder}
        type={field.type ?? 'text'}
        value={value}
      />
    </label>
  );
}

function DocumentUploadBox({
  document,
  onUpload,
}: {
  document: UploadedDocument;
  onUpload: (fileName: string) => void;
}) {
  const isUploaded = Boolean(document.fileName);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    onUpload(file?.name ?? '');
  }

  return (
    <label className="block rounded-lg border border-dashed border-slate-300 bg-slate-50/80 p-4 transition duration-200 hover:-translate-y-0.5 hover:border-brand-600 hover:bg-brand-50/40 hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">{document.label}</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            {isUploaded ? document.note : 'Upload or choose a sample scenario'}
          </p>
        </div>
        <StatusBadge status={isUploaded ? 'approved' : 'review'} />
      </div>
      <div className="mt-4 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
        {isUploaded ? document.fileName : 'No file selected'}
      </div>
      <input className="sr-only" onChange={handleFileChange} type="file" />
    </label>
  );
}

export default function Intake() {
  const navigate = useNavigate();
  const [form, setForm] = useState<IntakeForm>(emptyForm);
  const [documents, setDocuments] =
    useState<Record<DocumentKey, UploadedDocument>>(emptyDocuments);
  const [activeScenario, setActiveScenario] = useState<string>('');

  function updateField(key: keyof IntakeForm, value: string) {
    setForm((currentForm) => ({ ...currentForm, [key]: value }));
    setActiveScenario('');
  }

  function updateDocument(key: DocumentKey, fileName: string) {
    setDocuments((currentDocuments) => ({
      ...currentDocuments,
      [key]: {
        ...currentDocuments[key],
        fileName,
        note: fileName ? 'Manually uploaded document' : 'Awaiting document',
      },
    }));
    setActiveScenario('');
  }

  function applyScenario(scenario: Scenario) {
    setForm(scenario.form);
    setDocuments(scenario.documents);
    setActiveScenario(scenario.label);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    sessionStorage.setItem(
      'visaiq.application',
      JSON.stringify({
        ...form,
        documents,
      }),
    );
    sessionStorage.setItem('visaiq.scenario', activeScenario);
    startReviewRun();
    navigate('/ai-review');
  }

  return (
    <form className="mx-auto max-w-7xl space-y-6" onSubmit={handleSubmit}>
      <div className="enterprise-surface p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">
              Case Intake
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
              Applicant intake and document collection
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
              Capture applicant details, attach required evidence, or launch a
              prepared sample case for the AI review flow.
            </p>
          </div>
          <Button className="w-full sm:w-auto" type="submit">
            Submit to AI Review
          </Button>
        </div>
      </div>

      <section className="enterprise-surface flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
        <p className="shrink-0 text-sm font-semibold text-slate-950">
          Sample scenarios
        </p>
        <div className="grid flex-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {scenarios.map((scenario) => {
            const isActive = activeScenario === scenario.label;

            return (
              <button
                className={[
                  'rounded-lg border px-4 py-3 text-left shadow-sm transition duration-200 focus:outline-none focus:ring-2 focus:ring-brand-100',
                  isActive
                    ? 'border-brand-700 bg-brand-50 text-brand-900 ring-2 ring-brand-100'
                    : 'border-brand-200 bg-brand-50/60 text-brand-900 hover:-translate-y-0.5 hover:border-brand-500 hover:bg-brand-50 hover:shadow-panel',
                ].join(' ')}
                key={scenario.label}
                onClick={() => applyScenario(scenario)}
                type="button"
              >
                <p className="text-sm font-semibold text-slate-950">
                  {scenario.label}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <SectionCard
          title="Applicant details"
          description="Core data used by the visa processing engine."
        >
          <div className="grid gap-4 md:grid-cols-2">
            {fields.map((field) => (
              <InputField
                field={field}
                key={field.key}
                onChange={updateField}
                value={form[field.key]}
              />
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Required documents"
          description="Upload evidence or rely on a sample scenario to simulate files."
        >
          <div className="space-y-4">
            {documentKeys.map((key) => (
              <DocumentUploadBox
                document={documents[key]}
                key={key}
                onUpload={(fileName) => updateDocument(key, fileName)}
              />
            ))}
          </div>
        </SectionCard>
      </div>
    </form>
  );
}
