type ScoreTone = 'green' | 'yellow' | 'red';

export type ScoreCardProps = {
  title: string;
  score: number;
  description?: string;
  maxScore?: number;
};

const toneStyles: Record<ScoreTone, string> = {
  green: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  yellow: 'border-amber-200 bg-amber-50 text-amber-700',
  red: 'border-rose-200 bg-rose-50 text-rose-700',
};

function getScoreTone(score: number, maxScore: number): ScoreTone {
  const percentage = (score / maxScore) * 100;

  if (percentage >= 80) {
    return 'green';
  }

  if (percentage >= 50) {
    return 'yellow';
  }

  return 'red';
}

export default function ScoreCard({
  title,
  score,
  description,
  maxScore = 100,
}: ScoreCardProps) {
  const normalizedScore = Math.max(0, Math.min(score, maxScore));
  const tone = getScoreTone(normalizedScore, maxScore);

  return (
    <article className="enterprise-surface min-h-40 p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-panel">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-500">{title}</p>
          {description ? (
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {description}
            </p>
          ) : null}
        </div>
        <div
          className={[
            'shrink-0 rounded border px-3 py-2 text-lg font-semibold tabular-nums',
            toneStyles[tone],
          ].join(' ')}
        >
          {normalizedScore}
        </div>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className={[
            'h-full rounded-full transition-all duration-500',
            tone === 'green'
              ? 'bg-emerald-500'
              : tone === 'yellow'
                ? 'bg-amber-500'
                : 'bg-rose-500',
          ].join(' ')}
          style={{ width: `${(normalizedScore / maxScore) * 100}%` }}
        />
      </div>
    </article>
  );
}
