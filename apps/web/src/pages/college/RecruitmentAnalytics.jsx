import { useState } from 'react';
import { PieChart, TrendingUp, Users, Award } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { usePlacementFunnel, useDepartments } from '@/hooks/useData';
import PageQueryState from '@/components/shared/PageQueryState';
import Card, { CardBody } from '@/components/ui/Card';
import FilterDropdown from '@/components/ui/FilterDropdown';
import EmptyState from '@/components/ui/EmptyState';

export default function RecruitmentAnalytics() {
  const [departmentId, setDepartmentId] = useState('');
  const { data: funnel, isLoading, isError, error, refetch } = usePlacementFunnel({
    departmentId: departmentId || undefined,
  });
  const { data: departments = [] } = useDepartments();

  const total = funnel?.totalApplications ?? 0;
  const applied = funnel?.applied ?? 0;
  const underReview = funnel?.underReview ?? 0;
  const shortlisted = funnel?.shortlisted ?? 0;
  const interview = funnel?.interview ?? 0;
  const selected = funnel?.selected ?? 0;
  const rejected = funnel?.rejected ?? 0;
  const selectionRate = total > 0 ? Math.round((selected / total) * 100) : 0;

  const stages = [
    { stage: 'Applied', count: applied, color: '#0284C7' },
    { stage: 'Under Review', count: underReview, color: '#7E22CE' },
    { stage: 'Shortlisted', count: shortlisted, color: '#D97706' },
    { stage: 'Interview', count: interview, color: '#4F46E5' },
    { stage: 'Selected', count: selected, color: '#059669' },
    { stage: 'Rejected', count: rejected, color: '#E11D48' },
  ];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Placement Funnel Monitoring</h1>
          <p className="text-sm text-slate-600 mt-1">
            Distribution of applications from your college across active and terminal recruitment stages
          </p>
        </div>

        <FilterDropdown
          label="Department"
          options={[
            { value: '', label: 'All Departments' },
            ...departments.map((d) => ({ value: String(d.id), label: `${d.code} — ${d.name}` })),
          ]}
          value={departmentId}
          onChange={setDepartmentId}
        />
      </div>

      <PageQueryState isLoading={isLoading} isError={isError} error={error} onRetry={refetch} skeleton="cards">
        {total === 0 ? (
          <EmptyState
            icon={PieChart}
            title="No active applications"
            message="Placement funnel metrics will populate as enrolled students submit applications."
          />
        ) : (
          <>
            <div className="grid grid-4 mb-6">
              <div className="stat-card">
                <div className="stat-card-icon" style={{ background: 'var(--primary-50)', color: 'var(--primary-600)' }}>
                  <Users size={22} />
                </div>
                <div className="stat-card-value">{total}</div>
                <div className="stat-card-label">Total Applications</div>
              </div>
              <div className="stat-card">
                <div className="stat-card-icon" style={{ background: 'var(--warning-50)', color: 'var(--warning-600)' }}>
                  <TrendingUp size={22} />
                </div>
                <div className="stat-card-value">{shortlisted + interview}</div>
                <div className="stat-card-label">Shortlisted / Interview</div>
              </div>
              <div className="stat-card">
                <div className="stat-card-icon" style={{ background: 'var(--success-50)', color: 'var(--success-600)' }}>
                  <Award size={22} />
                </div>
                <div className="stat-card-value">{selected}</div>
                <div className="stat-card-label">Selected Outcomes</div>
              </div>
              <div className="stat-card">
                <div className="stat-card-icon" style={{ background: 'var(--accent-50)', color: 'var(--accent-600)' }}>
                  <PieChart size={22} />
                </div>
                <div className="stat-card-value">{selectionRate}%</div>
                <div className="stat-card-label">Selection Ratio</div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2">
                <CardBody>
                  <h3 className="card-title mb-5">Applications by Recruitment Stage</h3>
                  <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stages}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="stage" tick={{ fontSize: 12, fill: '#475569' }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                        <Tooltip />
                        <Bar dataKey="count" name="Applications" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardBody>
              </Card>

              <Card>
                <CardBody>
                  <h3 className="card-title mb-5">Stage Breakdown</h3>
                  <div className="flex flex-col gap-4">
                    {stages.map((s) => {
                      const pct = total > 0 ? Math.round((s.count / total) * 100) : 0;
                      return (
                        <div key={s.stage}>
                          <div className="flex justify-between text-sm mb-1.5">
                            <span className="font-semibold text-slate-700">{s.stage}</span>
                            <span className="font-bold text-slate-900">
                              {s.count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${pct}%`, background: s.color }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardBody>
              </Card>
            </div>
          </>
        )}
      </PageQueryState>
    </div>
  );
}
