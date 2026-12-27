import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, MapPin, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { useRecommendations, useStudentProfile } from '@/hooks/useData';
import PageQueryState from '@/components/shared/PageQueryState';
import SkillBadge from '@/components/ui/SkillBadge';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import VerificationBadge from '@/components/shared/VerificationBadge';
import Pagination from '@/components/shared/Pagination';
import DisclaimerBanner from '@/components/shared/DisclaimerBanner';
import { formatCurrencyINR, formatDate } from '@/utils/formatters';

export default function Recommendations() {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const { data: pageData, isLoading, isError, error, refetch } = useRecommendations({ page, size: 10 });
  const { data: profile } = useStudentProfile();

  const recommended = pageData?.content || [];
  const pageInfo = pageData?.page;
  const studentSkillNames = new Set((profile?.skills || []).map((s) => s.name));

  return (
    <PageQueryState
      isLoading={isLoading}
      isError={isError}
      error={error}
      onRetry={refetch}
      skeleton="cards"
      isEmpty={!recommended.length}
      emptyProps={{
        icon: Sparkles,
        title: 'No recommendations available',
        message: 'Add technical skills to your profile to receive opportunities ranked by skill coverage.',
        action: (
          <Button variant="primary" onClick={() => navigate('/student/skills')}>
            Add Skills
          </Button>
        ),
      }}
    >
      <div>
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-slate-900">Recommended for Your Skill Profile</h1>
          <p className="text-sm text-slate-600 mt-1">
            Open opportunities you have not applied to yet, ordered by descending skill match coverage
          </p>
        </div>

        <DisclaimerBanner className="mb-6" />

        <div className="flex flex-col gap-4">
          {recommended.map((opp) => {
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
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600">
                        <Sparkles size={13} /> RANKED MATCH
                      </span>
                      {opp.companyVerificationStatus && (
                        <VerificationBadge status={opp.companyVerificationStatus} />
                      )}
                    </div>
                    <div className="opportunity-card-title mt-1">{opp.title}</div>
                    <div className="opportunity-card-company">{opp.companyName}</div>
                    <div className="opportunity-card-meta mt-2">
                      <span className="opportunity-card-meta-item">
                        <MapPin size={12} /> {opp.companyLocation || opp.mode || 'Remote'}
                      </span>
                      <span className="opportunity-card-meta-item">
                        <Clock size={12} /> Due {formatDate(opp.applicationDeadline)}
                      </span>
                      <Badge variant={opp.type === 'INTERNSHIP' ? 'blue' : 'accent'}>{opp.type}</Badge>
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
                  <span className="text-xs font-semibold text-slate-700">
                    {formatCurrencyINR(opp.stipendAmount)}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/student/opportunities/${opp.id}`)}
                    >
                      View Details
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      iconRight={ArrowRight}
                      onClick={() => navigate(`/student/opportunities/${opp.id}`)}
                    >
                      Review & Apply
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <Pagination pageInfo={pageInfo} onPageChange={setPage} />
      </div>
    </PageQueryState>
  );
}
