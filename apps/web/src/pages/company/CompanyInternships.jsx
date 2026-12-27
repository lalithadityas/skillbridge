import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { GraduationCap, Calendar, MessageSquare, CheckCircle2, Edit3 } from 'lucide-react';
import { useCompanyInternships } from '@/hooks/useData';
import { internshipApi } from '@/api';
import { formatDate, getInternshipStatusMeta } from '@/utils/formatters';
import { useToast } from '@/components/ui/Toast';
import PageQueryState from '@/components/shared/PageQueryState';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card, { CardBody } from '@/components/ui/Card';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Pagination from '@/components/shared/Pagination';
import EmptyState from '@/components/ui/EmptyState';

export default function CompanyInternships() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(0);

  const [statusModal, setStatusModal] = useState({ open: false, item: null });
  const [statusForm, setStatusForm] = useState({ status: 'ONGOING', startDate: '', endDate: '' });
  const [savingStatus, setSavingStatus] = useState(false);

  const [feedbackModal, setFeedbackModal] = useState({ open: false, item: null });
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackError, setFeedbackError] = useState('');
  const [savingFeedback, setSavingFeedback] = useState(false);

  const { data: pageData, isLoading, isError, error, refetch } = useCompanyInternships({
    status: statusFilter || undefined,
    page,
    size: 10,
  });

  const internships = pageData?.content || [];
  const pageInfo = pageData?.page;

  const openStatusModal = (item) => {
    const defaultNext = item.status === 'UPCOMING' ? 'ONGOING' : 'COMPLETED';
    setStatusForm({
      status: item.status === 'COMPLETED' ? 'COMPLETED' : defaultNext,
      startDate: item.startDate || '',
      endDate: item.endDate || '',
    });
    setStatusModal({ open: true, item });
  };

  const handleSaveStatus = async () => {
    if (!statusModal.item) return;
    if (statusForm.startDate && statusForm.endDate && statusForm.endDate < statusForm.startDate) {
      toast.error('End date cannot be before start date.');
      return;
    }
    setSavingStatus(true);
    try {
      await internshipApi.updateStatus(statusModal.item.id, {
        status: statusForm.status,
        startDate: statusForm.startDate || null,
        endDate: statusForm.endDate || null,
      });
      await queryClient.invalidateQueries({ queryKey: ['company', 'internships'] });
      toast.success('Internship lifecycle updated.');
      setStatusModal({ open: false, item: null });
    } catch (err) {
      toast.error(err.message || 'Failed to update internship status.');
    } finally {
      setSavingStatus(false);
    }
  };

  const openFeedbackModal = (item) => {
    setFeedbackText('');
    setFeedbackError('');
    setFeedbackModal({ open: true, item });
  };

  const handleSubmitFeedback = async () => {
    if (!feedbackText.trim()) {
      setFeedbackError('Evaluation feedback text is required.');
      return;
    }
    setSavingFeedback(true);
    setFeedbackError('');
    try {
      await internshipApi.submitFeedback(feedbackModal.item.id, feedbackText.trim());
      await queryClient.invalidateQueries({ queryKey: ['company', 'internships'] });
      toast.success('Feedback submitted successfully! Visible to student and college.');
      setFeedbackModal({ open: false, item: null });
    } catch (err) {
      setFeedbackError(err.message || 'Failed to submit feedback.');
      toast.error(err.message || 'Failed to submit feedback.');
    } finally {
      setSavingFeedback(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-slate-900">Confirmed Interns & Outcomes</h1>
        <p className="text-sm text-slate-600 mt-1">
          Manage confirmed hires, update lifecycle status, and submit post-completion evaluation feedback
        </p>
      </div>

      <div className="tabs mb-6">
        {[
          { value: '', label: 'All Hires' },
          { value: 'UPCOMING', label: 'Upcoming' },
          { value: 'ONGOING', label: 'Ongoing' },
          { value: 'COMPLETED', label: 'Completed' },
        ].map((tab) => (
          <button
            key={tab.label}
            type="button"
            className={`tab ${statusFilter === tab.value ? 'active' : ''}`}
            onClick={() => {
              setStatusFilter(tab.value);
              setPage(0);
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <PageQueryState isLoading={isLoading} isError={isError} error={error} onRetry={refetch} skeleton="cards">
        {internships.length === 0 ? (
          <EmptyState
            icon={GraduationCap}
            title="No confirmed interns"
            message="Candidates marked as Selected in your opportunity pipelines will appear here."
          />
        ) : (
          <>
            <div className="flex flex-col gap-4">
              {internships.map((item) => {
                const statusMeta = getInternshipStatusMeta(item.status);
                const statusOptions =
                  item.status === 'UPCOMING'
                    ? ['ONGOING', 'COMPLETED']
                    : item.status === 'ONGOING'
                    ? ['COMPLETED']
                    : [];

                return (
                  <Card key={item.id}>
                    <CardBody>
                      <div className="flex items-start justify-between gap-4 flex-wrap">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h2 className="text-xl font-bold text-slate-900">{item.studentName}</h2>
                            <Badge variant={item.type === 'INTERNSHIP' ? 'blue' : 'accent'}>
                              {item.type || 'INTERNSHIP'}
                            </Badge>
                            <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                          </div>
                          <p className="text-sm font-medium text-slate-700 mt-1">{item.opportunityTitle}</p>
                          <p className="text-xs text-slate-500 mt-2 inline-flex items-center gap-1.5">
                            <Calendar size={13} />
                            {item.startDate || item.endDate
                              ? `${formatDate(item.startDate)} – ${formatDate(item.endDate)}`
                              : 'Start/end dates not yet scheduled'}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          {statusOptions.length > 0 && (
                            <Button
                              variant="outline"
                              size="sm"
                              icon={Edit3}
                              onClick={() => openStatusModal(item)}
                            >
                              Update Status
                            </Button>
                          )}

                          {item.feedbackSubmitted ? (
                            <span className="badge badge-success inline-flex items-center gap-1">
                              <CheckCircle2 size={13} /> Feedback Submitted
                            </span>
                          ) : (
                            <Button
                              variant="primary"
                              size="sm"
                              icon={MessageSquare}
                              disabled={item.status !== 'COMPLETED'}
                              title={
                                item.status !== 'COMPLETED'
                                  ? 'Feedback can only be submitted once status is COMPLETED'
                                  : 'Submit post-internship feedback'
                              }
                              onClick={() => openFeedbackModal(item)}
                            >
                              Submit Feedback
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardBody>
                  </Card>
                );
              })}
            </div>
            <Pagination pageInfo={pageInfo} onPageChange={setPage} />
          </>
        )}
      </PageQueryState>

      {/* Update Lifecycle Status Modal */}
      <Modal
        open={statusModal.open}
        onClose={() => setStatusModal({ open: false, item: null })}
        title="Update Internship Lifecycle"
        footer={
          <>
            <Button variant="ghost" onClick={() => setStatusModal({ open: false, item: null })}>
              Cancel
            </Button>
            <Button variant="primary" loading={savingStatus} onClick={handleSaveStatus}>
              Save Status
            </Button>
          </>
        }
      >
        {statusModal.item && (
          <div>
            <p className="text-sm text-slate-700 mb-4">
              Update outcome record for <strong>{statusModal.item.studentName}</strong> ({statusModal.item.opportunityTitle}).
            </p>
            <Input
              label="Target Status"
              name="status"
              type="select"
              value={statusForm.status}
              onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}
              options={(statusModal.item.status === 'UPCOMING'
                ? ['ONGOING', 'COMPLETED']
                : ['COMPLETED']
              ).map((s) => ({ value: s, label: getInternshipStatusMeta(s).label }))}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Start Date"
                name="startDate"
                type="date"
                value={statusForm.startDate}
                onChange={(e) => setStatusForm({ ...statusForm, startDate: e.target.value })}
              />
              <Input
                label="End Date"
                name="endDate"
                type="date"
                value={statusForm.endDate}
                onChange={(e) => setStatusForm({ ...statusForm, endDate: e.target.value })}
              />
            </div>
          </div>
        )}
      </Modal>

      {/* Submit Feedback Modal */}
      <Modal
        open={feedbackModal.open}
        onClose={() => setFeedbackModal({ open: false, item: null })}
        title="Submit Post-Completion Evaluation"
        footer={
          <>
            <Button variant="ghost" onClick={() => setFeedbackModal({ open: false, item: null })}>
              Cancel
            </Button>
            <Button variant="primary" loading={savingFeedback} onClick={handleSubmitFeedback}>
              Submit Evaluation
            </Button>
          </>
        }
      >
        {feedbackModal.item && (
          <div>
            <p className="text-sm text-slate-700 mb-4">
              Share qualitative evaluation feedback for <strong>{feedbackModal.item.studentName}</strong> (
              {feedbackModal.item.opportunityTitle}). This feedback is shared with the student and their college placement cell.
            </p>
            <Input
              label="Qualitative Feedback"
              name="feedbackText"
              type="textarea"
              rows={5}
              required
              placeholder="Summarize technical strengths, collaboration, and areas for curriculum/skill improvement..."
              value={feedbackText}
              onChange={(e) => {
                setFeedbackText(e.target.value);
                if (feedbackError) setFeedbackError('');
              }}
              error={feedbackError}
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
