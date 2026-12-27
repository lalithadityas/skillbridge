import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Plus, MapPin, Clock, Users, Edit3, Power } from 'lucide-react';
import { useCompanyOpportunities } from '@/hooks/useData';
import { opportunityApi } from '@/api';
import { formatCurrencyINR, formatDate } from '@/utils/formatters';
import { useToast } from '@/components/ui/Toast';
import PageQueryState from '@/components/shared/PageQueryState';
import Card, { CardBody } from '@/components/ui/Card';
import SkillBadge from '@/components/ui/SkillBadge';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Pagination from '@/components/shared/Pagination';
import EmptyState from '@/components/ui/EmptyState';

export default function CompanyOpportunities() {
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(0);
  const [togglingId, setTogglingId] = useState(null);

  const { data: pageData, isLoading, isError, error, refetch } = useCompanyOpportunities({
    status: statusFilter || undefined,
    page,
    size: 10,
  });

  const opportunities = pageData?.content || [];
  const pageInfo = pageData?.page;

  const handleToggleStatus = async (opp) => {
    const nextStatus = opp.status === 'OPEN' ? 'CLOSED' : 'OPEN';
    setTogglingId(opp.id);
    try {
      await opportunityApi.updateStatus(opp.id, nextStatus);
      await queryClient.invalidateQueries({ queryKey: ['company', 'opportunities'] });
      await queryClient.invalidateQueries({ queryKey: ['opportunities'] });
      toast.success(`Opportunity status updated to ${nextStatus}.`);
    } catch (err) {
      toast.error(err.message || 'Failed to update opportunity status.');
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Manage Opportunities</h1>
          <p className="text-sm text-slate-600 mt-1">
            Publish postings, edit requirements, toggle status, and review ranked applicants
          </p>
        </div>
        <Button variant="primary" icon={Plus} onClick={() => navigate('/company/opportunities/create')}>
          Post Opportunity
        </Button>
      </div>

      <div className="tabs mb-6">
        {[
          { value: '', label: 'All Postings' },
          { value: 'OPEN', label: 'Open' },
          { value: 'CLOSED', label: 'Closed' },
        ].map((t) => (
          <button
            key={t.label}
            type="button"
            className={`tab ${statusFilter === t.value ? 'active' : ''}`}
            onClick={() => {
              setStatusFilter(t.value);
              setPage(0);
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <PageQueryState isLoading={isLoading} isError={isError} error={error} onRetry={refetch} skeleton="cards">
        {opportunities.length === 0 ? (
          <EmptyState
            icon={Plus}
            title="No opportunities found"
            message={
              statusFilter
                ? `You have no ${statusFilter.toLowerCase()} opportunities.`
                : 'Post your first internship or placement opportunity to start receiving applications.'
            }
            action={
              <Button variant="primary" icon={Plus} onClick={() => navigate('/company/opportunities/create')}>
                Post Opportunity
              </Button>
            }
          />
        ) : (
          <>
            <div className="flex flex-col gap-4">
              {opportunities.map((opp) => (
                <Card key={opp.id} hover>
                  <CardBody>
                    <div className="flex items-start justify-between flex-wrap gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                          <h3 className="text-lg font-bold text-slate-900">{opp.title}</h3>
                          <Badge variant={opp.status === 'OPEN' ? 'success' : 'gray'}>{opp.status}</Badge>
                          <Badge variant={opp.type === 'INTERNSHIP' ? 'blue' : 'accent'}>{opp.type}</Badge>
                          {opp.mode && <Badge variant="gray">{opp.mode}</Badge>}
                        </div>

                        <div className="flex items-center gap-4 flex-wrap mb-4 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={12} /> {opp.companyLocation || opp.mode || 'Remote'}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock size={12} /> Due {formatDate(opp.applicationDeadline)}
                          </span>
                          <span>{formatCurrencyINR(opp.stipendAmount)}</span>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {(opp.requiredSkills || []).map((s) => (
                            <SkillBadge key={s.id || s.name} skill={s.name} />
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row lg:flex-col gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          icon={Users}
                          onClick={() => navigate(`/company/opportunities/${opp.id}/applicants`)}
                        >
                          View Applicants
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          icon={Edit3}
                          onClick={() => navigate(`/company/opportunities/${opp.id}/edit`)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={Power}
                          loading={togglingId === opp.id}
                          onClick={() => handleToggleStatus(opp)}
                        >
                          {opp.status === 'OPEN' ? 'Close' : 'Reopen'}
                        </Button>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              ))}
            </div>
            <Pagination pageInfo={pageInfo} onPageChange={setPage} />
          </>
        )}
      </PageQueryState>
    </div>
  );
}
