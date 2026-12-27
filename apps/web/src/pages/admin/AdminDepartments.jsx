import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Layers, Plus, Save } from 'lucide-react';
import { useDepartments } from '@/hooks/useData';
import { departmentsApi } from '@/api';
import { queryKeys } from '@/utils/constants';
import { useToast } from '@/components/ui/Toast';
import PageQueryState from '@/components/shared/PageQueryState';
import Card, { CardBody } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import EmptyState from '@/components/ui/EmptyState';

export default function AdminDepartments() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const { data: departments = [], isLoading, isError, error, refetch } = useDepartments();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', code: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Department name is required';
    if (!form.code.trim()) errs.code = 'Branch code is required';
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setSaving(true);
    setErrors({});
    try {
      await departmentsApi.create({
        name: form.name.trim(),
        code: form.code.trim().toUpperCase(),
      });
      await queryClient.invalidateQueries({ queryKey: queryKeys.departments.master });
      toast.success('Academic department created successfully.');
      setModalOpen(false);
      setForm({ name: '', code: '' });
    } catch (err) {
      setErrors(err.fieldErrors || {});
      toast.error(err.message || 'Failed to create department.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Academic Departments Catalog</h1>
          <p className="text-sm text-slate-600 mt-1">
            Standardized academic branches used for student profiles and opportunity eligibility rules
          </p>
        </div>
        <Button
          variant="primary"
          icon={Plus}
          onClick={() => {
            setForm({ name: '', code: '' });
            setErrors({});
            setModalOpen(true);
          }}
        >
          Add Department
        </Button>
      </div>

      <PageQueryState isLoading={isLoading} isError={isError} error={error} onRetry={refetch} skeleton="table">
        {departments.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="No departments configured"
            message="Add academic engineering departments to initialize the directory."
            action={
              <Button variant="primary" icon={Plus} onClick={() => setModalOpen(true)}>
                Add Department
              </Button>
            }
          />
        ) : (
          <Card>
            <CardBody className="p-0">
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Branch Code</th>
                      <th>Department Name</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {departments.map((d) => (
                      <tr key={d.id}>
                        <td className="font-mono text-xs text-slate-500">#{d.id}</td>
                        <td>
                          <Badge variant="primary">{d.code}</Badge>
                        </td>
                        <td className="font-semibold text-slate-900">{d.name}</td>
                        <td>
                          <Badge variant={d.isActive !== false ? 'success' : 'gray'}>
                            {d.isActive !== false ? 'Active' : 'Inactive'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardBody>
          </Card>
        )}
      </PageQueryState>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Academic Department"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" icon={Save} loading={saving} onClick={handleSave}>
              Create Department
            </Button>
          </>
        }
      >
        <Input
          label="Department Name"
          name="name"
          required
          placeholder="e.g. Artificial Intelligence and Data Science"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          error={errors.name}
        />
        <Input
          label="Branch Code"
          name="code"
          required
          placeholder="e.g. AI-DS"
          value={form.code}
          onChange={(e) => setForm({ ...form, code: e.target.value })}
          error={errors.code}
        />
      </Modal>
    </div>
  );
}
