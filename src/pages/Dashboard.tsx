import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { KPICard, SectionCard } from '../components/ui';

const decisionMix = [
  { name: 'Auto Processed', value: 70, color: '#2563eb' },
  { name: 'Manual Review', value: 22, color: '#f59e0b' },
  { name: 'Escalated', value: 8, color: '#e11d48' },
];

const processingTime = [
  { stage: 'Before AI', hours: 72 },
  { stage: 'After AI', hours: 28 },
];

const applicationsOverTime = [
  { month: 'Jan', applications: 820 },
  { month: 'Feb', applications: 880 },
  { month: 'Mar', applications: 940 },
  { month: 'Apr', applications: 1080 },
  { month: 'May', applications: 1210 },
  { month: 'Jun', applications: 1390 },
];

const metrics = [
  {
    title: 'Cost Savings',
    value: '50%',
    description: 'Estimated reduction in operational processing cost.',
  },
  {
    title: 'Workload Reduction',
    value: '42%',
    description: 'Manual cases shifted to exception-based review.',
  },
  {
    title: 'Throughput Increase',
    value: '2x',
    description: 'More applications processed with the same review team.',
  },
];

const tooltipStyle = {
  border: '1px solid #e2e8f0',
  borderRadius: 4,
  boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)',
  color: '#0f172a',
};

export default function Dashboard() {
  return (
    <section className="mx-auto max-w-7xl space-y-6">
      <div className="rounded border border-slate-200 bg-white p-6 shadow-soft">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">
          Performance Dashboard
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
          VisaIQ operational impact
        </h2>
        <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
          Executive view of automation rates, cycle-time reduction, throughput,
          and workload relief from AI-assisted visa processing.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {metrics.map((metric) => (
          <KPICard
            description={metric.description}
            key={metric.title}
            title={metric.title}
            value={metric.value}
          />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <SectionCard
          title="Auto vs manual vs escalated"
          description="70% of applications are eligible for automated processing."
        >
          <div className="grid gap-4 md:grid-cols-[1fr_0.85fr] md:items-center">
            <div className="h-72">
              <ResponsiveContainer height="100%" width="100%">
                <PieChart>
                  <Pie
                    data={decisionMix}
                    dataKey="value"
                    innerRadius={58}
                    nameKey="name"
                    outerRadius={96}
                    paddingAngle={2}
                  >
                    {decisionMix.map((item) => (
                      <Cell fill={item.color} key={item.name} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value}%`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3">
              {decisionMix.map((item) => (
                <div
                  className="flex items-center justify-between rounded border border-slate-200 bg-slate-50 p-3"
                  key={item.name}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <p className="text-sm font-medium text-slate-700">
                      {item.name}
                    </p>
                  </div>
                  <p className="text-sm font-semibold tabular-nums text-slate-950">
                    {item.value}%
                  </p>
                </div>
              ))}
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Before vs after processing time"
          description="Average case cycle time falls materially after AI triage."
        >
          <div className="h-72">
            <ResponsiveContainer height="100%" width="100%">
              <BarChart data={processingTime} margin={{ top: 12, right: 8 }}>
                <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                <XAxis
                  dataKey="stage"
                  stroke="#64748b"
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  tickLine={false}
                />
                <YAxis
                  stroke="#64748b"
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  tickLine={false}
                  unit="h"
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [`${value} hours`, 'Processing time']}
                />
                <Bar dataKey="hours" radius={[4, 4, 0, 0]}>
                  <Cell fill="#94a3b8" />
                  <Cell fill="#2563eb" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>

      <SectionCard
        title="Applications over time"
        description="Higher throughput as more low-risk cases move through automation."
      >
        <div className="h-80">
          <ResponsiveContainer height="100%" width="100%">
            <LineChart data={applicationsOverTime} margin={{ top: 12, right: 16 }}>
              <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
              <XAxis
                dataKey="month"
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickLine={false}
              />
              <YAxis
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickLine={false}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value) => [value, 'Applications']}
              />
              <Line
                dataKey="applications"
                dot={{ fill: '#2563eb', r: 4 }}
                stroke="#2563eb"
                strokeWidth={3}
                type="monotone"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </SectionCard>
    </section>
  );
}
