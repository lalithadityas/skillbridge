import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { FileText, ShieldAlert, Eye } from 'lucide-react';
import { useOpportunities, useOpportunity } from '@/hooks/useData';
import { adminApi } from '@/api';
import { formatCurrencyINR, formatDate } from '@/utils/formatters';
import { useToast } from '@/components/ui/Toast';
import PageQueryState from '@/components/shared/PageQueryState';
import VerificationBadge from '@/components/shared/VerificationBadge';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import SearchBar from '@/components/ui/SearchBar';
import FilterDropdown from '@/components/ui/FilterDropdown';
import SkillBadge from '@/components/ui/SkillBadge';
import EmptyState from '@/components/ui/EmptyState';
import Pagination from '@/components/shared/Pagination';

function InspectOpportunityModal({ opportunityId, open, onClose }) {
  const { data: opp, isLoading } = useOpportunity(open ? opportunityId : null);

  return (
    <Modal open={open} onClose={onClose} title={opp?.title || 'Inspect Opportunity'} size="lg">
      {isLoading ? (
        <div className="skeleton h-40 w-full" />
      ) : opp ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-slate-900">{opp.companyName}</span>
            {opp.companyVerificationStatus && (
              <VerificationBadge status={opp.companyVerificationStatus} />
            )}
            <Badge variant={opp.status === 'OPEN' ? 'success' : 'gray'}>{opp.status}</Badge>
            <Badge variant={opp.type === 'INTERNSHIP' ? 'blue' : 'accent'}>{opp.type}</Badge>
          </div>
          <p className="text-sm text-slate-700 whitespace-pre-line">{opp.description || 'No description.'}</p>
          <div className="text-xs text-slate-600">
            Location: {opp.location || opp.mode} • Stipend: {formatCurrencyINR(opp.stipendAmount)} • Deadline:{' '}
            {formatDate(opp.applicationDeadline)}
          </div>
          <div>
            <div className="text-xs font-bold uppercase text-slate-500 mb-2">Required Skills</div>
            <div className="flex flex-wrap gap-1.5">
              {(opp.requiredSkills || []).map((s) => (
                <SkillBadge key={s.id} skill={s.name} />
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}

export default function AdminModeration() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(0);

  const [inspectId, setInspectId] = useState(null);
  const [closeTarget, setCloseTarget] = useState(null);
  const [closing, setClosing] = useState(false);

  const { data: pageData, isLoading, isError, error, refetch } = useOpportunities({
    search: search.trim() || undefined,
    status: statusFilter || undefined,
    page,
    size: 10,
  });

  const opportunities = pageData?.content || [];
  const pageInfo = pageData?.page;

  const handleForceClose = async () => {
    if (!closeTarget) return;
    setClosing(true);
    try {
      await adminApi.moderateOpportunity(closeTarget.id, 'CLOSED');
      await queryClient.invalidateQueries({ queryKey: ['opportunities'] });
      toast.success(`Opportunity "${closeTarget.title}" moderated and closed.`);
      setCloseTarget(null);
    } catch (err) {
      toast.error(err.message || 'Failed to close opportunity.');
    } finally {
      setClosing(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-slate-900">Opportunity Moderation & Oversight</h1>
        <p className="text-sm text-slate-600 mt-1">
          Inspect employer postings across the platform and force-close inappropriate or expired listings
        </p>
      </div>

      <div className="flex flex-col gap-4 mb-6">
        <SearchBar
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(0);
          }}
          placeholder="Search opportunities by role title or company..."
        />
        <div className="flex flex-wrap gap-3">
          <FilterDropdown
            label="Status"
            options={[
              { value: '', label: 'Default (Open)' },
              { value: 'OPEN', label: 'Open' },
              { value: 'CLOSED', label: 'Closed' },
            ]}
            value={statusFilter}
            onChange={(v) => {
              setStatusFilter(v);
              setPage(0);
            }}
          />
        </div>
      </div>

      <PageQueryState isLoading={isLoading} isError={isError} error={error} onRetry={refetch} skeleton="table">
        {opportunities.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No opportunities found"
            message="No postings match your current search or filter criteria."
          />
        ) : (
          <>
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Role Title</th>
                      <th>Company</th>
                      <th>Type & Mode</th>
                      <th>Deadline</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {opportunities.map((opp) => (
                      <tr key={opp.id}>
                        <td className="font-mono text-xs text-slate-500">#{opp.id}</td>
                        <td className="font-semibold text-slate-900">{opp.title}</td>
                        <td>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span>{opp.companyName}</span>
                            {opp.companyVerificationStatus === 'VERIFIED' && (
                              <VerificationBadge status="VERIFIED" />
                            )}
                          </div>
                        </td>
                        <td>
                          <Badge variant={opp.type === 'INTERNSHIP' ? 'blue' : 'accent'}>{opp.type}</Badge>
                        </td>
                        <td>{formatDate(opp.applicationDeadline)}</td>
                        <td>
                          <Badge variant={opp.status === 'OPEN' ? 'success' : 'gray'}>{opp.status}</Badge>
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              icon={Eye}
                              onClick={() => setInspectId(opp.id)}
                            >
                              Inspect
                            </Button>
                            {opp.status === 'OPEN' && (
                              <Button
                                variant="danger"
                                size="sm"
                                icon={ShieldAlert}
                                onClick={() => setCloseTarget(opp)}
                              >
                                Force-Close
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <Pagination pageInfo={pageInfo} onPageChange={setPage} />
          </>
        )}
      </PageQueryState>

      <InspectOpportunityModal
        opportunityId={inspectId}
        open={Boolean(inspectId)}
        onClose={() => setInspectId(null)}
      />

      <Modal
        open={Boolean(closeTarget)}
        onClose={() => setCloseTarget(null)}
        title="Confirm Force-Close Posting"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCloseTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" loading={closing} onClick={handleForceClose}>
              Force-Close Opportunity
            </Button>
          </>
        }
      >
        {closeTarget && (
          <p className="text-sm text-slate-700">
            Force-closing <strong>{closeTarget.title}</strong> ({closeTarget.companyName}) will immediately set its status to <strong>CLOSED</strong> and remove it from student search and recommendation feeds.
          </p>
        )}
      </Modal>
    </div>
  );
}
