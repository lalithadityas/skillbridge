import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Clock, Search, CheckCircle2, AlertCircle } from 'lucide-react';
import { useOpportunities, useStudentProfile } from '@/hooks/useData';
import PageQueryState from '@/components/shared/PageQueryState';
import SearchBar from '@/components/ui/SearchBar';
import FilterDropdown from '@/components/ui/FilterDropdown';
import SkillBadge from '@/components/ui/SkillBadge';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import VerificationBadge from '@/components/shared/VerificationBadge';
import Pagination from '@/components/shared/Pagination';
import DisclaimerBanner from '@/components/shared/DisclaimerBanner';
import { OPPORTUNITY_MODES, OPPORTUNITY_TYPES } from '@/utils/constants';
import { formatCurrencyINR, formatDate } from '@/utils/formatters';

export default function Opportunities() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [modeFilter, setModeFilter] = useState('');
  const [page, setPage] = useState(0);

  const opportunitiesQuery = useOpportunities({
    search: search.trim() || undefined,
    type: typeFilter || undefined,
    mode: modeFilter || undefined,
    page,
    size: 10,
  });
  const profileQuery = useStudentProfile();

  const pageData = opportunitiesQuery.data;
  const opportunities = pageData?.content || [];
  const pageInfo = pageData?.page;
  const studentSkillNames = new Set((profileQuery.data?.skills || []).map((s) => s.name));

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-slate-900">Explore Opportunities</h1>
        <p className="text-sm text-slate-600 mt-1">
          Browse open internships and placements with live skill coverage and eligibility checks
        </p>
      </div>

      <DisclaimerBanner className="mb-6" />

      <div className="flex flex-col gap-4 mb-6">
        <SearchBar
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(0);
          }}
          placeholder="Search by role title, description, or company..."
        />
        <div className="flex flex-wrap items-center gap-3">
          <FilterDropdown
            label={typeFilter ? `Type: ${typeFilter}` : 'All Types'}
            options={[{ value: '', label: 'All Types' }, ...OPPORTUNITY_TYPES]}
            value={typeFilter}
            onChange={(v) => {
              setTypeFilter(v);
              setPage(0);
            }}
          />
          <FilterDropdown
            label={modeFilter ? `Mode: ${modeFilter}` : 'All Modes'}
            options={[{ value: '', label: 'All Modes' }, ...OPPORTUNITY_MODES]}
            value={modeFilter}
            onChange={(v) => {
              setModeFilter(v);
              setPage(0);
            }}
          />
          {(search || typeFilter || modeFilter) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch('');
                setTypeFilter('');
                setModeFilter('');
                setPage(0);
              }}
            >
              Reset Filters
            </Button>
          )}
        </div>
      </div>

      <PageQueryState
        isLoading={opportunitiesQuery.isLoading}
        isError={opportunitiesQuery.isError}
        error={opportunitiesQuery.error}
        onRetry={opportunitiesQuery.refetch}
        skeleton="cards"
        isEmpty={!opportunities.length}
        emptyProps={{
          icon: Search,
          title: 'No opportunities found',
          message: 'Try adjusting your search keywords or filter criteria.',
        }}
      >
        <div className="grid grid-2">
          {opportunities.map((opp) => {
            const matchPct = Math.round(Number(opp.matchPercent ?? 0));
            const reqSkills = opp.requiredSkills || [];
            const matchedCount = reqSkills.filter((s) => studentSkillNames.has(s.name)).length;

            return (
              <div key={opp.id} className="opportunity-card">
                <div className="opportunity-card-header">
                  <div className="opportunity-logo">
                    {(opp.companyName || 'C').charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="opportunity-card-title">{opp.title}</span>
                      {opp.companyVerificationStatus && (
                        <VerificationBadge status={opp.companyVerificationStatus} />
                      )}
                    </div>
                    <div className="opportunity-card-company">{opp.companyName}</div>
                    <div className="opportunity-card-meta mt-2">
                      <span className="opportunity-card-meta-item">
                        <MapPin size={12} /> {opp.companyLocation || opp.mode || 'Remote'}
                      </span>
                      <span className="opportunity-card-meta-item">
                        <Clock size={12} /> Due {formatDate(opp.applicationDeadline)}
                      </span>
                      <Badge variant={opp.type === 'INTERNSHIP' ? 'blue' : 'accent'}>
                        {opp.type}
                      </Badge>
                      {opp.mode && <Badge variant="gray">{opp.mode}</Badge>}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span
                      className={`match-percentage-value ${
                        matchPct >= 75 ? 'match-high' : matchPct >= 50 ? 'match-medium' : 'match-low'
                      }`}
                    >
                      {matchPct}%
                    </span>
                    <div className="text-xs text-slate-500">
                      {matchedCount}/{reqSkills.length} skills
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {reqSkills.slice(0, 6).map((s) => (
                    <SkillBadge
                      key={s.id || s.name}
                      skill={s.name}
                      variant={studentSkillNames.has(s.name) ? 'matched' : 'missing'}
                    />
                  ))}
                </div>

                <div className="opportunity-card-footer">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-slate-700">
                      {formatCurrencyINR(opp.stipendAmount)}
                    </span>
                    {opp.isEligible === true ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 size={13} /> Eligible
                      </span>
                    ) : opp.isEligible === false ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                        <AlertCircle size={13} /> Ineligible
                      </span>
                    ) : null}
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => navigate(`/student/opportunities/${opp.id}`)}
                  >
                    View Details
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        <Pagination pageInfo={pageInfo} onPageChange={setPage} />
      </PageQueryState>
    </div>
  );
}
