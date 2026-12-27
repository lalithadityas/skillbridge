import { useState, useMemo } from 'react';
import { TrendingUp, Briefcase } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useIndustryDemand } from '@/hooks/useData';
import PageQueryState from '@/components/shared/PageQueryState';
import Card, { CardBody } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';

export default function IndustryDemand() {
  const [opportunityType, setOpportunityType] = useState('');

  const { data: demand = [], isLoading, isError, error, refetch } = useIndustryDemand({
    type: opportunityType || undefined,
  });

  const sorted = useMemo(
    () => [...demand].sort((a, b) => Number(b.demandPercent) - Number(a.demandPercent)),
    [demand],
  );

  const chartData = sorted.slice(0, 12).map((s) => ({
    name: s.skillName,
    demand: Number(Number(s.demandPercent).toFixed(1)),
    postings: s.opportunityCount,
  }));

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Industry Skill Demand</h1>
          <p className="text-sm text-slate-600 mt-1">
            Platform-wide employer skill requirements aggregated across open opportunities
          </p>
        </div>

        <div className="tabs">
          {[
            { value: '', label: 'All Opportunities' },
            { value: 'INTERNSHIP', label: 'Internships' },
            { value: 'PLACEMENT', label: 'Placements' },
          ].map((t) => (
            <button
              key={t.label}
              type="button"
              className={`tab ${opportunityType === t.value ? 'active' : ''}`}
              onClick={() => setOpportunityType(t.value)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <PageQueryState
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRetry={refetch}
        skeleton="cards"
      >
        {sorted.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No open opportunity demand data"
            message="Industry demand analytics will populate as employers publish open opportunities."
          />
        ) : (
          <>
            <Card className="mb-6">
              <CardBody>
                <div className="flex items-center gap-2 mb-5">
                  <TrendingUp size={18} className="text-indigo-600" />
                  <h3 className="card-title">Top In-Demand Skills (% of Open Postings)</h3>
                </div>
                <div style={{ width: '100%', height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                      <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12, fill: '#475569' }} />
                      <Tooltip formatter={(val) => `${val}%`} />
                      <Bar dataKey="demand" name="Industry Demand %" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <h3 className="card-title mb-4">Skill Demand Breakdown</h3>
                <div className="overflow-x-auto">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Skill Name</th>
                        <th>Category</th>
                        <th>Open Postings Requiring</th>
                        <th>Demand %</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sorted.map((s) => (
                        <tr key={s.skillId || s.skillName}>
                          <td className="font-semibold text-slate-900">{s.skillName}</td>
                          <td>
                            <Badge variant="gray">{s.category || 'General'}</Badge>
                          </td>
                          <td>{s.opportunityCount}</td>
                          <td className="font-bold text-blue-700">
                            {Number(s.demandPercent).toFixed(1)}%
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
