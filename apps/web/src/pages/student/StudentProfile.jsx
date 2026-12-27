import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Plus, Edit3, Mail, Phone, MapPin, Award, Briefcase, Save, X,
  User as UserIcon, Upload, Download, Trash2, FileText, ExternalLink,
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useStudentProfile, useMasterSkills, useDepartments } from '@/hooks/useData';
import { studentApi } from '@/api';
import { MAX_RESUME_BYTES, queryKeys } from '@/utils/constants';
import { formatDate } from '@/utils/formatters';
import PageQueryState from '@/components/shared/PageQueryState';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/Toast';
import Card, { CardBody } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import SkillBadge from '@/components/ui/SkillBadge';
import ProgressBar from '@/components/ui/ProgressBar';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';

const EMPTY_PROJECT = { id: null, title: '', description: '', projectUrl: '' };
const EMPTY_CERT = { id: null, title: '', issuer: '', issuedDate: '', certificateUrl: '' };

export default function StudentProfile() {
  const { updateUser } = useAuth();
  const queryClient = useQueryClient();
  const toast = useToast();
  const fileInputRef = useRef(null);

  const { data: studentProfile, isLoading, isError, error, refetch } = useStudentProfile();
  const masterSkillsQuery = useMasterSkills();
  const departmentsQuery = useDepartments();

  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editErrors, setEditErrors] = useState({});
  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    departmentId: '',
    yearOfStudy: '',
    cgpa: '',
    careerInterests: '',
    portfolioUrl: '',
    githubUrl: '',
  });

  const [addSkillOpen, setAddSkillOpen] = useState(false);
  const [selectedSkillId, setSelectedSkillId] = useState('');
  const [addingSkill, setAddingSkill] = useState(false);

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT);
  const [projectErrors, setProjectErrors] = useState({});
  const [savingProject, setSavingProject] = useState(false);

  const [certModalOpen, setCertModalOpen] = useState(false);
  const [certForm, setCertForm] = useState(EMPTY_CERT);
  const [certErrors, setCertErrors] = useState({});
  const [savingCert, setSavingCert] = useState(false);

  const [resumeBusy, setResumeBusy] = useState(false);

  const masterSkills = useMemo(() => masterSkillsQuery.data || [], [masterSkillsQuery.data]);
  const departments = useMemo(() => departmentsQuery.data || [], [departmentsQuery.data]);

  useEffect(() => {
    if (!studentProfile) return;
    setEditForm({
      firstName: studentProfile.firstName || '',
      lastName: studentProfile.lastName || '',
      phone: studentProfile.phone || '',
      departmentId: studentProfile.departmentId ? String(studentProfile.departmentId) : '',
      yearOfStudy: studentProfile.yearOfStudy ? String(studentProfile.yearOfStudy) : '',
      cgpa: studentProfile.cgpa !== null && studentProfile.cgpa !== undefined ? String(studentProfile.cgpa) : '',
      careerInterests: studentProfile.careerInterests || '',
      portfolioUrl: studentProfile.portfolioUrl || '',
      githubUrl: studentProfile.githubUrl || '',
    });
  }, [studentProfile]);

  const currentSkillIds = useMemo(
    () => new Set((studentProfile?.skills || []).map((s) => s.id).filter(Boolean)),
    [studentProfile?.skills],
  );

  const availableMasterSkills = useMemo(
    () => masterSkills.filter((s) => !currentSkillIds.has(s.id)),
    [masterSkills, currentSkillIds],
  );

  const invalidateStudentCaches = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.students.profile }),
      queryClient.invalidateQueries({ queryKey: queryKeys.students.skills }),
      queryClient.invalidateQueries({ queryKey: ['opportunities'] }),
    ]);
  };

  const handleSaveEdit = async () => {
    const errs = {};
    if (!editForm.firstName.trim()) errs.firstName = 'First name is required';
    if (editForm.cgpa !== '') {
      const cgpaVal = Number(editForm.cgpa);
      if (Number.isNaN(cgpaVal) || cgpaVal < 0 || cgpaVal > 10) {
        errs.cgpa = 'CGPA must be between 0.00 and 10.00';
      }
    }
    if (editForm.yearOfStudy !== '') {
      const yr = Number(editForm.yearOfStudy);
      if (Number.isNaN(yr) || yr < 1 || yr > 8) {
        errs.yearOfStudy = 'Year of study must be between 1 and 8';
      }
    }
    if (Object.keys(errs).length > 0) {
      setEditErrors(errs);
      return;
    }

    setSaving(true);
    setEditErrors({});
    try {
      const payload = {
        firstName: editForm.firstName.trim(),
        lastName: editForm.lastName.trim(),
        phone: editForm.phone.trim() || null,
        departmentId: editForm.departmentId ? Number(editForm.departmentId) : null,
        yearOfStudy: editForm.yearOfStudy ? Number(editForm.yearOfStudy) : null,
        cgpa: editForm.cgpa !== '' ? Number(editForm.cgpa) : null,
        careerInterests: editForm.careerInterests.trim() || null,
        portfolioUrl: editForm.portfolioUrl.trim() || null,
        githubUrl: editForm.githubUrl.trim() || null,
      };
      const updated = await studentApi.updateProfile(payload);
      updateUser({ name: updated.name, phone: updated.phone });
      await invalidateStudentCaches();
      toast.success('Profile updated successfully!');
      setEditOpen(false);
    } catch (err) {
      setEditErrors(err.fieldErrors || {});
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddSkill = async () => {
    if (!selectedSkillId) {
      toast.error('Please select a skill to add');
      return;
    }
    setAddingSkill(true);
    try {
      await studentApi.addSkill(Number(selectedSkillId));
      await invalidateStudentCaches();
      toast.success('Skill added successfully!');
      setSelectedSkillId('');
      setAddSkillOpen(false);
    } catch (err) {
      toast.error(err.message || 'Failed to add skill.');
    } finally {
      setAddingSkill(false);
    }
  };

  const handleRemoveSkill = async (skillItem) => {
    try {
      await studentApi.removeSkill(skillItem.id);
      await invalidateStudentCaches();
      toast.info(`Removed "${skillItem.name}"`);
    } catch (err) {
      toast.error(err.message || 'Failed to remove skill.');
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!allowedTypes.includes(file.type) && !['pdf', 'docx'].includes(ext)) {
      toast.error('Only PDF and DOCX documents are accepted.');
      return;
    }
    if (file.size > MAX_RESUME_BYTES) {
      toast.error('File size exceeds the 5 MB limit.');
      return;
    }

    setResumeBusy(true);
    try {
      await studentApi.uploadResume(file);
      await invalidateStudentCaches();
      toast.success('Resume uploaded successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to upload resume.');
    } finally {
      setResumeBusy(false);
    }
  };

  const handleResumeDownload = async () => {
    if (!studentProfile?.id) return;
    setResumeBusy(true);
    try {
      await studentApi.downloadResume(studentProfile.id, 'resume.pdf');
    } catch (err) {
      toast.error(err.message || 'Unable to download resume.');
    } finally {
      setResumeBusy(false);
    }
  };

  const handleResumeDelete = async () => {
    setResumeBusy(true);
    try {
      await studentApi.deleteResume();
      await invalidateStudentCaches();
      toast.info('Resume removed.');
    } catch (err) {
      toast.error(err.message || 'Failed to delete resume.');
    } finally {
      setResumeBusy(false);
    }
  };

  const handleSaveProject = async () => {
    const errs = {};
    if (!projectForm.title.trim()) errs.title = 'Project title is required';
    if (Object.keys(errs).length > 0) {
      setProjectErrors(errs);
      return;
    }
    setSavingProject(true);
    setProjectErrors({});
    try {
      const payload = {
        title: projectForm.title.trim(),
        description: projectForm.description.trim() || null,
        projectUrl: projectForm.projectUrl.trim() || null,
      };
      if (projectForm.id) {
        await studentApi.updateProject(projectForm.id, payload);
        toast.success('Project updated!');
      } else {
        await studentApi.addProject(payload);
        toast.success('Project added!');
      }
      await invalidateStudentCaches();
      setProjectModalOpen(false);
      setProjectForm(EMPTY_PROJECT);
    } catch (err) {
      setProjectErrors(err.fieldErrors || {});
      toast.error(err.message || 'Failed to save project.');
    } finally {
      setSavingProject(false);
    }
  };

  const handleDeleteProject = async (id) => {
    try {
      await studentApi.deleteProject(id);
      await invalidateStudentCaches();
      toast.info('Project deleted.');
    } catch (err) {
      toast.error(err.message || 'Failed to delete project.');
    }
  };

  const handleSaveCert = async () => {
    const errs = {};
    if (!certForm.title.trim()) errs.title = 'Certification title is required';
    if (Object.keys(errs).length > 0) {
      setCertErrors(errs);
      return;
    }
    setSavingCert(true);
    setCertErrors({});
    try {
      const payload = {
        title: certForm.title.trim(),
        issuer: certForm.issuer.trim() || null,
        issuedDate: certForm.issuedDate || null,
        certificateUrl: certForm.certificateUrl.trim() || null,
      };
      if (certForm.id) {
        await studentApi.updateCertification(certForm.id, payload);
        toast.success('Certification updated!');
      } else {
        await studentApi.addCertification(payload);
        toast.success('Certification added!');
      }
      await invalidateStudentCaches();
      setCertModalOpen(false);
      setCertForm(EMPTY_CERT);
    } catch (err) {
      setCertErrors(err.fieldErrors || {});
      toast.error(err.message || 'Failed to save certification.');
    } finally {
      setSavingCert(false);
    }
  };

  const handleDeleteCert = async (id) => {
    try {
      await studentApi.deleteCertification(id);
      await invalidateStudentCaches();
      toast.info('Certification deleted.');
    } catch (err) {
      toast.error(err.message || 'Failed to delete certification.');
    }
  };

  return (
    <PageQueryState
      isLoading={isLoading}
      isError={isError}
      error={error}
      onRetry={refetch}
      isEmpty={!studentProfile}
      emptyProps={{ title: 'Profile not available', message: 'Your student profile could not be loaded.' }}
      skeleton="cards"
    >
      {studentProfile && (
        <div>
          <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900">My Profile & Portfolio</h1>
              <p className="text-sm text-slate-600 mt-1">
                Manage academic details, resume, projects, and certifications
              </p>
            </div>
            <Button variant="primary" icon={Edit3} onClick={() => setEditOpen(true)}>
              Edit Profile
            </Button>
          </div>

          <Card className="mb-6">
            <CardBody>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold text-slate-900">Profile Completeness</h3>
                <span className="text-2xl font-extrabold text-indigo-600">
                  {studentProfile.profileCompletion}%
                </span>
              </div>
              <ProgressBar value={studentProfile.profileCompletion} showValue={false} height={10} />
              <p className="text-xs text-slate-500 mt-3">
                Academic details (department, year, CGPA) power opportunity eligibility checks.
              </p>
            </CardBody>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardBody>
                <h3 className="card-title mb-5">Personal & Institutional Info</h3>
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <UserIcon size={18} className="text-slate-400" />
                    <div>
                      <div className="text-xs font-semibold text-slate-400">FULL NAME</div>
                      <div className="text-sm font-semibold text-slate-900">{studentProfile.name}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail size={18} className="text-slate-400" />
                    <div>
                      <div className="text-xs font-semibold text-slate-400">EMAIL</div>
                      <div className="text-sm font-semibold text-slate-900">{studentProfile.email}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone size={18} className="text-slate-400" />
                    <div>
                      <div className="text-xs font-semibold text-slate-400">PHONE</div>
                      <div className="text-sm font-semibold text-slate-900">
                        {studentProfile.phone || 'Not provided'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin size={18} className="text-slate-400" />
                    <div>
                      <div className="text-xs font-semibold text-slate-400">AFFILIATED COLLEGE</div>
                      <div className="text-sm font-semibold text-slate-900">
                        {studentProfile.collegeName || 'Not specified'}
                      </div>
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <h3 className="card-title mb-5">Academic & Links</h3>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <div className="text-xs font-semibold text-slate-400">DEPARTMENT</div>
                    <div className="text-sm font-semibold text-slate-900">
                      {studentProfile.departmentName || 'Not specified'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-400">YEAR OF STUDY</div>
                    <div className="text-sm font-semibold text-slate-900">
                      {studentProfile.yearOfStudy ? `Year ${studentProfile.yearOfStudy}` : 'Not specified'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-400">CGPA</div>
                    <div className="text-sm font-semibold text-slate-900">
                      {studentProfile.cgpa != null ? `${studentProfile.cgpa} / 10.0` : 'Not specified'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-400">LINKS</div>
                    <div className="flex gap-3 mt-0.5 text-xs font-semibold text-indigo-600">
                      {studentProfile.githubUrl && (
                        <a href={studentProfile.githubUrl} target="_blank" rel="noreferrer" className="hover:underline inline-flex items-center gap-1">
                          GitHub <ExternalLink size={11} />
                        </a>
                      )}
                      {studentProfile.portfolioUrl && (
                        <a href={studentProfile.portfolioUrl} target="_blank" rel="noreferrer" className="hover:underline inline-flex items-center gap-1">
                          Portfolio <ExternalLink size={11} />
                        </a>
                      )}
                      {!studentProfile.githubUrl && !studentProfile.portfolioUrl && (
                        <span className="text-slate-400 font-normal">None added</span>
                      )}
                    </div>
                  </div>
                </div>
                {studentProfile.careerInterests && (
                  <div className="pt-3 border-t border-slate-100">
                    <div className="text-xs font-semibold text-slate-400 mb-1">CAREER INTERESTS</div>
                    <p className="text-sm text-slate-700">{studentProfile.careerInterests}</p>
                  </div>
                )}
              </CardBody>
            </Card>
          </div>

          {/* Resume Upload Widget (FR-STU-04) */}
          <Card className="mt-6">
            <CardBody>
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Resume Document</h3>
                    <p className="text-xs text-slate-500">
                      {studentProfile.hasResume
                        ? 'Resume uploaded (PDF/DOCX). Companies reviewing your applications can download it.'
                        : 'Upload a PDF or DOCX resume (max 5 MB).'}
                    </p>
                  </div>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  className="hidden"
                  onChange={handleResumeUpload}
                />

                <div className="flex items-center gap-2 flex-wrap">
                  {studentProfile.hasResume && (
                    <>
                      <Button variant="outline" size="sm" icon={Download} disabled={resumeBusy} onClick={handleResumeDownload}>
                        Download
                      </Button>
                      <Button variant="ghost" size="sm" icon={Trash2} disabled={resumeBusy} onClick={handleResumeDelete}>
                        Remove
                      </Button>
                    </>
                  )}
                  <Button
                    variant="primary"
                    size="sm"
                    icon={Upload}
                    loading={resumeBusy}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {studentProfile.hasResume ? 'Replace Resume' : 'Upload Resume'}
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Skills Section */}
          <Card className="mt-6">
            <CardBody>
              <div className="flex items-center justify-between mb-4">
                <h3 className="card-title">Current Skills ({studentProfile.skills.length})</h3>
                <Button variant="secondary" size="sm" icon={Plus} onClick={() => setAddSkillOpen(true)}>
                  Add Skill
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {studentProfile.skills.length > 0 ? (
                  studentProfile.skills.map((s) => (
                    <SkillBadge key={s.id || s.name} skill={s.name} removable onRemove={() => handleRemoveSkill(s)} />
                  ))
                ) : (
                  <p className="text-sm text-slate-500">
                    No skills added yet. Click &quot;Add Skill&quot; to start matching with opportunities.
                  </p>
                )}
              </div>
            </CardBody>
          </Card>

          {/* Projects Section (FR-STU-03) */}
          <Card className="mt-6">
            <CardBody>
              <div className="flex items-center justify-between mb-5">
                <h3 className="card-title">Portfolio Projects</h3>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={Plus}
                  onClick={() => {
                    setProjectForm(EMPTY_PROJECT);
                    setProjectErrors({});
                    setProjectModalOpen(true);
                  }}
                >
                  Add Project
                </Button>
              </div>
              <div className="flex flex-col gap-3">
                {studentProfile.projects.length > 0 ? (
                  studentProfile.projects.map((p) => (
                    <div
                      key={p.id}
                      className="p-4 rounded-lg border border-slate-200 bg-slate-50 flex items-start justify-between gap-4 flex-wrap"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Briefcase size={15} className="text-indigo-600" />
                          <h4 className="text-sm font-bold text-slate-900">{p.title}</h4>
                        </div>
                        {p.description && <p className="text-sm text-slate-600 mb-2">{p.description}</p>}
                        {p.projectUrl && (
                          <a
                            href={p.projectUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-semibold text-indigo-600 hover:underline inline-flex items-center gap-1"
                          >
                            View Project <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={Edit3}
                          aria-label={`Edit ${p.title}`}
                          onClick={() => {
                            setProjectForm({
                              id: p.id,
                              title: p.title || '',
                              description: p.description || '',
                              projectUrl: p.projectUrl || '',
                            });
                            setProjectErrors({});
                            setProjectModalOpen(true);
                          }}
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={Trash2}
                          aria-label={`Delete ${p.title}`}
                          onClick={() => handleDeleteProject(p.id)}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">
                    No projects added yet. Showcase your work to reviewing companies.
                  </p>
                )}
              </div>
            </CardBody>
          </Card>

          {/* Certifications Section (FR-STU-03) */}
          <Card className="mt-6">
            <CardBody>
              <div className="flex items-center justify-between mb-5">
                <h3 className="card-title">Certifications</h3>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={Plus}
                  onClick={() => {
                    setCertForm(EMPTY_CERT);
                    setCertErrors({});
                    setCertModalOpen(true);
                  }}
                >
                  Add Certification
                </Button>
              </div>
              <div className="flex flex-col gap-3">
                {studentProfile.certifications.length > 0 ? (
                  studentProfile.certifications.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 rounded-lg border border-slate-200 flex items-center justify-between gap-4 flex-wrap"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center flex-shrink-0">
                          <Award size={18} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900">{c.title}</div>
                          <div className="text-xs text-slate-500">
                            {[c.issuer, c.issuedDate ? formatDate(c.issuedDate) : null].filter(Boolean).join(' • ') ||
                              'Credential'}
                          </div>
                          {c.certificateUrl && (
                            <a
                              href={c.certificateUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs font-semibold text-indigo-600 hover:underline inline-flex items-center gap-1 mt-1"
                            >
                              View Credential <ExternalLink size={11} />
                            </a>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="success">Verified</Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={Edit3}
                          aria-label={`Edit ${c.title}`}
                          onClick={() => {
                            setCertForm({
                              id: c.id,
                              title: c.title || '',
                              issuer: c.issuer || '',
                              issuedDate: c.issuedDate || '',
                              certificateUrl: c.certificateUrl || '',
                            });
                            setCertErrors({});
                            setCertModalOpen(true);
                          }}
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={Trash2}
                          aria-label={`Delete ${c.title}`}
                          onClick={() => handleDeleteCert(c.id)}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">No certifications added yet.</p>
                )}
              </div>
            </CardBody>
          </Card>

          {/* Edit Profile Modal */}
          <Modal
            open={editOpen}
            onClose={() => setEditOpen(false)}
            title="Edit Academic & Personal Profile"
            size="lg"
            footer={
              <>
                <Button variant="ghost" icon={X} onClick={() => setEditOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" icon={Save} loading={saving} onClick={handleSaveEdit}>
                  Save Changes
                </Button>
              </>
            }
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="First Name"
                name="firstName"
                required
                value={editForm.firstName}
                onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                error={editErrors.firstName}
              />
              <Input
                label="Last Name"
                name="lastName"
                value={editForm.lastName}
                onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                error={editErrors.lastName}
              />
            </div>

            <Input
              label="Affiliated College (Read-only)"
              name="collegeName"
              value={studentProfile.collegeName || ''}
              disabled
              hint="College affiliation is fixed at registration."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Department / Branch"
                name="departmentId"
                type="select"
                value={editForm.departmentId}
                onChange={(e) => setEditForm({ ...editForm, departmentId: e.target.value })}
                options={departments.map((d) => ({ value: String(d.id), label: `${d.name} (${d.code})` }))}
              />
              <Input
                label="Phone Number"
                name="phone"
                icon={Phone}
                placeholder="+91 98765 43210"
                value={editForm.phone}
                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                error={editErrors.phone}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Year of Study (1–8)"
                name="yearOfStudy"
                type="select"
                value={editForm.yearOfStudy}
                onChange={(e) => setEditForm({ ...editForm, yearOfStudy: e.target.value })}
                error={editErrors.yearOfStudy}
                options={[1, 2, 3, 4, 5, 6, 7, 8].map((y) => ({ value: String(y), label: `Year ${y}` }))}
              />
              <Input
                label="CGPA (0.00 – 10.00)"
                name="cgpa"
                type="number"
                step="0.01"
                min="0"
                max="10"
                placeholder="8.50"
                value={editForm.cgpa}
                onChange={(e) => setEditForm({ ...editForm, cgpa: e.target.value })}
                error={editErrors.cgpa}
              />
            </div>

            <Input
              label="Career Interests"
              name="careerInterests"
              type="textarea"
              placeholder="Backend engineering, cloud infrastructure, distributed systems..."
              value={editForm.careerInterests}
              onChange={(e) => setEditForm({ ...editForm, careerInterests: e.target.value })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Portfolio URL"
                name="portfolioUrl"
                placeholder="https://yourportfolio.dev"
                value={editForm.portfolioUrl}
                onChange={(e) => setEditForm({ ...editForm, portfolioUrl: e.target.value })}
                error={editErrors.portfolioUrl}
              />
              <Input
                label="GitHub URL"
                name="githubUrl"
                placeholder="https://github.com/username"
                value={editForm.githubUrl}
                onChange={(e) => setEditForm({ ...editForm, githubUrl: e.target.value })}
                error={editErrors.githubUrl}
              />
            </div>
          </Modal>

          {/* Add Skill Modal */}
          <Modal
            open={addSkillOpen}
            onClose={() => setAddSkillOpen(false)}
            title="Add Skill from Master Catalog"
            footer={
              <>
                <Button variant="ghost" onClick={() => setAddSkillOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" icon={Plus} loading={addingSkill} onClick={handleAddSkill}>
                  Add Skill
                </Button>
              </>
            }
          >
            {availableMasterSkills.length > 0 ? (
              <Input
                label="Select Skill"
                name="skillId"
                type="select"
                value={selectedSkillId}
                onChange={(e) => setSelectedSkillId(e.target.value)}
                options={availableMasterSkills.map((s) => ({
                  value: String(s.id),
                  label: `${s.name} (${s.category || 'General'})`,
                }))}
              />
            ) : (
              <p className="text-sm text-slate-600">
                All active master skills are already added to your profile.
              </p>
            )}
          </Modal>

          {/* Project Add/Edit Modal */}
          <Modal
            open={projectModalOpen}
            onClose={() => setProjectModalOpen(false)}
            title={projectForm.id ? 'Edit Project' : 'Add Project'}
            footer={
              <>
                <Button variant="ghost" onClick={() => setProjectModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" icon={Save} loading={savingProject} onClick={handleSaveProject}>
                  Save Project
                </Button>
              </>
            }
          >
            <Input
              label="Project Title"
              name="title"
              required
              value={projectForm.title}
              onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
              error={projectErrors.title}
              placeholder="e.g. SkillBridge Analytics Portal"
            />
            <Input
              label="Description"
              name="description"
              type="textarea"
              value={projectForm.description}
              onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
              placeholder="Briefly describe architecture, stack, and outcomes..."
            />
            <Input
              label="Project / GitHub URL"
              name="projectUrl"
              value={projectForm.projectUrl}
              onChange={(e) => setProjectForm({ ...projectForm, projectUrl: e.target.value })}
              error={projectErrors.projectUrl}
              placeholder="https://github.com/username/project"
            />
          </Modal>

          {/* Certification Add/Edit Modal */}
          <Modal
            open={certModalOpen}
            onClose={() => setCertModalOpen(false)}
            title={certForm.id ? 'Edit Certification' : 'Add Certification'}
            footer={
              <>
                <Button variant="ghost" onClick={() => setCertModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" icon={Save} loading={savingCert} onClick={handleSaveCert}>
                  Save Certification
                </Button>
              </>
            }
          >
            <Input
              label="Certification Title"
              name="title"
              required
              value={certForm.title}
              onChange={(e) => setCertForm({ ...certForm, title: e.target.value })}
              error={certErrors.title}
              placeholder="e.g. AWS Certified Cloud Practitioner"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Issuing Organization"
                name="issuer"
                value={certForm.issuer}
                onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
                placeholder="e.g. Amazon Web Services"
              />
              <Input
                label="Issued Date"
                name="issuedDate"
                type="date"
                value={certForm.issuedDate}
                onChange={(e) => setCertForm({ ...certForm, issuedDate: e.target.value })}
              />
            </div>
            <Input
              label="Credential URL"
              name="certificateUrl"
              value={certForm.certificateUrl}
              onChange={(e) => setCertForm({ ...certForm, certificateUrl: e.target.value })}
              error={certErrors.certificateUrl}
              placeholder="https://verify.example.com/cert/123"
            />
          </Modal>
        </div>
      )}
    </PageQueryState>
  );
}
