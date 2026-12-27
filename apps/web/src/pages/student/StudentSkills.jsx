import { useState, useMemo } from 'react';
import { Award, Plus, Search } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useStudentSkills, useMasterSkills } from '@/hooks/useData';
import { studentApi } from '@/api';
import { MAX_STUDENT_SKILLS, queryKeys } from '@/utils/constants';
import PageQueryState from '@/components/shared/PageQueryState';
import DisclaimerBanner from '@/components/shared/DisclaimerBanner';
import { useToast } from '@/components/ui/Toast';
import Card, { CardBody } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import SkillBadge from '@/components/ui/SkillBadge';
import SearchBar from '@/components/ui/SearchBar';
import EmptyState from '@/components/ui/EmptyState';

export default function StudentSkills() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const skillsQuery = useStudentSkills();
  const masterSkillsQuery = useMasterSkills();

  const [search, setSearch] = useState('');
  const [addingId, setAddingId] = useState(null);

  const isLoading = skillsQuery.isLoading || masterSkillsQuery.isLoading;
  const isError = skillsQuery.isError || masterSkillsQuery.isError;
  const error = skillsQuery.error || masterSkillsQuery.error;
  const refetch = () => {
    skillsQuery.refetch();
    masterSkillsQuery.refetch();
  };

  const skills = useMemo(() => skillsQuery.data || [], [skillsQuery.data]);
  const masterSkills = useMemo(() => masterSkillsQuery.data || [], [masterSkillsQuery.data]);

  const currentSkillIds = useMemo(
    () => new Set(skills.map((s) => s.id).filter(Boolean)),
    [skills],
  );

  const filteredAvailable = useMemo(() => {
    const term = search.trim().toLowerCase();
    return masterSkills
      .filter((s) => !currentSkillIds.has(s.id))
      .filter((s) => {
        if (!term) return true;
        return (
          s.name.toLowerCase().includes(term) ||
          (s.category || '').toLowerCase().includes(term)
        );
      });
  }, [masterSkills, currentSkillIds, search]);

  const categories = useMemo(() => {
    return [...new Set(skills.map((s) => s.category || 'General'))];
  }, [skills]);

  const invalidateAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.students.skills }),
      queryClient.invalidateQueries({ queryKey: queryKeys.students.profile }),
      queryClient.invalidateQueries({ queryKey: ['opportunities'] }),
    ]);
  };

  const handleAddSkill = async (skill) => {
    if (skills.length >= MAX_STUDENT_SKILLS) {
      toast.error(`Maximum skill limit (${MAX_STUDENT_SKILLS}) reached.`);
      return;
    }
    setAddingId(skill.id);
    try {
      await studentApi.addSkill(skill.id);
      await invalidateAll();
      toast.success(`Added "${skill.name}" to your skill profile.`);
    } catch (err) {
      toast.error(err.message || 'Failed to add skill.');
    } finally {
      setAddingId(null);
    }
  };

  const handleRemoveSkill = async (skill) => {
    try {
      await studentApi.removeSkill(skill.id);
      await invalidateAll();
      toast.info(`Removed "${skill.name}".`);
    } catch (err) {
      toast.error(err.message || 'Failed to remove skill.');
    }
  };

  return (
    <PageQueryState isLoading={isLoading} isError={isError} error={error} onRetry={refetch} skeleton="cards">
      <div>
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Current Skills Inventory</h1>
            <p className="text-sm text-slate-600 mt-1">
              Tag verified skills from the master catalog to compute opportunity match scores
            </p>
          </div>
          <div className="px-3.5 py-2 rounded-lg bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-700">
            {skills.length} / {MAX_STUDENT_SKILLS} skills added
          </div>
        </div>

        <DisclaimerBanner className="mb-6" />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Current Skills Grouped by Category */}
          <div className="lg:col-span-2">
            {skills.length === 0 ? (
              <EmptyState
                icon={Award}
                title="No skills added yet"
                message="Search and add technical skills from the master catalog on the right to start matching with internships."
              />
            ) : (
              <div className="flex flex-col gap-4">
                {categories.map((cat) => {
                  const catSkills = skills.filter((s) => (s.category || 'General') === cat);
                  return (
                    <Card key={cat}>
                      <CardBody>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-base font-bold text-slate-900">{cat}</h3>
                          <span className="text-xs font-semibold text-slate-500">
                            {catSkills.length} {catSkills.length === 1 ? 'skill' : 'skills'}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {catSkills.map((s) => (
                            <SkillBadge
                              key={s.id}
                              skill={s.name}
                              variant="matched"
                              removable
                              onRemove={() => handleRemoveSkill(s)}
                            />
                          ))}
                        </div>
                      </CardBody>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Master Taxonomy Search & Quick Add */}
          <div>
            <Card>
              <CardBody>
                <h3 className="text-base font-bold text-slate-900 mb-3">Add From Master Catalog</h3>
                <p className="text-xs text-slate-500 mb-4">
                  Only canonical taxonomy skills are permitted so deterministic matching remains accurate.
                </p>
                <div className="mb-4">
                  <SearchBar
                    value={search}
                    onChange={setSearch}
                    placeholder="Search skills (e.g. Java, React, SQL)..."
                  />
                </div>
                <div className="flex flex-col gap-2 max-h-96 overflow-y-auto pr-1">
                  {filteredAvailable.length === 0 ? (
                    <div className="text-center py-6 text-xs text-slate-500 flex flex-col items-center gap-2">
                      <Search size={18} className="text-slate-400" />
                      <span>
                        {search
                          ? 'No matching skills left to add.'
                          : 'All available master skills are already in your profile.'}
                      </span>
                    </div>
                  ) : (
                    filteredAvailable.slice(0, 25).map((s) => (
                      <div
                        key={s.id}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-slate-200 hover:border-indigo-200 hover:bg-slate-50 transition"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 truncate">{s.name}</div>
                          <div className="text-xs text-slate-500">{s.category || 'General'}</div>
                        </div>
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={Plus}
                          loading={addingId === s.id}
                          onClick={() => handleAddSkill(s)}
                        >
                          Add
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </PageQueryState>
  );
}
