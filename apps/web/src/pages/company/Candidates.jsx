import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Eye, Search, ArrowRight } from 'lucide-react';
import { useCompanyAllApplications } from '@/hooks/useData';
import PageQueryState from '@/components/shared/PageQueryState';
import SearchBar from '@/components/ui/SearchBar';
import FilterDropdown from '@/components/ui/FilterDropdown';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import { formatDate, getApplicationStatusMeta } from '@/utils/formatters';

export default function Candidates() {
  const navigate = useNavigate();
  const { data: applicants = [], isLoading, isError, error, refetch } = useCompanyAllApplications();

  const [search, setSearch] = useState('');
  const [matchFilter, setMatchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filtered = useMemo(() => {
    return applicants.filter((c) => {
      const term = search.trim().toLowerCase();
      if (
        term &&
        !`${c.studentName} ${c.departmentName} ${c.opportunityTitle}`.toLowerCase().includes(term)
      ) {
        return false;
      }
      const matchVal = Number(c.matchPercentAtApply ?? 0);
      if (matchFilter === 'high' && matchVal < 75) return false;
      if (matchFilter === 'medium' && (matchVal < 50 || matchVal >= 75)) return false;
      if (matchFilter === 'low' && matchVal >= 50) return false;
      if (statusFilter && c.status !== statusFilter) return false;
      return true;
    });
  }, [applicants, search, matchFilter, statusFilter]);

  return (
    <PageQueryState
      isLoading={isLoading}
      isError={isError}
      error={error}
      onRetry={refetch}
      skeleton="cards"
      isEmpty={!applicants.length}
      emptyProps={{
        icon: Users,
        title: 'No applicants yet',
        message: 'Candidates will appear here when eligible students apply to your posted opportunities.',
      }}
    >
      <div>
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-slate-900">Applicants Directory</h1>
          <p className="text-sm text-slate-600 mt-1">
            Review applicants across all your opportunities, ranked by skill match coverage
          </p>
        </div>

        <div className="flex flex-col gap-4 mb-6">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by candidate name, department, or opportunity..."
          />
          <div className="flex flex-wrap gap-3">
            <FilterDropdown
              label="Match %"
              options={[
                { value: '', label: 'All Match Scores' },
                { value: 'high', label: 'High (75%+)' },
                { value: 'medium', label: 'Moderate (50–74%)' },
                { value: 'low', label: 'Low (<50%)' },
              ]}
              value={matchFilter}
              onChange={setMatchFilter}
            />
            <FilterDropdown
              label="Stage"
              options={[
                { value: '', label: 'All Stages' },
                { value: 'APPLIED', label: 'Applied' },
                { value: 'UNDER_REVIEW', label: 'Under Review' },
                { value: 'SHORTLISTED', label: 'Shortlisted' },
                { value: 'INTERVIEW', label: 'Interview' },
                { value: 'SELECTED', label: 'Selected' },
                { value: 'REJECTED', label: 'Rejected' },
              ]}
              value={statusFilter}
              onChange={setStatusFilter}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={Search} title="No matching candidates" message="Try adjusting your search or filter criteria." />
        ) : (
          <div className="grid grid-2">
            {filtered.map((c) => {
              const statusMeta = getApplicationStatusMeta(c.status);
              const matchVal = Math.round(Number(c.matchPercentAtApply ?? 0));
              const initials = (c.studentName || 'C')
                .split(' ')
                .filter(Boolean)
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();

              return (
                <div key={c.applicationId} className="card p-6 flex flex-col justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="avatar avatar-lg">{initials}</div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-bold text-slate-900 truncate">{c.studentName}</h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Applied for: <strong>{c.opportunityTitle}</strong>
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {[
                          c.departmentName,
                          c.yearOfStudy ? `Year ${c.yearOfStudy}` : null,
                          c.cgpa != null ? `CGPA ${c.cgpa}` : null,
                        ]
                          .filter(Boolean)
                          .join(' • ')}
                      </p>
                      <div className="mt-2 flex items-center gap-2 flex-wrap">
                        <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                        <span className="text-xs text-slate-400">Applied {formatDate(c.appliedAt)}</span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span
                        className={`match-percentage-value ${
                          matchVal >= 75 ? 'match-high' : matchVal >= 50 ? 'match-medium' : 'match-low'
                        }`}
                      >
                        {matchVal}%
                      </span>
                      <div className="text-xs text-slate-500">Match</div>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-3 border-t border-slate-100 flex-wrap">
                    <Button
                      variant="outline"
                      size="sm"
                      icon={Eye}
                      onClick={() => navigate(`/company/candidates/${c.studentProfileId}`)}
                    >
                      View Profile
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      iconRight={ArrowRight}
                      onClick={() => navigate(`/company/opportunities/${c.opportunityId}/applicants`)}
                    >
                      Manage Pipeline
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </PageQueryState>
  );
}
