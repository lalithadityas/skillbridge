import { useState, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Plus, Edit3, Trash2, Sparkles, Save } from 'lucide-react';
import { useMasterSkills } from '@/hooks/useData';
import { skillsApi } from '@/api';
import { useToast } from '@/components/ui/Toast';
import PageQueryState from '@/components/shared/PageQueryState';
import Card, { CardBody } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import SearchBar from '@/components/ui/SearchBar';
import EmptyState from '@/components/ui/EmptyState';

const EMPTY_SKILL = { id: null, name: '', category: '' };

export default function AdminSkills() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_SKILL);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const { data: skills = [], isLoading, isError, error, refetch } = useMasterSkills(
    showAll ? { isActive: '' } : { isActive: true },
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return skills;
    return skills.filter((s) =>
      `${s.name} ${s.category || ''}`.toLowerCase().includes(term),
    );
  }, [skills, search]);

  const invalidateSkills = async () => {
    await queryClient.invalidateQueries({ queryKey: ['skills'] });
  };

  const openCreate = () => {
    setForm(EMPTY_SKILL);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (skill) => {
    setForm({ id: skill.id, name: skill.name || '', category: skill.category || '' });
    setErrors({});
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      setErrors({ name: 'Skill name is required' });
      return;
    }
    setSaving(true);
    setErrors({});
    try {
      const payload = {
        name: form.name.trim(),
        category: form.category.trim() || 'General',
      };
      if (form.id) {
        await skillsApi.update(form.id, payload);
        toast.success('Skill updated in master taxonomy.');
      } else {
        await skillsApi.create(payload);
        toast.success('Skill added to master taxonomy.');
      }
      await invalidateSkills();
      setModalOpen(false);
      setForm(EMPTY_SKILL);
    } catch (err) {
      setErrors(err.fieldErrors || {});
      toast.error(err.message || 'Failed to save skill.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (skill) => {
    try {
      await skillsApi.delete(skill.id);
      await invalidateSkills();
      toast.info(`Deactivated skill "${skill.name}".`);
    } catch (err) {
      toast.error(err.message || 'Failed to deactivate skill.');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Master Skills Taxonomy</h1>
          <p className="text-sm text-slate-600 mt-1">
            Maintain canonical platform skills used for student profiles, opportunity prerequisites, and gap analytics
          </p>
        </div>
        <Button variant="primary" icon={Plus} onClick={openCreate}>
          Add New Skill
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex-1 min-w-[260px]">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search skills by name or category..."
          />
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? 'Show Active Only' : 'Include Deactivated'}
        </Button>
      </div>

      <PageQueryState isLoading={isLoading} isError={isError} error={error} onRetry={refetch} skeleton="table">
        {filtered.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="No skills found"
            message="No skills match your search, or the taxonomy has not been initialized yet."
            action={
              <Button variant="primary" icon={Plus} onClick={openCreate}>
                Add First Skill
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
                      <th>Skill Name</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((skill) => (
                      <tr key={skill.id}>
                        <td className="font-mono text-xs text-slate-500">#{skill.id}</td>
                        <td className="font-semibold text-slate-900">{skill.name}</td>
                        <td>
                          <Badge variant="gray">{skill.category || 'General'}</Badge>
                        </td>
                        <td>
                          <Badge variant={skill.isActive !== false ? 'success' : 'gray'}>
                            {skill.isActive !== false ? 'Active' : 'Inactive'}
                          </Badge>
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              icon={Edit3}
                              onClick={() => openEdit(skill)}
                            >
                              Edit
                            </Button>
                            {skill.isActive !== false && (
                              <Button
                                variant="ghost"
                                size="sm"
                                icon={Trash2}
                                onClick={() => handleDeactivate(skill)}
                              >
                                Deactivate
                              </Button>
                            )}
                          </div>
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
        title={form.id ? 'Edit Master Skill' : 'Add Master Skill'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" icon={Save} loading={saving} onClick={handleSave}>
              Save Skill
            </Button>
          </>
        }
      >
        <Input
          label="Skill Name"
          name="name"
          required
          placeholder="e.g. Spring Boot"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          error={errors.name}
        />
        <Input
          label="Category"
          name="category"
          placeholder="e.g. Backend, Frontend, Database, DevOps"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          error={errors.category}
        />
      </Modal>
    </div>
  );
}
