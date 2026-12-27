import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ShieldOff, ShieldCheck, Users } from 'lucide-react';
import { useAdminUsers } from '@/hooks/useData';
import { adminApi } from '@/api';
import { formatDate } from '@/utils/formatters';
import { useToast } from '@/components/ui/Toast';
import PageQueryState from '@/components/shared/PageQueryState';
import SearchBar from '@/components/ui/SearchBar';
import FilterDropdown from '@/components/ui/FilterDropdown';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import EmptyState from '@/components/ui/EmptyState';
import Pagination from '@/components/shared/Pagination';

export default function AdminUsers() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [page, setPage] = useState(0);

  const [confirmUser, setConfirmUser] = useState(null);
  const [updating, setUpdating] = useState(false);

  const { data: pageData, isLoading, isError, error, refetch } = useAdminUsers({
    search: search.trim() || undefined,
    role: roleFilter || undefined,
    isActive: activeFilter === '' ? undefined : activeFilter === 'true',
    page,
    size: 10,
  });

  const users = pageData?.content || [];
  const pageInfo = pageData?.page;

  const handleConfirmToggle = async () => {
    if (!confirmUser) return;
    setUpdating(true);
    try {
      await adminApi.updateUserStatus(confirmUser.id, !confirmUser.isActive);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      toast.success(
        `Account ${confirmUser.email} ${!confirmUser.isActive ? 'activated' : 'deactivated'}.`,
      );
      setConfirmUser(null);
    } catch (err) {
      toast.error(err.message || 'Failed to update user status.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-slate-900">User Accounts Directory</h1>
        <p className="text-sm text-slate-600 mt-1">
          Inspect user accounts across all roles and activate or deactivate platform access
        </p>
      </div>

      <div className="flex flex-col gap-4 mb-6">
        <SearchBar
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(0);
          }}
          placeholder="Search users by email..."
        />
        <div className="flex flex-wrap gap-3">
          <FilterDropdown
            label="Role"
            options={[
              { value: '', label: 'All Roles' },
              { value: 'STUDENT', label: 'Student' },
              { value: 'COMPANY', label: 'Company' },
              { value: 'COLLEGE', label: 'College' },
              { value: 'ADMIN', label: 'Admin' },
            ]}
            value={roleFilter}
            onChange={(v) => {
              setRoleFilter(v);
              setPage(0);
            }}
          />
          <FilterDropdown
            label="Account Status"
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'true', label: 'Active Only' },
              { value: 'false', label: 'Deactivated Only' },
            ]}
            value={activeFilter}
            onChange={(v) => {
              setActiveFilter(v);
              setPage(0);
            }}
          />
        </div>
      </div>

      <PageQueryState isLoading={isLoading} isError={isError} error={error} onRetry={refetch} skeleton="table">
        {users.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No users found"
            message="No user accounts match your current search or filter criteria."
          />
        ) : (
          <>
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Created</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="font-mono text-xs text-slate-500">#{u.id}</td>
                        <td className="font-semibold text-slate-900">{u.email}</td>
                        <td>
                          <Badge variant="primary">{u.role}</Badge>
                        </td>
                        <td>{formatDate(u.createdAt)}</td>
                        <td>
                          <Badge variant={u.isActive ? 'success' : 'error'}>
                            {u.isActive ? 'Active' : 'Deactivated'}
                          </Badge>
                        </td>
                        <td>
                          <Button
                            variant={u.isActive ? 'danger' : 'outline'}
                            size="sm"
                            icon={u.isActive ? ShieldOff : ShieldCheck}
                            onClick={() => setConfirmUser(u)}
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </Button>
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

      <Modal
        open={Boolean(confirmUser)}
        onClose={() => setConfirmUser(null)}
        title={confirmUser?.isActive ? 'Deactivate User Account' : 'Activate User Account'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmUser(null)}>
              Cancel
            </Button>
            <Button
              variant={confirmUser?.isActive ? 'danger' : 'primary'}
              loading={updating}
              onClick={handleConfirmToggle}
            >
              {confirmUser?.isActive ? 'Deactivate Account' : 'Activate Account'}
            </Button>
          </>
        }
      >
        {confirmUser && (
          <p className="text-sm text-slate-700">
            {confirmUser.isActive
              ? `Are you sure you want to deactivate ${confirmUser.email}? They will be immediately blocked from signing in.`
              : `Restore active platform access for ${confirmUser.email}?`}
          </p>
        )}
      </Modal>
    </div>
  );
}
