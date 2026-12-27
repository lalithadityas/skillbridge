import { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  MapPin, Clock, Briefcase, CheckCircle2, XCircle, ArrowLeft,
  FileText, AlertTriangle, Globe, Calendar,
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useOpportunity, useStudentApplications, useStudentProfile } from '@/hooks/useData';
import { applicationApi } from '@/api';
import { queryKeys } from '@/utils/constants';
import { formatCurrencyINR, formatDate, getApplicationStatusMeta } from '@/utils/formatters';
import PageQueryState from '@/components/shared/PageQueryState';
import { useToast } from '@/components/ui/Toast';
import MatchScore from '@/components/ui/MatchScore';
import SkillBadge from '@/components/ui/SkillBadge';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import EmptyState from '@/components/ui/EmptyState';
import VerificationBadge from '@/components/shared/VerificationBadge';
import DisclaimerBanner from '@/components/shared/DisclaimerBanner';

export default function OpportunityDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();

  const { data: opp, isLoading, isError, error, refetch } = useOpportunity(id);
  const { data: appsPage } = useStudentApplications({ page: 0, size: 100 });
  const { data: studentProfile } = useStudentProfile();

  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const existingApplication = useMemo(() => {
    const apps = appsPage?.content || [];
    return apps.find((a) => String(a.opportunityId) === String(id)) || null;
  }, [appsPage, id]);

  const matchBreakdown = opp?.matchBreakdown;
  const matchedSkills = matchBreakdown?.matchedSkills || [];
  const missingSkills = matchBreakdown?.missingSkills || [];
  const matchedNames = new Set(matchedSkills.map((s) => s.name));
  const matchPercent = matchBreakdown?.matchPercent ?? 0;
  const isEligible = matchBreakdown?.isEligible ?? true;
  const ineligibilityReasons = matchBreakdown?.ineligibilityReasons || [];

  const isClosed = opp?.status === 'CLOSED';
  const deadlinePassed =
    opp?.applicationDeadline && new Date(opp.applicationDeadline) < new Date(new Date().toDateString());
  const canApply = !existingApplication && isEligible && !isClosed && !deadlinePassed;

  const handleConfirmApply = async () => {
    setSubmitting(true);
    try {
      await applicationApi.submit(opp.id);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['students', 'applications'] }),
        queryClient.invalidateQueries({ queryKey: queryKeys.opportunities.detail(id) }),
        queryClient.invalidateQueries({ queryKey: ['opportunities'] }),
      ]);
      toast.success('Application submitted! Track status in My Applications.');
      setApplyModalOpen(false);
    } catch (err) {
      toast.error(err.message || 'Unable to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageQueryState isLoading={isLoading} isError={isError} error={error} onRetry={refetch} skeleton="cards">
      {!opp ? (
        <EmptyState
          icon={Briefcase}
          title="Opportunity not found"
          message="This opportunity may have been closed or removed."
          action={<Button onClick={() => navigate('/student/opportunities')}>Back to Opportunities</Button>}
        />
      ) : (
        <div>
          <Button
            variant="ghost"
            size="sm"
            icon={ArrowLeft}
            onClick={() => navigate('/student/opportunities')}
            className="mb-6"
          >
            Back to Opportunities
          </Button>

          {/* Hero Header */}
          <div className="card p-6 sm:p-8 mb-6">
            <div className="flex items-start gap-4 flex-wrap">
              <div className="opportunity-logo" style={{ width: 64, height: 64, fontSize: 'var(--text-2xl)' }}>
                {(opp.companyName || 'C').charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{opp.title}</h1>
                  <Badge variant={opp.status === 'OPEN' ? 'success' : 'gray'}>{opp.status}</Badge>
                </div>
                <div className="flex items-center gap-3 mt-2 flex-wrap">
                  <span className="text-base font-semibold text-slate-700">{opp.companyName}</span>
                  {opp.companyVerificationStatus && (
                    <VerificationBadge status={opp.companyVerificationStatus} />
                  )}
                  <Badge variant={opp.type === 'INTERNSHIP' ? 'blue' : 'accent'}>{opp.type}</Badge>
                  {opp.mode && <Badge variant="gray">{opp.mode}</Badge>}
                </div>
                <div className="flex items-center gap-4 mt-4 flex-wrap text-sm text-slate-600">
                  {opp.location && (
                    <span className="flex items-center gap-1.5">
                      <MapPin size={14} className="text-slate-400" /> {opp.location}
                    </span>
                  )}
                  {opp.durationWeeks && (
                    <span className="flex items-center gap-1.5">
                      <Calendar size={14} className="text-slate-400" /> {opp.durationWeeks} weeks
                    </span>
                  )}
                  <span className="flex items-center gap-1.5">
                    <Briefcase size={14} className="text-slate-400" />{' '}
                    {formatCurrencyINR(opp.stipendAmount, opp.stipendCurrency)}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock size={14} className="text-slate-400" /> Deadline: {formatDate(opp.applicationDeadline)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-end gap-2">
                {existingApplication ? (
                  <div className="flex flex-col items-end gap-1.5">
                    <Badge variant={getApplicationStatusMeta(existingApplication.status).variant}>
                      Applied — {getApplicationStatusMeta(existingApplication.status).label}
                    </Badge>
                    <Link to="/student/applications" className="text-xs font-semibold text-indigo-600 hover:underline">
                      Track Application →
                    </Link>
                  </div>
                ) : (
                  <Button
                    variant="primary"
                    size="lg"
                    icon={FileText}
                    disabled={!canApply}
                    onClick={() => setApplyModalOpen(true)}
                  >
                    {isClosed || deadlinePassed
                      ? 'Closed'
                      : !isEligible
                      ? 'Not Eligible'
                      : 'Apply Now'}
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: Description, Required Skills, Eligibility */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              <div className="card p-6">
                <h3 className="card-title mb-3">Role Description</h3>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {opp.description || 'No detailed description provided.'}
                </p>
                {opp.companyWebsite && (
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <a
                      href={opp.companyWebsite}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      <Globe size={13} /> Company Website ({opp.companyWebsite})
                    </a>
                  </div>
                )}
              </div>

              <div className="card p-6">
                <h3 className="card-title mb-3">Required Skills ({(opp.requiredSkills || []).length})</h3>
                <div className="flex flex-wrap gap-2">
                  {(opp.requiredSkills || []).map((s) => (
                    <SkillBadge
                      key={s.id}
                      skill={s.name}
                      variant={matchedNames.has(s.name) ? 'matched' : 'missing'}
                    />
                  ))}
                </div>
              </div>

              <div className="card p-6">
                <h3 className="card-title mb-4">Eligibility Criteria</h3>

                {!isEligible && ineligibilityReasons.length > 0 && (
                  <div className="mb-4 p-3.5 rounded-lg border border-amber-200 bg-amber-50 flex items-start gap-2.5">
                    <AlertTriangle size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
                    <div className="text-xs text-amber-900">
                      <div className="font-bold mb-1">You currently do not meet all eligibility criteria:</div>
                      <ul className="list-disc ml-4">
                        {ineligibilityReasons.map((reason) => (
                          <li key={reason}>{reason}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="text-xs font-semibold text-slate-400 mb-1">ELIGIBLE BRANCHES</div>
                    <div className="text-sm font-semibold text-slate-900">
                      {opp.eligibleDepartments?.length
                        ? opp.eligibleDepartments.map((d) => d.code || d.name).join(', ')
                        : 'All Branches'}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="text-xs font-semibold text-slate-400 mb-1">ELIGIBLE YEARS</div>
                    <div className="text-sm font-semibold text-slate-900">
                      {opp.eligibleYears?.length
                        ? opp.eligibleYears.map((y) => `Year ${y}`).join(', ')
                        : 'All Years'}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="text-xs font-semibold text-slate-400 mb-1">MINIMUM CGPA</div>
                    <div className="text-sm font-semibold text-slate-900">
                      {opp.minCgpa != null && Number(opp.minCgpa) > 0 ? `${opp.minCgpa} / 10.0` : 'No minimum'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Match Breakdown */}
            <div>
              <div className="card p-6 text-center">
                <h3 className="card-title mb-5">Your Skill Match Breakdown</h3>
                <div className="flex justify-center mb-5">
                  <MatchScore
                    percentage={matchPercent}
                    size={150}
                    matchedCount={matchedSkills.length}
                    requiredCount={(opp.requiredSkills || []).length}
                  />
                </div>

                <div className="text-left space-y-4 mb-5">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle2 size={15} className="text-emerald-600" />
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Matched Skills ({matchedSkills.length})
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {matchedSkills.length > 0 ? (
                        matchedSkills.map((s) => <SkillBadge key={s.id} skill={s.name} variant="matched" />)
                      ) : (
                        <span className="text-xs text-slate-500">None yet</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <XCircle size={15} className="text-rose-600" />
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Missing Skills ({missingSkills.length})
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {missingSkills.length > 0 ? (
                        missingSkills.map((s) => <SkillBadge key={s.id} skill={s.name} variant="missing" />)
                      ) : (
                        <span className="text-xs text-emerald-700 font-medium">All required skills covered!</span>
                      )}
                    </div>
                  </div>
                </div>

                <DisclaimerBanner className="text-left mb-5" />

                {!existingApplication && (
                  <Button
                    variant="primary"
                    fullWidth
                    size="lg"
                    icon={FileText}
                    disabled={!canApply}
                    onClick={() => setApplyModalOpen(true)}
                  >
                    {isClosed || deadlinePassed ? 'Applications Closed' : !isEligible ? 'Ineligible to Apply' : 'Apply Now'}
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Application Confirmation Modal */}
          <Modal
            open={applyModalOpen}
            onClose={() => setApplyModalOpen(false)}
            title="Confirm Application Submission"
            footer={
              <>
                <Button variant="ghost" onClick={() => setApplyModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" loading={submitting} onClick={handleConfirmApply}>
                  Confirm Submission
                </Button>
              </>
            }
          >
            <div className="space-y-4">
              <p className="text-sm text-slate-700">
                You are applying to <strong>{opp.title}</strong> at <strong>{opp.companyName}</strong>.
              </p>

              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Applicant</span>
                  <span className="font-semibold text-slate-900">{studentProfile?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Department & CGPA</span>
                  <span className="font-semibold text-slate-900">
                    {studentProfile?.departmentCode || studentProfile?.departmentName || 'N/A'} • CGPA{' '}
                    {studentProfile?.cgpa ?? 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Resume Attached</span>
                  <span className="font-semibold text-slate-900">
                    {studentProfile?.hasResume ? 'Yes' : 'Not uploaded'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Skill Match Snapshot</span>
                  <span className="font-bold text-indigo-600">{Math.round(Number(matchPercent))}%</span>
                </div>
              </div>

              <p className="text-xs text-slate-500">
                Your current skill match percentage ({Math.round(Number(matchPercent))}%) will be recorded as a snapshot
                with this application.
              </p>
            </div>
          </Modal>
        </div>
      )}
    </PageQueryState>
  );
}
