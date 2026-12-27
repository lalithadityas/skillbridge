import { useState } from 'react';
import { GraduationCap, MessageSquare, Calendar } from 'lucide-react';
import PageQueryState from '@/components/shared/PageQueryState';
import Badge from '@/components/ui/Badge';
import Card, { CardBody } from '@/components/ui/Card';
import { useStudentInternships, useInternshipFeedback } from '@/hooks/useData';
import { formatDate, getInternshipStatusMeta } from '@/utils/formatters';

function InternshipFeedbackCard({ internshipId }) {
  const { data: feedback, isLoading, isError } = useInternshipFeedback(internshipId, true);

  if (isLoading) {
    return <div className="skeleton h-16 w-full mt-4" />;
  }
  if (isError || !feedback) {
    return null;
  }

  return (
    <div className="mt-4 p-4 rounded-lg bg-emerald-50/70 border border-emerald-200">
      <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 uppercase tracking-wider">
          <MessageSquare size={14} /> Employer Evaluation Feedback
        </span>
        <span className="text-xs text-emerald-700">
          Submitted {formatDate(feedback.submittedAt)}
        </span>
      </div>
      <p className="text-sm text-slate-800 leading-relaxed">{feedback.feedbackText}</p>
    </div>
  );
}

export default function StudentInternships() {
  const { data: internships = [], isLoading, isError, error, refetch } = useStudentInternships();
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filtered =
    statusFilter === 'ALL'
      ? internships
      : internships.filter((item) => item.status === statusFilter);

  return (
    <PageQueryState
      isLoading={isLoading}
      isError={isError}
      error={error}
      onRetry={refetch}
      skeleton="cards"
      isEmpty={!internships.length}
      emptyProps={{
        icon: GraduationCap,
        title: 'No confirmed internships or placements',
        message: 'When an employer marks your application as Selected, your outcome record and completion feedback will appear here.',
      }}
    >
      <div>
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-slate-900">My Internships & Placements</h1>
          <p className="text-sm text-slate-600 mt-1">
            Track confirmed outcomes and read employer feedback upon completion
          </p>
        </div>

        <div className="tabs mb-6">
          {['ALL', 'UPCOMING', 'ONGOING', 'COMPLETED'].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`tab ${statusFilter === tab ? 'active' : ''}`}
              onClick={() => setStatusFilter(tab)}
            >
              {tab === 'ALL' ? 'All Outcomes' : getInternshipStatusMeta(tab).label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-4">
          {filtered.map((item) => {
            const statusMeta = getInternshipStatusMeta(item.status);
            return (
              <Card key={item.id}>
                <CardBody>
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-xl font-bold text-slate-900">{item.opportunityTitle}</h2>
                        <Badge variant={item.type === 'INTERNSHIP' ? 'blue' : 'accent'}>
                          {item.type || 'INTERNSHIP'}
                        </Badge>
                      </div>
                      <p className="text-sm font-medium text-slate-700 mt-1">{item.companyName}</p>
                      <p className="text-xs text-slate-500 mt-2 inline-flex items-center gap-1.5">
                        <Calendar size={13} />
                        {item.startDate || item.endDate
                          ? `${formatDate(item.startDate)} – ${formatDate(item.endDate)}`
                          : 'Dates to be announced by employer'}
                      </p>
                    </div>
                    <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                  </div>

                  {item.status === 'COMPLETED' && item.feedbackSubmitted && (
                    <InternshipFeedbackCard internshipId={item.id} />
                  )}
                </CardBody>
              </Card>
            );
          })}
        </div>
      </div>
    </PageQueryState>
  );
}
