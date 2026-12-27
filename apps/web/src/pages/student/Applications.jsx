import { useState } from 'react';
import { FileText, Eye, GraduationCap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStudentApplications } from '@/hooks/useData';
import PageQueryState from '@/components/shared/PageQueryState';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import StatusStepper from '@/components/shared/StatusStepper';
import Pagination from '@/components/shared/Pagination';
import { formatDate, getApplicationStatusMeta } from '@/utils/formatters';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'APPLIED', label: 'Applied' },
  { value: 'UNDER_REVIEW', label: 'Under Review' },
  { value: 'SHORTLISTED', label: 'Shortlisted' },
  { value: 'INTERVIEW', label: 'Interview' },
  { value: 'SELECTED', label: 'Selected' },
  { value: 'REJECTED', label: 'Rejected' },
];

export default function Applications() {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(0);

  const { data: pageData, isLoading, isError, error, refetch } = useStudentApplications({
    status: statusFilter || undefined,
    page,
    size: 10,
  });

  const applications = pageData?.content || [];
  const pageInfo = pageData?.page;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-slate-900">My Applications</h1>
        <p className="text-sm text-slate-600 mt-1">
          Track recruitment pipeline progress and your match score snapshot at application time
        </p>
      </div>

      <div className="tabs mb-6">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.label}
            type="button"
            className={`tab ${statusFilter === f.value ? 'active' : ''}`}
            onClick={() => {
              setStatusFilter(f.value);
              setPage(0);
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      <PageQueryState
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRetry={refetch}
        skeleton="table"
      >
        {applications.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No applications found"
            message={
              statusFilter
                ? `You have no applications with status "${getApplicationStatusMeta(statusFilter).label}".`
                : 'You have not applied to any opportunities yet.'
            }
            action={
              <Button onClick={() => navigate('/student/opportunities')}>
                Explore Opportunities
              </Button>
            }
          />
        ) : (
          <>
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Opportunity</th>
                      <th>Company</th>
                      <th>Type</th>
                      <th>Applied On</th>
                      <th>Snapshot Match</th>
                      <th>Pipeline Progress</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.map((app) => {
                      const statusMeta = getApplicationStatusMeta(app.status);
                      const matchVal = Math.round(Number(app.matchPercentAtApply ?? 0));
                      return (
                        <tr key={app.id}>
                          <td className="font-semibold text-slate-900">{app.opportunityTitle}</td>
                          <td>{app.companyName}</td>
                          <td>
                            <Badge variant={app.opportunityType === 'INTERNSHIP' ? 'blue' : 'accent'}>
                              {app.opportunityType || 'INTERNSHIP'}
                            </Badge>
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
                            <div className="flex flex-col gap-1.5">
                              <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                              <StatusStepper status={app.status} />
                            </div>
                          </td>
                          <td>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                icon={Eye}
                                onClick={() => navigate(`/student/opportunities/${app.opportunityId}`)}
                              >
                                Opportunity
                              </Button>
                              {app.status === 'SELECTED' && (
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  icon={GraduationCap}
                                  onClick={() => navigate('/student/internships')}
                                >
                                  Outcome
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <Pagination pageInfo={pageInfo} onPageChange={setPage} />
          </>
        )}
      </PageQueryState>
    </div>
  );
}
