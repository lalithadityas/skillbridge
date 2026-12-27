import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft, Users, Eye, ArrowRightCircle, XCircle, Download,
  X, Mail, Phone, ExternalLink, Award, Briefcase, AlertTriangle,
} from 'lucide-react';
import {
  useOpportunity,
  useOpportunityApplicants,
  useStudentById,
} from '@/hooks/useData';
import { applicationApi, studentApi } from '@/api';
import { NEXT_APPLICATION_STAGE } from '@/utils/constants';
import { formatDate, getApplicationStatusMeta } from '@/utils/formatters';
import { useToast } from '@/components/ui/Toast';
import PageQueryState from '@/components/shared/PageQueryState';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import EmptyState from '@/components/ui/EmptyState';
import SkillBadge from '@/components/ui/SkillBadge';
import Pagination from '@/components/shared/Pagination';

const STAGE_TABS = [
  { value: '', label: 'All Stages' },
  { value: 'APPLIED', label: 'Applied' },
  { value: 'UNDER_REVIEW', label: 'Under Review' },
  { value: 'SHORTLISTED', label: 'Shortlisted' },
  { value: 'INTERVIEW', label: 'Interview' },
  { value: 'SELECTED', label: 'Selected' },
  { value: 'REJECTED', label: 'Rejected' },
];

function CandidateDetailDrawer({ studentId, open, onClose, requiredSkillNames }) {
  const toast = useToast();
  const { data: student, isLoading, isError, error, refetch } = useStudentById(open ? studentId : null);
  const [downloading, setDownloading] = useState(false);

  if (!open) return null;

  const handleDownloadResume = async () => {
    setDownloading(true);
    try {
      await studentApi.downloadResume(studentId, `${student?.name || 'candidate'}-resume.pdf`);
    } catch (err) {
      toast.error(err.message || 'Unable to download resume.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Candidate Profile">
        <div className="drawer-header">
          <h2 className="text-lg font-bold text-slate-900">Candidate Profile</h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close drawer">
            <X size={20} />
          </button>
        </div>

        <div className="drawer-body">
          <PageQueryState isLoading={isLoading} isError={isError} error={error} onRetry={refetch} skeleton="cards">
            {student && (
              <div className="space-y-6">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-900">{student.name}</h3>
                    <p className="text-xs text-slate-600 mt-1">
                      {[student.collegeName, student.departmentName].filter(Boolean).join(' • ')}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {student.yearOfStudy && <Badge variant="primary">Year {student.yearOfStudy}</Badge>}
                      {student.cgpa != null && <Badge variant="gray">CGPA {student.cgpa}</Badge>}
                    </div>
                  </div>
                  {student.hasResume && (
                    <Button variant="primary" size="sm" icon={Download} loading={downloading} onClick={handleDownloadResume}>
                      Download Resume
                    </Button>
                  )}
                </div>

                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-slate-700">
                    <Mail size={14} className="text-slate-400" />
                    <span>{student.email}</span>
                  </div>
                  {student.phone && (
                    <div className="flex items-center gap-2 text-slate-700">
                      <Phone size={14} className="text-slate-400" />
                      <span>{student.phone}</span>
                    </div>
                  )}
                  <div className="flex gap-4 pt-1">
                    {student.githubUrl && (
                      <a href={student.githubUrl} target="_blank" rel="noreferrer" className="text-indigo-600 font-semibold hover:underline inline-flex items-center gap-1">
                        GitHub <ExternalLink size={11} />
                      </a>
                    )}
                    {student.portfolioUrl && (
                      <a href={student.portfolioUrl} target="_blank" rel="noreferrer" className="text-indigo-600 font-semibold hover:underline inline-flex items-center gap-1">
                        Portfolio <ExternalLink size={11} />
                      </a>
                    )}
                  </div>
                </div>

                {student.careerInterests && (
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Career Interests</h4>
                    <p className="text-sm text-slate-700">{student.careerInterests}</p>
                  </div>
                )}

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Current Skills ({student.skills?.length || 0})
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {(student.skills || []).map((s) => (
                      <SkillBadge
                        key={s.id || s.name}
                        skill={s.name}
                        variant={requiredSkillNames.has(s.name) ? 'matched' : 'default'}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                    <Briefcase size={13} /> Projects ({student.projects?.length || 0})
                  </h4>
                  {student.projects?.length ? (
                    <div className="space-y-2.5">
                      {student.projects.map((p) => (
                        <div key={p.id} className="p-3 rounded-lg border border-slate-200 bg-slate-50">
                          <div className="text-sm font-bold text-slate-900">{p.title}</div>
                          {p.description && <p className="text-xs text-slate-600 mt-1">{p.description}</p>}
                          {p.projectUrl && (
                            <a href={p.projectUrl} target="_blank" rel="noreferrer" className="text-xs text-indigo-600 font-semibold hover:underline inline-flex items-center gap-1 mt-1">
                              Link <ExternalLink size={11} />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">No projects listed.</p>
                  )}
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                    <Award size={13} /> Certifications ({student.certifications?.length || 0})
                  </h4>
                  {student.certifications?.length ? (
                    <div className="space-y-2">
                      {student.certifications.map((c) => (
                        <div key={c.id} className="p-3 rounded-lg border border-slate-200">
                          <div className="text-sm font-bold text-slate-900">{c.title}</div>
                          <div className="text-xs text-slate-500">
                            {[c.issuer, c.issuedDate ? formatDate(c.issuedDate) : null].filter(Boolean).join(' • ')}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">No certifications listed.</p>
                  )}
                </div>
              </div>
            )}
          </PageQueryState>
        </div>
      </div>
    </div>
  );
}

export default function OpportunityApplicants() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();

  const [stageFilter, setStageFilter] = useState('');
  const [page, setPage] = useState(0);
  const [drawerStudentId, setDrawerStudentId] = useState(null);

  const [transitionModal, setTransitionModal] = useState({ open: false, applicant: null, targetStatus: '' });
  const [updatingStage, setUpdatingStage] = useState(false);

  const oppQuery = useOpportunity(id);
  const applicantsQuery = useOpportunityApplicants(id, {
    status: stageFilter || undefined,
    eligibleOnly: true,
    page,
    size: 10,
  });

  const opp = oppQuery.data;
  const applicants = applicantsQuery.data?.content || [];
  const pageInfo = applicantsQuery.data?.page;
  const requiredSkillNames = new Set((opp?.requiredSkills || []).map((s) => s.name));

  const openTransitionModal = (applicant, targetStatus) => {
    setTransitionModal({ open: true, applicant, targetStatus });
  };

  const handleConfirmTransition = async () => {
    const { applicant, targetStatus } = transitionModal;
    if (!applicant || !targetStatus) return;

    setUpdatingStage(true);
    try {
      await applicationApi.updateStatus(applicant.applicationId, targetStatus);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['company', 'applicants'] }),
        queryClient.invalidateQueries({ queryKey: ['company', 'applications'] }),
        queryClient.invalidateQueries({ queryKey: ['company', 'internships'] }),
      ]);
      toast.success(
        targetStatus === 'SELECTED'
          ? `${applicant.studentName} marked Selected. Outcome record created.`
          : `${applicant.studentName} moved to ${getApplicationStatusMeta(targetStatus).label}.`,
      );
      setTransitionModal({ open: false, applicant: null, targetStatus: '' });
    } catch (err) {
      toast.error(err.message || 'Failed to update recruitment stage.');
    } finally {
      setUpdatingStage(false);
    }
  };

  return (
    <div>
      <Button
        variant="ghost"
        size="sm"
        icon={ArrowLeft}
        onClick={() => navigate('/company/opportunities')}
        className="mb-4"
      >
        Back to Opportunities
      </Button>

      <div className="mb-6 flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {opp ? `Applicants: ${opp.title}` : 'Opportunity Applicants'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Eligible applicants ranked automatically by skill match percentage descending
          </p>
        </div>
        {pageInfo && (
          <Badge variant="primary">{pageInfo.totalElements} eligible applicants</Badge>
        )}
      </div>

      <div className="tabs mb-6">
        {STAGE_TABS.map((tab) => (
          <button
            key={tab.label}
            type="button"
            className={`tab ${stageFilter === tab.value ? 'active' : ''}`}
            onClick={() => {
              setStageFilter(tab.value);
              setPage(0);
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <PageQueryState
        isLoading={applicantsQuery.isLoading || oppQuery.isLoading}
        isError={applicantsQuery.isError}
        error={applicantsQuery.error}
        onRetry={applicantsQuery.refetch}
        skeleton="table"
      >
        {applicants.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No applicants in this view"
            message="Eligible student applications will appear here ranked by skill match percentage."
          />
        ) : (
          <>
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Candidate</th>
                      <th>Department & Year</th>
                      <th>CGPA</th>
                      <th>Match %</th>
                      <th>Stage</th>
                      <th>Applied</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applicants.map((a) => {
                      const statusMeta = getApplicationStatusMeta(a.status);
                      const nextStage = NEXT_APPLICATION_STAGE[a.status];
                      const nextMeta = nextStage ? getApplicationStatusMeta(nextStage) : null;
                      const matchVal = Math.round(Number(a.matchPercentAtApply ?? 0));
                      const isTerminal = a.status === 'SELECTED' || a.status === 'REJECTED';

                      return (
                        <tr key={a.applicationId}>
                          <td>
                            <div className="font-semibold text-slate-900">{a.studentName}</div>
                            {a.hasResume && (
                              <span className="text-xs text-indigo-600 font-medium">Resume attached</span>
                            )}
                          </td>
                          <td>
                            {a.departmentName || '—'}
                            {a.yearOfStudy ? ` • Year ${a.yearOfStudy}` : ''}
                          </td>
                          <td>{a.cgpa ?? '—'}</td>
                          <td>
                            <span
                              className={`match-percentage-value text-sm ${
                                matchVal >= 75 ? 'match-high' : matchVal >= 50 ? 'match-medium' : 'match-low'
                              }`}
                            >
                              {matchVal}%
                            </span>
                          </td>
                          <td>
                            <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                          </td>
                          <td>{formatDate(a.appliedAt)}</td>
                          <td>
                            <div className="flex items-center gap-2 flex-wrap">
                              <Button
                                variant="ghost"
                                size="sm"
                                icon={Eye}
                                onClick={() => setDrawerStudentId(a.studentProfileId)}
                              >
                                Profile
                              </Button>
                              {!isTerminal && nextStage && (
                                <Button
                                  variant="primary"
                                  size="sm"
                                  icon={ArrowRightCircle}
                                  onClick={() => openTransitionModal(a, nextStage)}
                                >
                                  Move to {nextMeta.label}
                                </Button>
                              )}
                              {!isTerminal && (
                                <Button
                                  variant="danger"
                                  size="sm"
                                  icon={XCircle}
                                  onClick={() => openTransitionModal(a, 'REJECTED')}
                                >
                                  Reject
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            <Pagination pageInfo={pageInfo} onPageChange={setPage} />
          </>
        )}
      </PageQueryState>

      <CandidateDetailDrawer
        studentId={drawerStudentId}
        open={Boolean(drawerStudentId)}
        onClose={() => setDrawerStudentId(null)}
        requiredSkillNames={requiredSkillNames}
      />

      <Modal
        open={transitionModal.open}
        onClose={() => setTransitionModal({ open: false, applicant: null, targetStatus: '' })}
        title="Confirm Pipeline Stage Update"
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => setTransitionModal({ open: false, applicant: null, targetStatus: '' })}
            >
              Cancel
            </Button>
            <Button
              variant={transitionModal.targetStatus === 'REJECTED' ? 'danger' : 'primary'}
              loading={updatingStage}
              onClick={handleConfirmTransition}
            >
              Confirm Update
            </Button>
          </>
        }
      >
        {transitionModal.applicant && (
          <div className="space-y-4">
            <p className="text-sm text-slate-700">
              Advance <strong>{transitionModal.applicant.studentName}</strong> from{' '}
              <strong>{getApplicationStatusMeta(transitionModal.applicant.status).label}</strong> to{' '}
              <strong>{getApplicationStatusMeta(transitionModal.targetStatus).label}</strong>?
            </p>
            {transitionModal.targetStatus === 'SELECTED' && (
              <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 flex items-start gap-2.5 text-xs text-emerald-900">
                <AlertTriangle size={16} className="text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>
                  Marking as <strong>Selected</strong> will automatically create an active internship/placement outcome record for tracking and post-completion feedback.
                </span>
              </div>
            )}
            <p className="text-xs text-slate-500">
              Recruitment stage transitions are forward-only and cannot be reversed.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
