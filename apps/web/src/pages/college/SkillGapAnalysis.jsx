import { useState, useMemo } from 'react';
import { Target, AlertTriangle, Lightbulb, Users, Briefcase } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { useCollegeSkillGaps } from '@/hooks/useData';
import PageQueryState from '@/components/shared/PageQueryState';
import DisclaimerBanner from '@/components/shared/DisclaimerBanner';
import Card, { CardBody } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import { getGapSeverityMeta } from '@/utils/formatters';

export default function SkillGapAnalysis() {
  const [severityFilter, setSeverityFilter] = useState('');

  const { data: dashboard, isLoading, isError, error, refetch } = useCollegeSkillGaps({
    severity: severityFilter || undefined,
  });

  const gaps = useMemo(() => dashboard?.gaps || [], [dashboard]);
  const highGaps = useMemo(() => gaps.filter((g) => g.severity === 'HIGH'), [gaps]);
  const moderateGaps = useMemo(() => gaps.filter((g) => g.severity === 'MODERATE'), [gaps]);

  const chartData = useMemo(
    () =>
      gaps.slice(0, 12).map((g) => ({
        name: g.skillName,
        demand: Number(Number(g.demandPercent).toFixed(1)),
        availability: Number(Number(g.availabilityPercent).toFixed(1)),
      })),
    [gaps],
  );

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Institutional Skill Gap Analysis</h1>
          <p className="text-sm text-slate-600 mt-1">
            Comparing platform-wide industry demand against your college&apos;s student skill availability (Gap = Demand % − Availability %)
          </p>
        </div>

        <div className="tabs">
          {[
            { value: '', label: 'All Severities' },
            { value: 'HIGH', label: 'High (>=30%)' },
            { value: 'MODERATE', label: 'Moderate (15–30%)' },
            { value: 'LOW', label: 'Low (0–15%)' },
            { value: 'SURPLUS', label: 'Surplus (<=0%)' },
          ].map((t) => (
            <button
              key={t.label}
              type="button"
              className={`tab ${severityFilter === t.value ? 'active' : ''}`}
              onClick={() => setSeverityFilter(t.value)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <DisclaimerBanner className="mb-6" />

      <PageQueryState
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRetry={refetch}
        skeleton="cards"
      >
        {gaps.length === 0 ? (
          <EmptyState
            icon={Target}
            title="Insufficient analytics data"
            message="Skill gap analysis requires enrolled students with tagged skills and open industry opportunities."
          />
        ) : (
          <>
            <div className="grid grid-4 mb-6">
              <div className="stat-card">
                <div className="stat-card-icon" style={{ background: 'var(--primary-50)', color: 'var(--primary-600)' }}>
                  <Users size={22} />
                </div>
                <div className="stat-card-value">{dashboard?.totalStudents ?? 0}</div>
                <div className="stat-card-label">College Students</div>
              </div>
              <div className="stat-card">
                <div className="stat-card-icon" style={{ background: 'var(--secondary-50)', color: 'var(--secondary-600)' }}>
                  <Briefcase size={22} />
                </div>
                <div className="stat-card-value">{dashboard?.totalOpenOpportunities ?? 0}</div>
                <div className="stat-card-label">Open Opportunities</div>
              </div>
              <div className="stat-card">
                <div className="stat-card-icon" style={{ background: 'var(--error-50)', color: 'var(--error-600)' }}>
                  <AlertTriangle size={22} />
                </div>
                <div className="stat-card-value">{highGaps.length}</div>
                <div className="stat-card-label">High Severity Gaps</div>
              </div>
              <div className="stat-card">
                <div className="stat-card-icon" style={{ background: 'var(--warning-50)', color: 'var(--warning-600)' }}>
                  <Target size={22} />
                </div>
                <div className="stat-card-value">{moderateGaps.length}</div>
                <div className="stat-card-label">Moderate Gaps</div>
              </div>
            </div>

            <Card className="mb-6">
              <CardBody>
                <h3 className="card-title mb-5">Industry Demand % vs Student Availability %</h3>
                <div style={{ width: '100%', height: 340 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                      <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12, fill: '#475569' }} />
                      <Tooltip formatter={(val) => `${val}%`} />
                      <Legend />
                      <Bar dataKey="demand" name="Industry Demand %" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="availability" name="Student Availability %" fill="#10B981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardBody>
            </Card>

            {highGaps.length > 0 && (
              <Card className="mb-6">
                <CardBody>
                  <div className="flex items-center gap-2 mb-3">
                    <Lightbulb size={18} className="text-amber-600" />
                    <h3 className="card-title">Institutional Training Focus Areas</h3>
                  </div>
                  <p className="text-sm text-slate-600 mb-4">
                    The skills below have a net deficit of 30% or higher between employer demand and current campus coverage. Consider targeted bootcamps, workshops, or elective modules:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {highGaps.slice(0, 8).map((g) => (
                      <Badge key={g.skillId || g.skillName} variant="error">
                        {g.skillName} (Gap: +{Number(g.gapPercent).toFixed(1)}%)
                      </Badge>
                    ))}
                  </div>
                </CardBody>
              </Card>
            )}

            <Card>
              <CardBody>
                <h3 className="card-title mb-4">Skill Gap Classification Matrix</h3>
                <div className="overflow-x-auto">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Skill</th>
                        <th>Category</th>
                        <th>Demand %</th>
                        <th>Availability %</th>
                        <th>Net Gap %</th>
                        <th>Severity Band</th>
                      </tr>
                    </thead>
                    <tbody>
                      {gaps.map((g) => {
                        const sevMeta = getGapSeverityMeta(g.severity);
                        const gapNum = Number(g.gapPercent);
                        return (
                          <tr key={g.skillId || g.skillName}>
                            <td className="font-semibold text-slate-900">{g.skillName}</td>
                            <td>
                              <Badge variant="gray">{g.category || 'General'}</Badge>
                            </td>
                            <td className="font-medium text-blue-700">
                              {Number(g.demandPercent).toFixed(1)}%
                            </td>
                            <td className="font-medium text-emerald-700">
                              {Number(g.availabilityPercent).toFixed(1)}%
                            </td>
                            <td className="font-bold">
                              {gapNum > 0 ? `+${gapNum.toFixed(1)}%` : `${gapNum.toFixed(1)}%`}
                            </td>
                            <td>
                              <Badge variant={sevMeta.variant}>{sevMeta.label}</Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardBody>
            </Card>
          </>
        )}
      </PageQueryState>
    </div>
  );
}
