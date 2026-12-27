import { useState, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, XCircle, ShieldAlert, Globe, Mail } from 'lucide-react';
import { useAdminVerifications } from '@/hooks/useData';
import { adminApi } from '@/api';
import { formatDate } from '@/utils/formatters';
import { useToast } from '@/components/ui/Toast';
import PageQueryState from '@/components/shared/PageQueryState';
import VerificationBadge from '@/components/shared/VerificationBadge';
import Card, { CardBody } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import SearchBar from '@/components/ui/SearchBar';
import EmptyState from '@/components/ui/EmptyState';

export default function AdminVerifications() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('PENDING');
  const [search, setSearch] = useState('');
  const [busyKey, setBusyKey] = useState('');

  const { data: items = [], isLoading, isError, error, refetch } = useAdminVerifications({
    type: typeFilter || undefined,
    status: statusFilter || undefined,
  });

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return items;
    return items.filter((i) =>
      `${i.name} ${i.contactEmail} ${i.website} ${i.type}`.toLowerCase().includes(term),
    );
  }, [items, search]);

  const handleDecision = async (item, status) => {
    const key = `${item.type}-${item.id}`;
    setBusyKey(key);
    try {
      await adminApi.updateVerification(item.type, item.id, status);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'verifications'] });
      toast.success(`${item.name} marked as ${status}.`);
    } catch (err) {
      toast.error(err.message || 'Failed to update verification status.');
    } finally {
      setBusyKey('');
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-slate-900">Organization Verification Queue</h1>
        <p className="text-sm text-slate-600 mt-1">
          Verify or reject registered companies and colleges to grant platform trust badges
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="tabs">
          {[
            { value: '', label: 'All Organizations' },
            { value: 'COMPANY', label: 'Companies' },
            { value: 'COLLEGE', label: 'Colleges' },
          ].map((tab) => (
            <button
              key={tab.label}
              type="button"
              className={`tab ${typeFilter === tab.value ? 'active' : ''}`}
              onClick={() => setTypeFilter(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="tabs">
          {[
            { value: 'PENDING', label: 'Pending' },
            { value: 'VERIFIED', label: 'Verified' },
            { value: 'REJECTED', label: 'Rejected' },
            { value: '', label: 'All Statuses' },
          ].map((tab) => (
            <button
              key={tab.label}
              type="button"
              className={`tab ${statusFilter === tab.value ? 'active' : ''}`}
              onClick={() => setStatusFilter(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search organizations by name, email, or website..."
        />
      </div>

      <PageQueryState isLoading={isLoading} isError={isError} error={error} onRetry={refetch} skeleton="cards">
        {filtered.length === 0 ? (
          <EmptyState
            icon={ShieldAlert}
            title="Verification queue is clean"
            message="No companies or colleges match the selected verification filters."
          />
        ) : (
          <div className="flex flex-col gap-4">
            {filtered.map((item) => {
              const key = `${item.type}-${item.id}`;
              const isBusy = busyKey === key;
              return (
                <Card key={key}>
                  <CardBody>
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h3 className="text-lg font-bold text-slate-900">{item.name}</h3>
                          <Badge variant="primary">{item.type}</Badge>
                          <VerificationBadge status={item.verificationStatus} />
                        </div>
                        <div className="flex items-center gap-4 flex-wrap text-xs text-slate-600">
                          {item.contactEmail && (
                            <span className="inline-flex items-center gap-1">
                              <Mail size={12} /> {item.contactEmail}
                            </span>
                          )}
                          {item.website && (
                            <a
                              href={item.website}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-indigo-600 hover:underline"
                            >
                              <Globe size={12} /> {item.website}
                            </a>
                          )}
                          <span>Submitted {formatDate(item.submittedAt)}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        {item.verificationStatus !== 'VERIFIED' && (
                          <Button
                            variant="success"
                            size="sm"
                            icon={CheckCircle2}
                            loading={isBusy}
                            onClick={() => handleDecision(item, 'VERIFIED')}
                          >
                            Verify
                          </Button>
                        )}
                        {item.verificationStatus !== 'REJECTED' && (
                          <Button
                            variant="danger"
                            size="sm"
                            icon={XCircle}
                            loading={isBusy}
                            onClick={() => handleDecision(item, 'REJECTED')}
                          >
                            Reject
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardBody>
                </Card>
              );
            })}
          </div>
        )}
      </PageQueryState>
    </div>
  );
}
