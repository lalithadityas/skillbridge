export const STORAGE_KEYS = {
  JWT: 'skillbridge_jwt',
  USER: 'skillbridge_user',
  MOCK_REGISTRY: 'skillbridge_mock_registry',
};

/** When true, API modules use the mock data layer. Default is false (real backend). */
export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API === 'true';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const SKILL_COVERAGE_DISCLAIMER =
  'Skill match/availability measures self-reported skill presence and curriculum coverage, not verified individual proficiency.';

export const MAX_STUDENT_SKILLS = 30;
export const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB

export const APPLICATION_STATUS_ORDER = [
  'APPLIED',
  'UNDER_REVIEW',
  'SHORTLISTED',
  'INTERVIEW',
  'SELECTED',
];

export const NEXT_APPLICATION_STAGE = {
  APPLIED: 'UNDER_REVIEW',
  UNDER_REVIEW: 'SHORTLISTED',
  SHORTLISTED: 'INTERVIEW',
  INTERVIEW: 'SELECTED',
};

export const INTERNSHIP_STATUS_OPTIONS = ['UPCOMING', 'ONGOING', 'COMPLETED'];

export const OPPORTUNITY_TYPES = [
  { value: 'INTERNSHIP', label: 'Internship' },
  { value: 'PLACEMENT', label: 'Placement (Full-time)' },
];

export const OPPORTUNITY_MODES = [
  { value: 'ONSITE', label: 'On-site' },
  { value: 'REMOTE', label: 'Remote' },
  { value: 'HYBRID', label: 'Hybrid' },
];

export const queryKeys = {
  auth: { me: ['auth', 'me'] },
  students: {
    profile: ['students', 'profile'],
    byId: (id) => ['students', 'byId', id],
    skills: ['students', 'skills'],
    projects: ['students', 'projects'],
    certifications: ['students', 'certifications'],
    applications: (params = {}) => ['students', 'applications', params],
    internships: ['students', 'internships'],
  },
  opportunities: {
    all: (filters = {}) => ['opportunities', 'list', filters],
    detail: (id) => ['opportunities', 'detail', id],
    recommendations: (params = {}) => ['opportunities', 'recommendations', params],
  },
  matching: {
    opportunity: (id) => ['matching', 'opportunity', id],
  },
  company: {
    profile: ['company', 'profile'],
    opportunities: (params = {}) => ['company', 'opportunities', params],
    applicants: (oppId, params = {}) => ['company', 'applicants', oppId, params],
    candidates: (filters = {}) => ['company', 'candidates', filters],
    candidate: (id) => ['company', 'candidate', id],
    applications: (params = {}) => ['company', 'applications', params],
    internships: (params = {}) => ['company', 'internships', params],
  },
  college: {
    public: ['college', 'public'],
    profile: ['college', 'profile'],
    stats: ['college', 'stats'],
    students: (filters = {}) => ['college', 'students', filters],
    departments: ['college', 'departments'],
    feedback: (params = {}) => ['college', 'feedback', params],
    skillStatistics: (params = {}) => ['college', 'skillStatistics', params],
    industryDemand: (params = {}) => ['college', 'industryDemand', params],
    skillGaps: (params = {}) => ['college', 'skillGaps', params],
    recruitment: (params = {}) => ['college', 'recruitment', params],
  },
  admin: {
    users: (params = {}) => ['admin', 'users', params],
    verifications: (params = {}) => ['admin', 'verifications', params],
    skills: (params = {}) => ['admin', 'skills', params],
    departments: ['admin', 'departments'],
    opportunities: (params = {}) => ['admin', 'opportunities', params],
  },
  skills: { master: (params = {}) => ['skills', 'master', params] },
  departments: { master: ['departments', 'master'] },
};
