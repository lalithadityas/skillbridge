import { useState } from 'react';
import { Users, Eye, X, Mail, Phone, Award, Briefcase, ExternalLink } from 'lucide-react';
import {
  useCollegeStudents,
  useCollegeDepartments,
  useDepartments,
  useStudentById,
} from '@/hooks/useData';
import { formatDate } from '@/utils/formatters';
import PageQueryState from '@/components/shared/PageQueryState';
import SearchBar from '@/components/ui/SearchBar';
import FilterDropdown from '@/components/ui/FilterDropdown';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import SkillBadge from '@/components/ui/SkillBadge';
import EmptyState from '@/components/ui/EmptyState';
import Pagination from '@/components/shared/Pagination';

function StudentProfileDrawer({ studentId, open, onClose }) {
  const { data: student, isLoading, isError, error, refetch } = useStudentById(open ? studentId : null);

  if (!open) return null;

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Student Academic Profile">
        <div className="drawer-header">
          <h2 className="text-lg font-bold text-slate-900">Student Academic Profile</h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close drawer">
            <X size={20} />
          </button>
        </div>

        <div className="drawer-body">
          <PageQueryState isLoading={isLoading} isError={isError} error={error} onRetry={refetch} skeleton="cards">
            {student && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900">{student.name}</h3>
                  <p className="text-xs text-slate-600 mt-1">
                    {[student.departmentName, student.collegeName].filter(Boolean).join(' • ')}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {student.yearOfStudy && <Badge variant="primary">Year {student.yearOfStudy}</Badge>}
                    {student.cgpa != null && <Badge variant="gray">CGPA {student.cgpa}</Badge>}
                  </div>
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
                </div>

                {student.careerInterests && (
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Career Interests</h4>
                    <p className="text-sm text-slate-700">{student.careerInterests}</p>
                  </div>
                )}

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Tagged Skills ({student.skills?.length || 0})
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {student.skills?.length ? (
                      student.skills.map((s) => <SkillBadge key={s.id || s.name} skill={s.name} variant="matched" />)
                    ) : (
                      <span className="text-xs text-slate-500">No skills tagged yet.</span>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                    <Briefcase size={13} /> Portfolio Projects ({student.projects?.length || 0})
                  </h4>
                  {student.projects?.length ? (
                    <div className="space-y-2">
                      {student.projects.map((p) => (
                        <div key={p.id} className="p-3 rounded-lg border border-slate-200 bg-slate-50">
                          <div className="text-sm font-bold text-slate-900">{p.title}</div>
                          {p.description && <p className="text-xs text-slate-600 mt-1">{p.description}</p>}
                          {p.projectUrl && (
                            <a href={p.projectUrl} target="_blank" rel="noreferrer" className="text-xs text-indigo-600 font-semibold hover:underline inline-flex items-center gap-1 mt-1">
                              View <ExternalLink size={11} />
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

export default function CollegeStudents() {
  const [search, setSearch] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [yearOfStudy, setYearOfStudy] = useState('');
  const [page, setPage] = useState(0);
  const [selectedStudentId, setSelectedStudentId] = useState(null);

  const deptBreakdownQuery = useCollegeDepartments();
  const masterDeptsQuery = useDepartments();
  const studentsQuery = useCollegeStudents({
    search: search.trim() || undefined,
    departmentId: departmentId || undefined,
    yearOfStudy: yearOfStudy || undefined,
    page,
    size: 10,
  });

  const deptSummary = deptBreakdownQuery.data || [];
  const masterDepts = masterDeptsQuery.data || [];
  const students = studentsQuery.data?.content || [];
  const pageInfo = studentsQuery.data?.page;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-slate-900">Student Roster & Departments</h1>
        <p className="text-sm text-slate-600 mt-1">
          Directory of enrolled students scoped to your college placement cell
        </p>
      </div>

      {deptSummary.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
          {deptSummary.map((d) => (
            <button
              key={d.departmentId}
              type="button"
              onClick={() => {
                setDepartmentId(
                  String(departmentId) === String(d.departmentId) ? '' : String(d.departmentId),
                );
                setPage(0);
              }}
              className={`text-left p-3.5 rounded-xl border transition ${
                String(departmentId) === String(d.departmentId)
                  ? 'border-indigo-600 bg-indigo-50'
                  : 'border-slate-200 bg-white hover:border-indigo-300'
              }`}
            >
              <div className="text-xs font-bold text-indigo-600">{d.departmentCode}</div>
              <div className="text-xl font-extrabold text-slate-900 mt-0.5">{d.studentCount}</div>
              <div className="text-xs text-slate-500 truncate">{d.departmentName}</div>
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-4 mb-6">
        <SearchBar
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(0);
          }}
          placeholder="Search enrolled students by name..."
        />
        <div className="flex flex-wrap gap-3">
          <FilterDropdown
            label="Department"
            options={[
              { value: '', label: 'All Departments' },
              ...masterDepts.map((d) => ({ value: String(d.id), label: `${d.name} (${d.code})` })),
            ]}
            value={departmentId}
            onChange={(v) => {
              setDepartmentId(v);
              setPage(0);
            }}
          />
          <FilterDropdown
            label="Year of Study"
            options={[
              { value: '', label: 'All Years' },
              ...[1, 2, 3, 4, 5].map((y) => ({ value: String(y), label: `Year ${y}` })),
            ]}
            value={yearOfStudy}
            onChange={(v) => {
              setYearOfStudy(v);
              setPage(0);
            }}
          />
        </div>
      </div>

      <PageQueryState
        isLoading={studentsQuery.isLoading}
        isError={studentsQuery.isError}
        error={studentsQuery.error}
        onRetry={studentsQuery.refetch}
        skeleton="table"
      >
        {students.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No students found"
            message="Students who register and select your college will appear here."
          />
        ) : (
          <>
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Department</th>
                      <th>Year</th>
                      <th>CGPA</th>
                      <th>Tagged Skills</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s) => {
                      const fullName = `${s.firstName || ''} ${s.lastName || ''}`.trim() || 'Student';
                      const initials = fullName
                        .split(' ')
                        .filter(Boolean)
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase();
                      return (
                        <tr key={s.id}>
                          <td>
                            <div className="flex items-center gap-3">
                              <div className="avatar avatar-sm">{initials}</div>
                              <span className="font-semibold text-slate-900">{fullName}</span>
                            </div>
                          </td>
                          <td>{s.departmentName || 'Unassigned'}</td>
                          <td>{s.yearOfStudy ? `Year ${s.yearOfStudy}` : '—'}</td>
                          <td>{s.cgpa ?? '—'}</td>
                          <td>
                            <Badge variant="primary">{s.skillCount ?? 0} skills</Badge>
                          </td>
                          <td>
                            <Button
                              variant="ghost"
                              size="sm"
                              icon={Eye}
                              onClick={() => setSelectedStudentId(s.id)}
                            >
                              View Profile
                            </Button>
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

      <StudentProfileDrawer
        studentId={selectedStudentId}
        open={Boolean(selectedStudentId)}
        onClose={() => setSelectedStudentId(null)}
      />
    </div>
  );
}
