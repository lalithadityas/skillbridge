import { useState, useMemo } from 'react';
import { MessageSquare, Search, Building2, GraduationCap } from 'lucide-react';
import { useCollegeFeedback } from '@/hooks/useData';
import { formatDate } from '@/utils/formatters';
import PageQueryState from '@/components/shared/PageQueryState';
import Card, { CardBody } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import SearchBar from '@/components/ui/SearchBar';
import EmptyState from '@/components/ui/EmptyState';
import Pagination from '@/components/shared/Pagination';

export default function CollegeFeedback() {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');

  const { data: pageData, isLoading, isError, error, refetch } = useCollegeFeedback({ page, size: 10 });
  const feedbackList = useMemo(() => pageData?.content || [], [pageData]);
  const pageInfo = pageData?.page;

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return feedbackList;
    return feedbackList.filter((item) =>
      `${item.studentName} ${item.departmentName} ${item.companyName} ${item.opportunityTitle} ${item.feedbackText}`
        .toLowerCase()
        .includes(term),
    );
  }, [feedbackList, search]);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Aggregated Company Feedback</h1>
          <p className="text-sm text-slate-600 mt-1">
            Qualitative post-internship employer evaluations for students enrolled at your college
          </p>
        </div>
        {pageInfo && (
          <Badge variant="primary">{pageInfo.totalElements} feedback records</Badge>
        )}
      </div>

      <div className="mb-6">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by student, department, company, or role..."
        />
      </div>

      <PageQueryState
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRetry={refetch}
        skeleton="cards"
      >
        {filtered.length === 0 ? (
          <EmptyState
            icon={search ? Search : MessageSquare}
            title="No company feedback found"
            message={
              search
                ? 'No feedback records match your search query.'
                : 'Employer evaluations submitted after completed student internships will appear here.'
            }
          />
        ) : (
          <>
            <div className="flex flex-col gap-4">
              {filtered.map((item) => (
                <Card key={item.id}>
                  <CardBody>
                    <div className="flex items-start justify-between gap-4 flex-wrap mb-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center gap-1.5 text-base font-bold text-slate-900">
                            <GraduationCap size={16} className="text-indigo-600" />
                            {item.studentName}
                          </span>
                          {item.departmentName && <Badge variant="gray">{item.departmentName}</Badge>}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-600 mt-1">
                          <Building2 size={13} className="text-slate-400" />
                          <span>
                            <strong>{item.companyName}</strong> — {item.opportunityTitle}
                          </span>
                        </div>
                      </div>
                      <span className="text-xs text-slate-500">
                        Submitted {formatDate(item.submittedAt)}
                      </span>
                    </div>

                    <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800 leading-relaxed">
                      {item.feedbackText}
                    </div>
                  </CardBody>
                </Card>
              ))}
            </div>
            <Pagination pageInfo={pageInfo} onPageChange={setPage} />
          </>
        )}
      </PageQueryState>
    </div>
  );
}
