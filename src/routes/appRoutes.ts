import AIReview from '../pages/AIReview';
import Audit from '../pages/Audit';
import Dashboard from '../pages/Dashboard';
import Decision from '../pages/Decision';
import Intake from '../pages/Intake';
import Overview from '../pages/Overview';
import TechnicalWorkflow from '../pages/TechnicalWorkflow';

export type AppRoute = {
  label: string;
  path: string;
  section: string;
  element: () => JSX.Element;
};

export const appRoutes: AppRoute[] = [
  {
    label: 'Overview',
    path: 'overview',
    section: 'Workspace',
    element: Overview,
  },
  {
    label: 'Intake',
    path: 'intake',
    section: 'Case Flow',
    element: Intake,
  },
  {
    label: 'AI Review',
    path: 'ai-review',
    section: 'Case Flow',
    element: AIReview,
  },
  {
    label: 'Decision',
    path: 'decision',
    section: 'Case Flow',
    element: Decision,
  },
  {
    label: 'Dashboard',
    path: 'dashboard',
    section: 'Insights',
    element: Dashboard,
  },
  {
    label: 'Technical Workflow',
    path: 'technical-workflow',
    section: 'Operations',
    element: TechnicalWorkflow,
  },
  {
    label: 'Audit',
    path: 'audit',
    section: 'Governance',
    element: Audit,
  },
];
