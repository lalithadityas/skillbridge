import { useState, useMemo } from 'react';
import { ClipboardList, Eye, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCompanyAllApplications } from '@/hooks/useData';
import PageQueryState from '@/components/shared/PageQueryState';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import { formatDate, getApplicationStatusMeta } from '@/utils/formatters';

const STAGE_TABS = [
  { value: '', label: 'All' },
  { value: 'APPLIED', label: 'Applied' },
  { value: 'UNDER_REVIEW', label: 'Under Review' },
  { value: 'SHORTLISTED', label: 'Shortlisted' },
  { value: 'INTERVIEW', label: 'Interview' },
  { value: 'SELECTED', label: 'Selected' },
  { value: 'REJECTED', label: 'Rejected' },
];

export default function CompanyApplications() {
  const navigate = useNavigate();
  const { data: applications = [], isLoading, isError, error, refetch } = useCompanyAllApplications();
  const [stageFilter, setStageFilter] = useState('');

  const filtered = useMemo(() => {
    if (!stageFilter) return applications;
    return applications.filter((a) => a.status === stageFilter);
  }, [applications, stageFilter]);

  return (
    <PageQueryState isLoading={isLoading} isError={isError} error={error} onRetry={refetch} skeleton="table">
      <div>
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-slate-900">All Candidate Applications</h1>
          <p className="text-sm text-slate-600 mt-1">
            Review applications across your postings and jump into any opportunity&apos;s recruitment pipeline
          </p>
        </div>

        <div className="tabs mb-6">
          {STAGE_TABS.map((f) => (
            <button
              key={f.label}
              type="button"
              className={`tab ${stageFilter === f.value ? 'active' : ''}`}
              onClick={() => setStageFilter(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No applications found"
            message={
              stageFilter
                ? `No applications in "${getApplicationStatusMeta(stageFilter).label}" stage.`
                : 'Applications submitted by students will appear here.'
            }
          />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Candidate</th>
                    <th>Opportunity</th>
                    <th>Department & CGPA</th>
                    <th>Applied On</th>
                    <th>Match %</th>
                    <th>Stage</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((app) => {
                    const statusMeta = getApplicationStatusMeta(app.status);
                    const matchVal = Math.round(Number(app.matchPercentAtApply ?? 0));
                    return (
                      <tr key={app.applicationId}>
                        <td className="font-semibold text-slate-900">{app.studentName}</td>
                        <td>{app.opportunityTitle}</td>
                        <td>
                          {app.departmentName || '—'}
                          {app.cgpa != null ? ` • ${app.cgpa}` : ''}
                        </td>
                        <td>{formatDate(app.appliedAt)}</td>
                        <td>
                          <span
                            className={`match-percentage-value text-sm ${
                              matchVal >= 75 ? 'match-high' : matchVal >= 50 ? 'match-medium' : 'match-low'
                            }`}
                          >
                            {matchVal}%
                          </span>
                        </td>
                        <td>
                          <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              icon={Eye}
                              onClick={() => navigate(`/company/candidates/${app.studentProfileId}`)}
                            >
                              Profile
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              iconRight={ArrowRight}
                              onClick={() => navigate(`/company/opportunities/${app.opportunityId}/applicants`)}
                            >
                              Pipeline
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </PageQueryState>
  );
}
