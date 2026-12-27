import { useState, useMemo } from 'react';
import { Award, BarChart3 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useSkillAvailability, useDepartments } from '@/hooks/useData';
import PageQueryState from '@/components/shared/PageQueryState';
import DisclaimerBanner from '@/components/shared/DisclaimerBanner';
import Card, { CardBody } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import FilterDropdown from '@/components/ui/FilterDropdown';
import EmptyState from '@/components/ui/EmptyState';

export default function SkillStatistics() {
  const [departmentId, setDepartmentId] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const { data: availability = [], isLoading, isError, error, refetch } = useSkillAvailability({
    departmentId: departmentId || undefined,
  });
  const { data: departments = [] } = useDepartments();

  const categories = useMemo(
    () => [...new Set(availability.map((s) => s.category || 'General'))],
    [availability],
  );

  const filtered = useMemo(() => {
    const list = categoryFilter
      ? availability.filter((s) => (s.category || 'General') === categoryFilter)
      : availability;
    return [...list].sort((a, b) => Number(b.availabilityPercent) - Number(a.availabilityPercent));
  }, [availability, categoryFilter]);

  const chartData = filtered.slice(0, 12).map((s) => ({
    name: s.skillName,
    availability: Number(Number(s.availabilityPercent).toFixed(1)),
    students: s.studentCount,
  }));

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Student Skill Availability</h1>
          <p className="text-sm text-slate-600 mt-1">
            Percentage of enrolled students in your college listing each canonical skill
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <FilterDropdown
            label="Department"
            options={[
              { value: '', label: 'All Departments' },
              ...departments.map((d) => ({ value: String(d.id), label: `${d.code} — ${d.name}` })),
            ]}
            value={departmentId}
            onChange={setDepartmentId}
          />
          <FilterDropdown
            label="Category"
            options={[
              { value: '', label: 'All Categories' },
              ...categories.map((c) => ({ value: c, label: c })),
            ]}
            value={categoryFilter}
            onChange={setCategoryFilter}
          />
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
        {filtered.length === 0 ? (
          <EmptyState
            icon={Award}
            title="Insufficient skill availability data"
            message="Availability metrics will populate as enrolled students add skills to their profiles."
          />
        ) : (
          <>
            <div className="grid grid-3 mb-6">
              <div className="stat-card">
                <div className="stat-card-icon" style={{ background: 'var(--primary-50)', color: 'var(--primary-600)' }}>
                  <Award size={22} />
                </div>
                <div className="stat-card-value">{filtered.length}</div>
                <div className="stat-card-label">Skills Present Across Cohort</div>
              </div>
              <div className="stat-card">
                <div className="stat-card-icon" style={{ background: 'var(--success-50)', color: 'var(--success-600)' }}>
                  <BarChart3 size={22} />
                </div>
                <div className="stat-card-value">{filtered[0]?.skillName || '—'}</div>
                <div className="stat-card-label">Most Widely Available Skill</div>
              </div>
              <div className="stat-card">
                <div className="stat-card-icon" style={{ background: 'var(--accent-50)', color: 'var(--accent-600)' }}>
                  <BarChart3 size={22} />
                </div>
                <div className="stat-card-value">
                  {filtered[0] ? `${Number(filtered[0].availabilityPercent).toFixed(1)}%` : '0%'}
                </div>
                <div className="stat-card-label">Peak Student Coverage</div>
              </div>
            </div>

            <Card className="mb-6">
              <CardBody>
                <h3 className="card-title mb-5">Top Skills by Student Availability (%)</h3>
                <div style={{ width: '100%', height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                      <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12, fill: '#475569' }} />
                      <Tooltip formatter={(val) => `${val}%`} />
                      <Bar dataKey="availability" name="Student Availability %" fill="#10B981" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <h3 className="card-title mb-4">Availability Breakdown Table</h3>
                <div className="overflow-x-auto">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Skill Name</th>
                        <th>Category</th>
                        <th>Students With Skill</th>
                        <th>Availability %</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((s) => (
                        <tr key={s.skillId || s.skillName}>
                          <td className="font-semibold text-slate-900">{s.skillName}</td>
                          <td>
                            <Badge variant="gray">{s.category || 'General'}</Badge>
                          </td>
                          <td>{s.studentCount}</td>
                          <td className="font-bold text-emerald-700">
                            {Number(s.availabilityPercent).toFixed(1)}%
                          </td>
                        </tr>
                      ))}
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
