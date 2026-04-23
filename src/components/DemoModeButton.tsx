import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  demoScenarios,
  startDemoMode,
  type DemoScenarioId,
} from '../lib/demoMode';
import { Button } from './ui';

type DemoModeButtonProps = {
  floating?: boolean;
  className?: string;
  buttonClassName?: string;
};

export default function DemoModeButton({
  floating = true,
  className = '',
  buttonClassName = '',
}: DemoModeButtonProps) {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  function handleSelectDemo(scenarioId: DemoScenarioId) {
    startDemoMode(scenarioId);
    setIsOpen(false);
    navigate('/ai-review');
  }

  return (
    <div
      className={[
        floating ? 'fixed bottom-5 right-5 z-30' : 'relative',
        className,
      ].join(' ')}
    >
      <Button
        aria-expanded={isOpen}
        className={[
          floating
            ? 'min-h-12 rounded-full px-5 shadow-lg shadow-blue-900/20'
            : 'w-full sm:w-auto',
          buttonClassName,
        ].join(' ')}
        onClick={() => setIsOpen((currentValue) => !currentValue)}
      >
        Start Demo
      </Button>

      {isOpen ? (
        <div
          className={[
            'absolute z-40 w-80 overflow-hidden rounded-lg border border-slate-200 bg-white p-2 shadow-panel',
            floating ? 'bottom-14 right-0' : 'right-0 top-12',
          ].join(' ')}
        >
          <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Available demos
          </p>
          <div className="space-y-1">
            {demoScenarios.map((scenario) => (
              <button
                className="w-full rounded-md px-3 py-3 text-left transition duration-200 hover:bg-brand-50 focus:bg-brand-50 focus:outline-none"
                key={scenario.id}
                onClick={() => handleSelectDemo(scenario.id)}
                type="button"
              >
                <p className="text-sm font-semibold text-slate-950">
                  {scenario.label}
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-600">
                  {scenario.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
