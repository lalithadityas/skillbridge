import { useNavigate } from 'react-router-dom';
import { Users, Shield, Award, Briefcase, Layers, ArrowRight } from 'lucide-react';
import {
  useAdminUsers,
  useAdminVerifications,
  useMasterSkills,
  useOpportunities,
} from '@/hooks/useData';
import { formatDate } from '@/utils/formatters';
import PageQueryState from '@/components/shared/PageQueryState';
import VerificationBadge from '@/components/shared/VerificationBadge';
import Card, { CardBody } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const usersQuery = useAdminUsers({ page: 0, size: 1 });
  const verificationsQuery = useAdminVerifications({ status: 'PENDING' });
  const skillsQuery = useMasterSkills();
  const oppsQuery = useOpportunities({ page: 0, size: 1 });

  const isLoading =
    usersQuery.isLoading ||
    verificationsQuery.isLoading ||
    skillsQuery.isLoading ||
    oppsQuery.isLoading;

  const isError =
    usersQuery.isError ||
    verificationsQuery.isError ||
    skillsQuery.isError ||
    oppsQuery.isError;

  const error =
    usersQuery.error ||
    verificationsQuery.error ||
    skillsQuery.error ||
    oppsQuery.error;

  const refetch = () => {
    usersQuery.refetch();
    verificationsQuery.refetch();
    skillsQuery.refetch();
    oppsQuery.refetch();
  };

  const totalUsers = usersQuery.data?.page?.totalElements ?? 0;
  const pendingVerifications = verificationsQuery.data || [];
  const totalSkills = (skillsQuery.data || []).length;
  const totalOpenPostings = oppsQuery.data?.page?.totalElements ?? 0;

  const stats = [
    {
      label: 'Total User Accounts',
      value: totalUsers,
      icon: Users,
      color: '#4A5474',
      bg: '#ECEEF5',
      path: '/admin/users',
    },
    {
      label: 'Pending Verifications',
      value: pendingVerifications.length,
      icon: Shield,
      color: '#C46238',
      bg: '#FDECE3',
      path: '/admin/verifications',
    },
    {
      label: 'Active Master Skills',
      value: totalSkills,
      icon: Award,
      color: '#4A5474',
      bg: '#E8ECF4',
      path: '/admin/skills',
    },
    {
      label: 'Open Postings',
      value: totalOpenPostings,
      icon: Briefcase,
      color: '#C46238',
      bg: '#FDF3EC',
      path: '/admin/opportunities',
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
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-[#1E2638]">
              Admin Operations Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Platform governance: user access, organization verification, taxonomy, and moderation
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={() => navigate('/admin/verifications')}>
            Review Verification Queue
          </Button>
        </div>

        <div className="grid grid-4 mb-8">
          {stats.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => navigate(s.path)}
              className="stat-card text-left"
            >
              <div className="stat-card-icon" style={{ background: s.bg, color: s.color }}>
                <s.icon size={20} />
              </div>
              <div className="stat-card-value">{s.value}</div>
              <div className="stat-card-label">{s.label}</div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardBody>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="card-title text-[#1E2638]">Pending Organization Verifications</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  iconRight={ArrowRight}
                  onClick={() => navigate('/admin/verifications')}
                >
                  Open Queue
                </Button>
              </div>
              {pendingVerifications.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  All registered companies and colleges have been reviewed.
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {pendingVerifications.slice(0, 5).map((item) => (
                    <div
                      key={`${item.type}-${item.id}`}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#eceef2] bg-[#FAFBFD] p-3.5"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#1E2638]">{item.name}</span>
                          <Badge variant="gray">{item.type}</Badge>
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {item.contactEmail || item.website || 'No contact info'} • Submitted{' '}
                          {formatDate(item.submittedAt)}
                        </div>
                      </div>
                      <VerificationBadge status={item.verificationStatus} />
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <h3 className="card-title mb-4 text-[#1E2638]">Governance Tools</h3>
              <div className="flex flex-col gap-3">
                {[
                  {
                    label: 'User Directory',
                    desc: 'Search and toggle account access',
                    path: '/admin/users',
                    icon: Users,
                  },
                  {
                    label: 'Verification Queue',
                    desc: 'Approve or reject orgs',
                    path: '/admin/verifications',
                    icon: Shield,
                  },
                  {
                    label: 'Skills Taxonomy',
                    desc: 'Manage canonical skills',
                    path: '/admin/skills',
                    icon: Award,
                  },
                  {
                    label: 'Academic Departments',
                    desc: 'Manage engineering branches',
                    path: '/admin/departments',
                    icon: Layers,
                  },
                  {
                    label: 'Opportunity Moderation',
                    desc: 'Inspect and force-close postings',
                    path: '/admin/opportunities',
                    icon: Briefcase,
                  },
                ].map((tool) => (
                  <button
                    key={tool.path}
                    type="button"
                    onClick={() => navigate(tool.path)}
                    className="flex items-center gap-3 rounded-xl border border-[#eceef2] bg-[#FAFBFD] p-3 text-left transition hover:border-[#F8BE9F] hover:bg-[#FDECE3]/45"
                  >
                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-[#ECEEF5] text-[#4A5474]">
                      <tool.icon size={17} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#1E2638]">{tool.label}</div>
                      <div className="truncate text-xs text-slate-500">{tool.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </PageQueryState>
  );
}
