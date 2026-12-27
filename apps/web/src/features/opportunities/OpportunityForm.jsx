import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Send, Briefcase, CheckSquare, Search, ArrowLeft } from 'lucide-react';
import { useMasterSkills, useDepartments } from '@/hooks/useData';
import { opportunityApi } from '@/api';
import { OPPORTUNITY_MODES, OPPORTUNITY_TYPES } from '@/utils/constants';
import PageQueryState from '@/components/shared/PageQueryState';
import { useToast } from '@/components/ui/Toast';
import Card, { CardBody } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import SkillBadge from '@/components/ui/SkillBadge';
import SearchBar from '@/components/ui/SearchBar';

export default function OpportunityForm({ existingOpportunity = null, isEdit = false }) {
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();

  const skillsQuery = useMasterSkills();
  const deptsQuery = useDepartments();

  const [submitting, setSubmitting] = useState(false);
  const [skillSearch, setSkillSearch] = useState('');
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    title: '',
    description: '',
    type: 'INTERNSHIP',
    mode: 'ONSITE',
    location: '',
    durationWeeks: '12',
    stipendAmount: '',
    stipendCurrency: 'INR',
    minCgpa: '',
    applicationDeadline: '',
    requiredSkillIds: [],
    requiredDepartmentIds: [],
    requiredYearsOfStudy: [],
  });

  useEffect(() => {
    if (!existingOpportunity) return;
    setForm({
      title: existingOpportunity.title || '',
      description: existingOpportunity.description || '',
      type: existingOpportunity.type || 'INTERNSHIP',
      mode: existingOpportunity.mode || 'ONSITE',
      location: existingOpportunity.location || '',
      durationWeeks: existingOpportunity.durationWeeks ? String(existingOpportunity.durationWeeks) : '',
      stipendAmount: existingOpportunity.stipendAmount != null ? String(existingOpportunity.stipendAmount) : '',
      stipendCurrency: existingOpportunity.stipendCurrency || 'INR',
      minCgpa: existingOpportunity.minCgpa != null ? String(existingOpportunity.minCgpa) : '',
      applicationDeadline: existingOpportunity.applicationDeadline || '',
      requiredSkillIds: (existingOpportunity.requiredSkills || []).map((s) => s.id),
      requiredDepartmentIds: (existingOpportunity.eligibleDepartments || []).map((d) => d.id),
      requiredYearsOfStudy: existingOpportunity.eligibleYears || [],
    });
  }, [existingOpportunity]);

  const masterSkills = useMemo(() => skillsQuery.data || [], [skillsQuery.data]);
  const departments = useMemo(() => deptsQuery.data || [], [deptsQuery.data]);

  const selectedSkills = useMemo(
    () => masterSkills.filter((s) => form.requiredSkillIds.includes(s.id)),
    [masterSkills, form.requiredSkillIds],
  );

  const filteredMasterSkills = useMemo(() => {
    const term = skillSearch.trim().toLowerCase();
    return masterSkills
      .filter((s) => !form.requiredSkillIds.includes(s.id))
      .filter((s) => !term || s.name.toLowerCase().includes(term) || (s.category || '').toLowerCase().includes(term));
  }, [masterSkills, form.requiredSkillIds, skillSearch]);

  const toggleSkill = (skillId) => {
    setForm((prev) => ({
      ...prev,
      requiredSkillIds: prev.requiredSkillIds.includes(skillId)
        ? prev.requiredSkillIds.filter((id) => id !== skillId)
        : [...prev.requiredSkillIds, skillId],
    }));
    if (errors.requiredSkillIds) setErrors((prev) => ({ ...prev, requiredSkillIds: '' }));
  };

  const toggleDepartment = (deptId) => {
    setForm((prev) => ({
      ...prev,
      requiredDepartmentIds: prev.requiredDepartmentIds.includes(deptId)
        ? prev.requiredDepartmentIds.filter((id) => id !== deptId)
        : [...prev.requiredDepartmentIds, deptId],
    }));
  };

  const toggleYear = (yr) => {
    setForm((prev) => ({
      ...prev,
      requiredYearsOfStudy: prev.requiredYearsOfStudy.includes(yr)
        ? prev.requiredYearsOfStudy.filter((y) => y !== yr)
        : [...prev.requiredYearsOfStudy, yr],
    }));
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Opportunity title is required';
    if (!form.type) e.type = 'Opportunity type is required';
    if (form.requiredSkillIds.length === 0) {
      e.requiredSkillIds = 'At least one required skill must be selected';
    }
    if (form.durationWeeks && Number(form.durationWeeks) < 1) {
      e.durationWeeks = 'Duration must be at least 1 week';
    }
    if (form.minCgpa !== '') {
      const val = Number(form.minCgpa);
      if (Number.isNaN(val) || val < 0 || val > 10) {
        e.minCgpa = 'Minimum CGPA must be between 0.0 and 10.0';
      }
    }
    if (!isEdit && form.applicationDeadline) {
      const today = new Date().toISOString().split('T')[0];
      if (form.applicationDeadline <= today) {
        e.applicationDeadline = 'Application deadline must be a future date';
      }
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setErrors({});
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim() || null,
        type: form.type,
        mode: form.mode || 'ONSITE',
        location: form.location.trim() || null,
        durationWeeks: form.durationWeeks ? Number(form.durationWeeks) : null,
        stipendAmount: form.stipendAmount !== '' ? Number(form.stipendAmount) : null,
        stipendCurrency: form.stipendCurrency || 'INR',
        minCgpa: form.minCgpa !== '' ? Number(form.minCgpa) : null,
        applicationDeadline: form.applicationDeadline || null,
        requiredSkillIds: form.requiredSkillIds,
        requiredDepartmentIds: form.requiredDepartmentIds,
        requiredYearsOfStudy: form.requiredYearsOfStudy,
      };

      if (isEdit && existingOpportunity?.id) {
        await opportunityApi.update(existingOpportunity.id, payload);
        toast.success('Opportunity updated successfully!');
      } else {
        await opportunityApi.create(payload);
        toast.success('Opportunity published successfully!');
      }

      await queryClient.invalidateQueries({ queryKey: ['company', 'opportunities'] });
      await queryClient.invalidateQueries({ queryKey: ['opportunities'] });
      navigate('/company/opportunities');
    } catch (err) {
      setErrors(err.fieldErrors || {});
      toast.error(err.message || 'Failed to save opportunity.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageQueryState
      isLoading={skillsQuery.isLoading || deptsQuery.isLoading}
      isError={skillsQuery.isError || deptsQuery.isError}
      error={skillsQuery.error || deptsQuery.error}
      onRetry={() => {
        skillsQuery.refetch();
        deptsQuery.refetch();
      }}
      skeleton="cards"
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
          <div>
            <Button
              variant="ghost"
              size="sm"
              icon={ArrowLeft}
              onClick={() => navigate('/company/opportunities')}
              className="mb-2"
            >
              Back to My Opportunities
            </Button>
            <h1 className="text-3xl font-extrabold text-slate-900">
              {isEdit ? 'Edit Opportunity' : 'Post New Opportunity'}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {isEdit
                ? 'Update posting specifications, required skills, and eligibility rules'
                : 'New postings are published immediately with OPEN status for eligible student matching'}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          {/* Basic Details */}
          <Card>
            <CardBody>
              <div className="flex items-center gap-2 mb-5">
                <Briefcase size={18} className="text-indigo-600" />
                <h3 className="card-title">Role & Compensation Details</h3>
              </div>

              <Input
                label="Role Title"
                name="title"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                error={errors.title}
                placeholder="e.g. Junior Backend Developer Intern"
              />

              <Input
                label="Job Description"
                name="description"
                type="textarea"
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                error={errors.description}
                placeholder="Describe responsibilities, tech stack, and mentorship structure..."
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label="Opportunity Type"
                  name="type"
                  type="select"
                  required
                  options={OPPORTUNITY_TYPES}
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  error={errors.type}
                />
                <Input
                  label="Work Mode"
                  name="mode"
                  type="select"
                  options={OPPORTUNITY_MODES}
                  value={form.mode}
                  onChange={(e) => setForm({ ...form, mode: e.target.value })}
                />
                <Input
                  label="Location"
                  name="location"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="e.g. Bengaluru, India"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label="Duration (Weeks)"
                  name="durationWeeks"
                  type="number"
                  min="1"
                  value={form.durationWeeks}
                  onChange={(e) => setForm({ ...form, durationWeeks: e.target.value })}
                  error={errors.durationWeeks}
                />
                <Input
                  label="Stipend / Salary (INR)"
                  name="stipendAmount"
                  type="number"
                  min="0"
                  placeholder="e.g. 25000"
                  value={form.stipendAmount}
                  onChange={(e) => setForm({ ...form, stipendAmount: e.target.value })}
                />
                <Input
                  label="Application Deadline"
                  name="applicationDeadline"
                  type="date"
                  value={form.applicationDeadline}
                  onChange={(e) => setForm({ ...form, applicationDeadline: e.target.value })}
                  error={errors.applicationDeadline}
                />
              </div>
            </CardBody>
          </Card>

          {/* Required Skills */}
          <Card>
            <CardBody>
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <div>
                  <h3 className="card-title">Required Skills *</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Select at least 1 canonical skill from the master catalog for deterministic matching
                  </p>
                </div>
                <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
                  {selectedSkills.length} selected
                </span>
              </div>

              {selectedSkills.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4 p-3 rounded-lg bg-slate-50 border border-slate-200">
                  {selectedSkills.map((s) => (
                    <SkillBadge
                      key={s.id}
                      skill={s.name}
                      variant="matched"
                      removable
                      onRemove={() => toggleSkill(s.id)}
                    />
                  ))}
                </div>
              )}

              {errors.requiredSkillIds && (
                <p className="text-xs font-medium text-rose-600 mb-3">{errors.requiredSkillIds}</p>
              )}

              <div className="mb-3">
                <SearchBar
                  value={skillSearch}
                  onChange={setSkillSearch}
                  placeholder="Search master skills catalog..."
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-56 overflow-y-auto p-1">
                {filteredMasterSkills.length === 0 ? (
                  <div className="col-span-full text-center text-xs text-slate-500 py-4 flex items-center justify-center gap-2">
                    <Search size={14} /> No matching skills available
                  </div>
                ) : (
                  filteredMasterSkills.slice(0, 32).map((skill) => (
                    <button
                      key={skill.id}
                      type="button"
                      onClick={() => toggleSkill(skill.id)}
                      className="text-left p-2 rounded-md border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/50 transition text-xs"
                    >
                      <div className="font-semibold text-slate-900 truncate">+ {skill.name}</div>
                      <div className="text-slate-500 truncate">{skill.category || 'General'}</div>
                    </button>
                  ))
                )}
              </div>
            </CardBody>
          </Card>

          {/* Eligibility Criteria */}
          <Card>
            <CardBody>
              <div className="flex items-center gap-2 mb-5">
                <CheckSquare size={18} className="text-indigo-600" />
                <h3 className="card-title">Eligibility Criteria (Optional)</h3>
              </div>

              <div className="mb-5">
                <label className="form-label">
                  Eligible Academic Departments (leave unselected for All Branches)
                </label>
                <div className="flex flex-wrap gap-2">
                  {departments.map((d) => {
                    const checked = form.requiredDepartmentIds.includes(d.id);
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => toggleDepartment(d.id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                          checked
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        {d.code || d.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="form-label">
                    Eligible Study Years (leave unselected for All Years)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {[1, 2, 3, 4, 5].map((yr) => {
                      const checked = form.requiredYearsOfStudy.includes(yr);
                      return (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => toggleYear(yr)}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition ${
                            checked
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                          }`}
                        >
                          Year {yr}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <Input
                  label="Minimum CGPA (0.00 – 10.00)"
                  name="minCgpa"
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  placeholder="Leave blank for no minimum"
                  value={form.minCgpa}
                  onChange={(e) => setForm({ ...form, minCgpa: e.target.value })}
                  error={errors.minCgpa}
                />
              </div>

              <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-slate-100">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => navigate('/company/opportunities')}
                >
                  Cancel
                </Button>
                <Button variant="primary" type="submit" icon={Send} loading={submitting}>
                  {isEdit ? 'Save Changes' : 'Publish Opportunity'}
                </Button>
              </div>
            </CardBody>
          </Card>
        </div>
      </form>
    </PageQueryState>
  );
}
