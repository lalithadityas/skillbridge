import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Award,
  FileText,
  ArrowRight,
  MapPin,
  Clock,
  GraduationCap,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import {
  useStudentProfile,
  useRecommendations,
  useStudentApplications,
  useStudentInternships,
} from '@/hooks/useData';
import PageQueryState from '@/components/shared/PageQueryState';
import MatchScore from '@/components/ui/MatchScore';
import SkillBadge from '@/components/ui/SkillBadge';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import StatusStepper from '@/components/shared/StatusStepper';
import VerificationBadge from '@/components/shared/VerificationBadge';
import DisclaimerBanner from '@/components/shared/DisclaimerBanner';
import { formatCurrencyINR, formatDate, getApplicationStatusMeta } from '@/utils/formatters';

export default function StudentDashboard() {
  const navigate = useNavigate();
  const profileQuery = useStudentProfile();
  const recommendationsQuery = useRecommendations({ page: 0, size: 3 });
  const applicationsQuery = useStudentApplications({ page: 0, size: 3 });
  const internshipsQuery = useStudentInternships();

  const isLoading =
    profileQuery.isLoading ||
    recommendationsQuery.isLoading ||
    applicationsQuery.isLoading ||
    internshipsQuery.isLoading;

  const isError =
    profileQuery.isError ||
    recommendationsQuery.isError ||
    applicationsQuery.isError ||
    internshipsQuery.isError;

  const error =
    profileQuery.error ||
    recommendationsQuery.error ||
    applicationsQuery.error ||
    internshipsQuery.error;

  const refetch = () => {
    profileQuery.refetch();
    recommendationsQuery.refetch();
    applicationsQuery.refetch();
    internshipsQuery.refetch();
  };

  const profile = profileQuery.data;
  const recommended = recommendationsQuery.data?.content || [];
  const applicationsPage = applicationsQuery.data;
  const applications = applicationsPage?.content || [];
  const totalApplications = applicationsPage?.page?.totalElements ?? applications.length;
  const internships = internshipsQuery.data || [];

  const firstName = profile?.firstName || profile?.name?.split(' ')[0] || 'Student';
  const skillNames = new Set((profile?.skills || []).map((s) => s.name));
  const shortlistedCount = applications.filter((a) =>
    ['SHORTLISTED', 'INTERVIEW'].includes(String(a.status).toUpperCase()),
  ).length;

  const stats = [
    {
      label: 'Profile Skills',
      value: profile?.skills?.length || 0,
      icon: Award,
      color: '#C46238',
      bg: '#FDECE3',
    },
    {
      label: 'Submitted Applications',
      value: totalApplications,
      icon: FileText,
      color: '#4A5474',
      bg: '#ECEEF5',
    },
    {
      label: 'Shortlisted / Interview',
      value: shortlistedCount,
      icon: Briefcase,
      color: '#C46238',
      bg: '#FDF3EC',
    },
    {
      label: 'Confirmed Outcomes',
      value: internships.length,
      icon: GraduationCap,
      color: '#4A5474',
      bg: '#E8ECF4',
    },
  ];

  const missingProfileItems = [];
  if ((profile?.skills?.length || 0) === 0) missingProfileItems.push('Add technical skills');
  if (!profile?.hasResume) missingProfileItems.push('Upload your resume');
  if (!profile?.departmentId || !profile?.cgpa) {
    missingProfileItems.push('Complete department & CGPA');
  }
  if ((profile?.projects?.length || 0) === 0) missingProfileItems.push('Add portfolio projects');

  return (
    <PageQueryState
      isLoading={isLoading}
      isError={isError}
      error={error}
      onRetry={refetch}
      skeleton="cards"
    >
      <div>
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-[#1E2638]">
              Welcome back, {firstName}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {[profile?.departmentName, profile?.collegeName].filter(Boolean).join(' • ') ||
                'Track your skills, matching opportunities, and applications'}
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" size="sm" onClick={() => navigate('/student/skills')}>
              Manage Skills
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/student/opportunities')}
            >
              Explore Opportunities
            </Button>
          </div>
        </div>

        {missingProfileItems.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#F8BE9F] bg-[#FDECE3] p-4">
            <div className="flex items-start gap-3">
              <AlertCircle size={20} className="mt-0.5 flex-shrink-0 text-[#C46238]" />
              <div>
                <div className="text-sm font-semibold text-[#1E2638]">
                  Profile Completeness: {profile?.profileCompletion ?? 20}%
                </div>
                <p className="mt-0.5 text-xs text-slate-700">
                  Recommended next steps: {missingProfileItems.join(' · ')}
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate('/student/profile')}>
              Complete Profile
            </Button>
          </div>
        )}

        <div className="grid grid-4 mb-8">
          {stats.map((s) => (
            <div key={s.label} className="stat-card">
              <div className="stat-card-icon" style={{ background: s.bg, color: s.color }}>
                <s.icon size={20} />
              </div>
              <div className="stat-card-value">{s.value}</div>
              <div className="stat-card-label">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="section-header">
              <div>
                <h2 className="section-title text-xl text-[#1E2638]">
                  Top Recommended Opportunities
                </h2>
                <p className="section-subtitle">
                  Ranked by skill coverage against your profile
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/student/recommendations')}
                iconRight={ArrowRight}
              >
                View All
              </Button>
            </div>

            {recommended.length === 0 ? (
              <EmptyState
                icon={Sparkles}
                title="No recommendations yet"
                message="Add technical skills to your profile to see opportunities ranked by match coverage."
                action={
                  <Button variant="primary" size="sm" onClick={() => navigate('/student/skills')}>
                    Add Skills
                  </Button>
                }
              />
            ) : (
              <div className="flex flex-col gap-4">
                {recommended.map((opp) => {
                  const matchPct = Math.round(Number(opp.matchPercent ?? 0));
                  const reqSkills = opp.requiredSkills || [];
                  return (
                    <div key={opp.id} className="opportunity-card">
                      <div className="opportunity-card-header">
                        <div
                          className="opportunity-logo"
                          style={{ background: '#4A5474', color: '#FFFFFF' }}
                        >
                          {(opp.companyName || 'C').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="opportunity-card-title text-[#1E2638]">
                              {opp.title}
                            </span>
                            {opp.companyVerificationStatus === 'VERIFIED' && (
                              <VerificationBadge status="VERIFIED" />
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
                            {opp.isEligible === true ? (
                              <Badge variant="success">Eligible</Badge>
                            ) : opp.isEligible === false ? (
                              <Badge variant="warning">Ineligible</Badge>
                            ) : null}
                          </div>
                        </div>
                        <div className="match-percentage">
                          <span
                            className={`match-percentage-value ${
                              matchPct >= 75
                                ? 'match-high'
                                : matchPct >= 50
                                ? 'match-medium'
                                : 'match-low'
                            }`}
                          >
                            {matchPct}%
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {reqSkills.slice(0, 6).map((s) => (
                          <SkillBadge
                            key={s.id || s.name}
                            skill={s.name}
                            variant={skillNames.has(s.name) ? 'matched' : 'missing'}
                          />
                        ))}
                      </div>

                      <div className="opportunity-card-footer">
                        <span className="text-xs font-medium text-slate-600">
                          {formatCurrencyINR(opp.stipendAmount)}
                        </span>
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
            )}
          </div>

          <div>
            <div className="card border-[#eceef2] bg-white p-6 text-center">
              <h3 className="mb-4 text-lg font-bold text-[#1E2638]">Top Match Snapshot</h3>
              <div className="mb-4 flex justify-center">
                <MatchScore
                  percentage={recommended[0]?.matchPercent ?? 0}
                  size={140}
                  label="Match"
                />
              </div>
              {recommended[0] ? (
                <p className="mb-4 text-xs text-slate-600">
                  Top match: <strong className="text-[#1E2638]">{recommended[0].title}</strong> at{' '}
                  {recommended[0].companyName}
                </p>
              ) : (
                <p className="mb-4 text-xs text-slate-500">
                  Tag skills to compute match scores against open postings.
                </p>
              )}
              <DisclaimerBanner className="text-left !border-[#F8BE9F]/60 !bg-[#FDECE3]/60 !text-[#1E2638]" />
            </div>
          </div>
        </div>

        <div>
          <div className="section-header">
            <div>
              <h2 className="section-title text-xl text-[#1E2638]">Recent Applications</h2>
              <p className="section-subtitle">Latest recruitment pipeline updates</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/student/applications')}
              iconRight={ArrowRight}
            >
              View All
            </Button>
          </div>

          {applications.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No applications submitted yet"
              message="Browse open internships and placements to submit your first application."
              action={
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate('/student/opportunities')}
                >
                  Browse Opportunities
                </Button>
              }
            />
          ) : (
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Opportunity</th>
                      <th>Company</th>
                      <th>Applied On</th>
                      <th>Match at Apply</th>
                      <th>Pipeline Stage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.map((app) => {
                      const statusMeta = getApplicationStatusMeta(app.status);
                      return (
                        <tr key={app.id}>
                          <td className="font-semibold text-[#1E2638]">{app.opportunityTitle}</td>
                          <td>{app.companyName}</td>
                          <td>{formatDate(app.appliedAt)}</td>
                          <td className="font-semibold text-[#4A5474]">
                            {Math.round(Number(app.matchPercentAtApply ?? 0))}%
                          </td>
                          <td>
                            <div className="flex flex-col gap-1.5">
                              <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                              <StatusStepper status={app.status} />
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
      </div>
    </PageQueryState>
  );
}
