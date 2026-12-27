import { useNavigate } from 'react-router-dom';
import { Users, FileText, Award, AlertTriangle, ArrowRight, PieChart, Target } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import {
  useCollegeProfile,
  usePlacementFunnel,
  useCollegeSkillGaps,
} from '@/hooks/useData';
import PageQueryState from '@/components/shared/PageQueryState';
import VerificationBadge from '@/components/shared/VerificationBadge';
import DisclaimerBanner from '@/components/shared/DisclaimerBanner';
import Card, { CardBody } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { getGapSeverityMeta } from '@/utils/formatters';

export default function CollegeDashboard() {
  const navigate = useNavigate();
  const profileQuery = useCollegeProfile();
  const funnelQuery = usePlacementFunnel();
  const gapsQuery = useCollegeSkillGaps();

  const isLoading = profileQuery.isLoading || funnelQuery.isLoading || gapsQuery.isLoading;
  const isError = profileQuery.isError || funnelQuery.isError || gapsQuery.isError;
  const error = profileQuery.error || funnelQuery.error || gapsQuery.error;

  const refetch = () => {
    profileQuery.refetch();
    funnelQuery.refetch();
    gapsQuery.refetch();
  };

  const profile = profileQuery.data;
  const funnel = funnelQuery.data;
  const gapDashboard = gapsQuery.data;
  const gaps = gapDashboard?.gaps || [];
  const highGaps = gaps.filter((g) => g.severity === 'HIGH');

  const funnelChartData = [
    { stage: 'Applied', count: funnel?.applied ?? 0 },
    { stage: 'Review', count: funnel?.underReview ?? 0 },
    { stage: 'Shortlisted', count: funnel?.shortlisted ?? 0 },
    { stage: 'Interview', count: funnel?.interview ?? 0 },
    { stage: 'Selected', count: funnel?.selected ?? 0 },
    { stage: 'Rejected', count: funnel?.rejected ?? 0 },
  ];

  const stats = [
    {
      label: 'Enrolled Students',
      value: gapDashboard?.totalStudents ?? 0,
      icon: Users,
      color: '#C46238',
      bg: '#FDECE3',
    },
    {
      label: 'Total Applications',
      value: funnel?.totalApplications ?? 0,
      icon: FileText,
      color: '#4A5474',
      bg: '#ECEEF5',
    },
    {
      label: 'Offers / Selections',
      value: funnel?.selected ?? 0,
      icon: Award,
      color: '#4A5474',
      bg: '#E8ECF4',
    },
    {
      label: 'High Skill Gaps (>=30%)',
      value: highGaps.length,
      icon: AlertTriangle,
      color: '#C46238',
      bg: '#FDF3EC',
    },
  ];

  return (
    <PageQueryState
      isLoading={isLoading}
      isError={isError}
      error={error}
      onRetry={refetch}
      skeleton="cards"
    >
      <div>
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-extrabold text-[#1E2638]">
                {profile?.name || 'College Placement Dashboard'}
              </h1>
              {profile?.verificationStatus && (
                <VerificationBadge status={profile.verificationStatus} />
              )}
            </div>
            <p className="mt-1 text-sm text-slate-600">
              {profile?.address ||
                'Institutional overview of student skills, industry demand, and recruitment funnel'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" size="sm" onClick={() => navigate('/college/students')}>
              Student Roster
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/college/analytics/skill-gap')}
            >
              Skill Gap Analysis
            </Button>
          </div>
        </div>

        <DisclaimerBanner className="mb-6 !border-[#F8BE9F]/60 !bg-[#FDECE3]/65 !text-[#1E2638]" />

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

        <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardBody>
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <PieChart size={18} className="text-[#4A5474]" />
                  <h3 className="card-title text-[#1E2638]">Placement Funnel Snapshot</h3>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  iconRight={ArrowRight}
                  onClick={() => navigate('/college/analytics/funnel')}
                >
                  Full Funnel
                </Button>
              </div>
              <div style={{ width: '100%', height: 250 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={funnelChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8ECF2" vertical={false} />
                    <XAxis
                      dataKey="stage"
                      tick={{ fontSize: 12, fill: '#4E596E' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 12, fill: '#4E596E' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip />
                    <Bar dataKey="count" fill="#4A5474" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Target size={18} className="text-[#C46238]" />
                  <h3 className="card-title text-[#1E2638]">Priority Institutional Skill Gaps</h3>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  iconRight={ArrowRight}
                  onClick={() => navigate('/college/analytics/skill-gap')}
                >
                  Full Matrix
                </Button>
              </div>

              {gaps.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  Skill gap metrics will appear once students and open opportunities are present.
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {gaps.slice(0, 5).map((g) => {
                    const sevMeta = getGapSeverityMeta(g.severity);
                    return (
                      <div
                        key={g.skillId || g.skillName}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#eceef2] bg-[#FAFBFD] p-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#1E2638]">{g.skillName}</div>
                          <div className="text-xs text-slate-500">
                            Demand {Number(g.demandPercent).toFixed(1)}% vs Availability{' '}
                            {Number(g.availabilityPercent).toFixed(1)}%
                          </div>
                        </div>
                        <Badge variant={sevMeta.variant}>
                          Gap {Number(g.gapPercent).toFixed(1)}% • {sevMeta.shortLabel}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        <Card>
          <CardBody>
            <h3 className="card-title mb-4 text-[#1E2638]">Institutional Analytics Modules</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: 'Skill Availability',
                  desc: 'Student skill presence %',
                  path: '/college/analytics/availability',
                },
                {
                  label: 'Industry Demand',
                  desc: 'Demand across open postings',
                  path: '/college/analytics/demand',
                },
                {
                  label: 'Skill Gap Matrix',
                  desc: 'Demand vs availability bands',
                  path: '/college/analytics/skill-gap',
                },
                {
                  label: 'Company Feedback',
                  desc: 'Post-internship evaluations',
                  path: '/college/feedback',
                },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className="rounded-xl border border-[#eceef2] bg-[#FAFBFD] p-4 text-left transition hover:border-[#F8BE9F] hover:bg-[#FDECE3]/45"
                >
                  <div className="text-sm font-bold text-[#1E2638]">{item.label}</div>
                  <div className="mt-1 text-xs text-slate-500">{item.desc}</div>
                </button>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>
    </PageQueryState>
  );
}
