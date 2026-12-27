import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, FileText, Users, GraduationCap, ArrowRight, Plus, TrendingUp } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  useCompanyProfile,
  useCompanyOpportunities,
  useCompanyAllApplications,
  useCompanyInternships,
} from '@/hooks/useData';
import PageQueryState from '@/components/shared/PageQueryState';
import VerificationBadge from '@/components/shared/VerificationBadge';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card, { CardBody } from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import { formatDate, getApplicationStatusMeta } from '@/utils/formatters';

export default function CompanyDashboard() {
  const navigate = useNavigate();
  const profileQuery = useCompanyProfile();
  const opportunitiesQuery = useCompanyOpportunities({ page: 0, size: 10 });
  const applicationsQuery = useCompanyAllApplications();
  const internshipsQuery = useCompanyInternships({ page: 0, size: 10 });

  const isLoading =
    profileQuery.isLoading ||
    opportunitiesQuery.isLoading ||
    applicationsQuery.isLoading ||
    internshipsQuery.isLoading;

  const isError =
    profileQuery.isError ||
    opportunitiesQuery.isError ||
    applicationsQuery.isError ||
    internshipsQuery.isError;

  const error =
    profileQuery.error ||
    opportunitiesQuery.error ||
    applicationsQuery.error ||
    internshipsQuery.error;

  const refetch = () => {
    profileQuery.refetch();
    opportunitiesQuery.refetch();
    applicationsQuery.refetch();
    internshipsQuery.refetch();
  };

  const profile = profileQuery.data;
  const opportunities = useMemo(
    () => opportunitiesQuery.data?.content || [],
    [opportunitiesQuery.data],
  );
  const applications = useMemo(
    () => applicationsQuery.data || [],
    [applicationsQuery.data],
  );
  const totalHires =
    internshipsQuery.data?.page?.totalElements ??
    (internshipsQuery.data?.content || []).length;

  const stageChartData = useMemo(() => {
    const counts = {
      APPLIED: 0,
      UNDER_REVIEW: 0,
      SHORTLISTED: 0,
      INTERVIEW: 0,
      SELECTED: 0,
    };
    applications.forEach((a) => {
      if (counts[a.status] !== undefined) counts[a.status] += 1;
    });
    return [
      { stage: 'Applied', count: counts.APPLIED },
      { stage: 'Review', count: counts.UNDER_REVIEW },
      { stage: 'Shortlisted', count: counts.SHORTLISTED },
      { stage: 'Interview', count: counts.INTERVIEW },
      { stage: 'Selected', count: counts.SELECTED },
    ];
  }, [applications]);

  const activePipelineCount = applications.filter((a) =>
    ['UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW'].includes(a.status),
  ).length;

  const stats = [
    {
      label: 'Open Postings',
      value: opportunities.filter((o) => o.status === 'OPEN').length,
      icon: Briefcase,
      color: '#C46238',
      bg: '#FDECE3',
    },
    {
      label: 'Total Applicants',
      value: applications.length,
      icon: FileText,
      color: '#4A5474',
      bg: '#ECEEF5',
    },
    {
      label: 'In Active Pipeline',
      value: activePipelineCount,
      icon: Users,
      color: '#C46238',
      bg: '#FDF3EC',
    },
    {
      label: 'Confirmed Hires',
      value: totalHires,
      icon: GraduationCap,
      color: '#4A5474',
      bg: '#E8ECF4',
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
                {profile?.name || 'Company Dashboard'}
              </h1>
              {profile?.verificationStatus && (
                <VerificationBadge status={profile.verificationStatus} />
              )}
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Manage postings, review skill-ranked candidates, and track confirmed internships
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" size="sm" onClick={() => navigate('/company/internships')}>
              Manage Interns
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => navigate('/company/opportunities/create')}
            >
              Post Opportunity
            </Button>
          </div>
        </div>

        {profile?.verificationStatus === 'PENDING' && (
          <div className="mb-6 rounded-2xl border border-[#F8BE9F] bg-[#FDECE3] p-4 text-xs text-slate-800">
            <strong className="text-[#1E2638]">Verification Pending:</strong> Your company
            profile is awaiting Admin verification. You can still publish opportunities while
            verification is in progress.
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

        <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardBody>
              <div className="mb-5 flex items-center gap-2">
                <TrendingUp size={18} className="text-[#4A5474]" />
                <h3 className="card-title text-[#1E2638]">Recruitment Pipeline Summary</h3>
              </div>
              <div style={{ width: '100%', height: 240 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stageChartData}>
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
              <div className="mb-4 flex items-center justify-between">
                <h3 className="card-title text-[#1E2638]">Top Ranked Recent Applicants</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/company/applications')}
                  iconRight={ArrowRight}
                >
                  View All
                </Button>
              </div>
              {applications.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  No applications received yet.
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {applications.slice(0, 5).map((app) => {
                    const statusMeta = getApplicationStatusMeta(app.status);
                    return (
                      <div
                        key={app.applicationId}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#eceef2] bg-[#FAFBFD] p-3"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-[#1E2638]">
                            {app.studentName}
                          </div>
                          <div className="truncate text-xs text-slate-500">
                            {app.opportunityTitle} •{' '}
                            {Math.round(Number(app.matchPercentAtApply ?? 0))}% match
                          </div>
                        </div>
                        <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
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
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h3 className="card-title text-[#1E2638]">Your Posted Opportunities</h3>
              <Button
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={() => navigate('/company/opportunities/create')}
              >
                Post New Opportunity
              </Button>
            </div>
            {opportunities.length === 0 ? (
              <EmptyState
                icon={Briefcase}
                title="No opportunities posted yet"
                message="Publish your first internship or placement opportunity to start receiving ranked applicants."
                action={
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => navigate('/company/opportunities/create')}
                  >
                    Post Opportunity
                  </Button>
                }
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Role Title</th>
                      <th>Type</th>
                      <th>Mode</th>
                      <th>Deadline</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {opportunities.slice(0, 5).map((o) => (
                      <tr key={o.id}>
                        <td className="font-semibold text-[#1E2638]">{o.title}</td>
                        <td>
                          <Badge variant={o.type === 'INTERNSHIP' ? 'blue' : 'accent'}>
                            {o.type}
                          </Badge>
                        </td>
                        <td>{o.mode || 'ONSITE'}</td>
                        <td>{formatDate(o.applicationDeadline)}</td>
                        <td>
                          <Badge variant={o.status === 'OPEN' ? 'success' : 'gray'}>
                            {o.status}
                          </Badge>
                        </td>
                        <td>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/company/opportunities/${o.id}/applicants`)}
                          >
                            Review Applicants
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </PageQueryState>
  );
}
