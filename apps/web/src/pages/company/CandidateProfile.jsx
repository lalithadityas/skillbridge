import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, GraduationCap, Award, Briefcase, Download, ExternalLink } from 'lucide-react';
import { useStudentById } from '@/hooks/useData';
import { studentApi } from '@/api';
import { formatDate } from '@/utils/formatters';
import { useToast } from '@/components/ui/Toast';
import PageQueryState from '@/components/shared/PageQueryState';
import SkillBadge from '@/components/ui/SkillBadge';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card, { CardBody } from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';

export default function CandidateProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { data: student, isLoading, isError, error, refetch } = useStudentById(id);
  const [downloading, setDownloading] = useState(false);

  const handleDownloadResume = async () => {
    setDownloading(true);
    try {
      await studentApi.downloadResume(id, `${student?.name || 'candidate'}-resume.pdf`);
    } catch (err) {
      toast.error(err.message || 'Unable to download resume.');
    } finally {
      setDownloading(false);
    }
  };

  const initials = (student?.name || 'C')
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <PageQueryState isLoading={isLoading} isError={isError} error={error} onRetry={refetch} skeleton="cards">
      {!student ? (
        <EmptyState
          icon={Briefcase}
          title="Candidate not found"
          message="This candidate profile is unavailable or you do not have access."
          action={<Button onClick={() => navigate('/company/candidates')}>Back to Applicants</Button>}
        />
      ) : (
        <div>
          <Button
            variant="ghost"
            size="sm"
            icon={ArrowLeft}
            onClick={() => navigate(-1)}
            className="mb-6"
          >
            Back
          </Button>

          <Card className="mb-6">
            <CardBody>
              <div className="flex items-start gap-4 flex-wrap justify-between">
                <div className="flex items-start gap-4 flex-wrap">
                  <div className="avatar avatar-xl">{initials}</div>
                  <div>
                    <h1 className="text-2xl font-extrabold text-slate-900">{student.name}</h1>
                    <div className="flex items-center gap-4 mt-2 flex-wrap text-sm text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <Mail size={14} /> {student.email}
                      </span>
                      {student.phone && (
                        <span className="inline-flex items-center gap-1.5">
                          <Phone size={14} /> {student.phone}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-3 flex-wrap">
                      {student.departmentName && <Badge variant="primary">{student.departmentName}</Badge>}
                      {student.cgpa != null && <Badge variant="gray">CGPA: {student.cgpa}</Badge>}
                      {student.yearOfStudy && <Badge variant="accent">Year {student.yearOfStudy}</Badge>}
                    </div>
                  </div>
                </div>

                {student.hasResume && (
                  <Button variant="primary" icon={Download} loading={downloading} onClick={handleDownloadResume}>
                    Download Resume
                  </Button>
                )}
              </div>
            </CardBody>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 flex flex-col gap-6">
              <Card>
                <CardBody>
                  <div className="flex items-center gap-2 mb-4">
                    <GraduationCap size={18} className="text-indigo-600" />
                    <h3 className="card-title">Academic & Profile Summary</h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-xs font-semibold text-slate-400">COLLEGE</div>
                      <div className="font-semibold text-slate-900">{student.collegeName || '—'}</div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-400">DEPARTMENT</div>
                      <div className="font-semibold text-slate-900">{student.departmentName || '—'}</div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-400">YEAR OF STUDY</div>
                      <div className="font-semibold text-slate-900">
                        {student.yearOfStudy ? `Year ${student.yearOfStudy}` : '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-400">CGPA</div>
                      <div className="font-semibold text-slate-900">{student.cgpa ?? '—'}</div>
                    </div>
                  </div>
                  {student.careerInterests && (
                    <div className="mt-4 pt-4 border-t border-slate-100">
                      <div className="text-xs font-semibold text-slate-400 mb-1">CAREER INTERESTS</div>
                      <p className="text-sm text-slate-700">{student.careerInterests}</p>
                    </div>
                  )}
                </CardBody>
              </Card>

              <Card>
                <CardBody>
                  <h3 className="card-title mb-4">Skills ({student.skills?.length || 0})</h3>
                  {student.skills?.length ? (
                    <div className="flex flex-wrap gap-2">
                      {student.skills.map((s) => (
                        <SkillBadge key={s.id || s.name} skill={s.name} variant="matched" />
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">No skills listed.</p>
                  )}
                </CardBody>
              </Card>

              <Card>
                <CardBody>
                  <h3 className="card-title mb-4">Projects</h3>
                  {student.projects?.length ? (
                    <div className="flex flex-col gap-3">
                      {student.projects.map((p) => (
                        <div key={p.id} className="p-4 rounded-lg border border-slate-200 bg-slate-50">
                          <div className="flex items-center gap-2 mb-1">
                            <Briefcase size={15} className="text-indigo-600" />
                            <h4 className="text-sm font-bold text-slate-900">{p.title}</h4>
                          </div>
                          {p.description && <p className="text-sm text-slate-600 mb-2">{p.description}</p>}
                          {p.projectUrl && (
                            <a href={p.projectUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold text-indigo-600 hover:underline inline-flex items-center gap-1">
                              View Project <ExternalLink size={11} />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">No projects listed.</p>
                  )}
                </CardBody>
              </Card>
            </div>

            <div className="flex flex-col gap-6">
              <Card>
                <CardBody>
                  <h3 className="card-title mb-4">Certifications</h3>
                  {student.certifications?.length ? (
                    <div className="flex flex-col gap-3">
                      {student.certifications.map((cert) => (
                        <div key={cert.id} className="p-3 rounded-lg border border-slate-200 flex items-start gap-3">
                          <Award size={18} className="text-teal-600 flex-shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-slate-900">{cert.title}</div>
                            <div className="text-xs text-slate-500">
                              {[cert.issuer, cert.issuedDate ? formatDate(cert.issuedDate) : null]
                                .filter(Boolean)
                                .join(' • ')}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">No certifications listed.</p>
                  )}
                </CardBody>
              </Card>

              {(student.githubUrl || student.portfolioUrl) && (
                <Card>
                  <CardBody>
                    <h3 className="card-title mb-3">External Links</h3>
                    <div className="flex flex-col gap-2 text-sm">
                      {student.githubUrl && (
                        <a href={student.githubUrl} target="_blank" rel="noreferrer" className="text-indigo-600 font-semibold hover:underline inline-flex items-center gap-1.5">
                          GitHub Profile <ExternalLink size={13} />
                        </a>
                      )}
                      {student.portfolioUrl && (
                        <a href={student.portfolioUrl} target="_blank" rel="noreferrer" className="text-indigo-600 font-semibold hover:underline inline-flex items-center gap-1.5">
                          Portfolio Website <ExternalLink size={13} />
                        </a>
                      )}
                    </div>
                  </CardBody>
                </Card>
              )}
            </div>
          </div>
        </div>
      )}
    </PageQueryState>
  );
}
