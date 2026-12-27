import { USE_MOCK_API } from '@/utils/constants';
import { apiClient } from './client';
import { mockDataService } from './mock/mockDataService';

function withMock(mockFn, realFn) {
  return USE_MOCK_API ? mockFn() : realFn();
}

function cleanParams(params = {}) {
  const cleaned = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'ALL') {
      cleaned[key] = value;
    }
  });
  return cleaned;
}

function toPageResult(data) {
  if (Array.isArray(data)) {
    return {
      content: data,
      page: {
        page: 0,
        size: data.length,
        totalElements: data.length,
        totalPages: 1,
        isFirst: true,
        isLast: true,
      },
    };
  }
  return {
    content: data?.content || [],
    page: data?.page || {
      page: 0,
      size: (data?.content || []).length,
      totalElements: (data?.content || []).length,
      totalPages: 1,
      isFirst: true,
      isLast: true,
    },
  };
}

export function normalizeStudentProfile(p) {
  if (!p) return null;
  const firstName = p.firstName || '';
  const lastName = p.lastName || '';
  const fullName = `${firstName} ${lastName}`.trim() || p.name || 'Student';

  let score = 20;
  if (p.departmentId || p.departmentName) score += 15;
  if (p.yearOfStudy) score += 15;
  if (p.cgpa !== null && p.cgpa !== undefined && p.cgpa !== '') score += 15;
  if (p.careerInterests) score += 10;
  if (p.hasResume || p.resumePath) score += 15;
  if (Array.isArray(p.skills) && p.skills.length > 0) score += 10;

  return {
    ...p,
    name: fullName,
    profileCompletion: Math.min(score, 100),
    skills: Array.isArray(p.skills) ? p.skills : [],
    projects: Array.isArray(p.projects) ? p.projects : [],
    certifications: Array.isArray(p.certifications) ? p.certifications : [],
  };
}

export const studentApi = {
  getProfile: () =>
    withMock(
      () => mockDataService.student.getProfile(),
      () => apiClient.get('/students/profile').then((r) => normalizeStudentProfile(r.data)),
    ),

  getProfileById: (id) =>
    withMock(
      () => mockDataService.company.getCandidate(id),
      () => apiClient.get(`/students/${id}/profile`).then((r) => normalizeStudentProfile(r.data)),
    ),

  updateProfile: (payload) =>
    withMock(
      () => mockDataService.student.updateProfile(payload),
      () => apiClient.put('/students/profile', payload).then((r) => normalizeStudentProfile(r.data)),
    ),

  getSkills: () =>
    withMock(
      () => mockDataService.student.getSkills(),
      () => apiClient.get('/students/profile/skills').then((r) => r.data || []),
    ),

  addSkill: (skillId) =>
    withMock(
      () => mockDataService.student.addSkill({ skillId: Number(skillId) }),
      () => apiClient.post('/students/profile/skills', { skillId: Number(skillId) }).then((r) => r.data),
    ),

  removeSkill: (skillId) =>
    withMock(
      () => mockDataService.student.removeSkill(skillId),
      () => apiClient.delete(`/students/profile/skills/${skillId}`).then((r) => r.data),
    ),

  getProjects: () =>
    apiClient.get('/students/profile/projects').then((r) => r.data || []),

  addProject: (payload) =>
    apiClient.post('/students/profile/projects', payload).then((r) => r.data),

  updateProject: (id, payload) =>
    apiClient.put(`/students/profile/projects/${id}`, payload).then((r) => r.data),

  deleteProject: (id) =>
    apiClient.delete(`/students/profile/projects/${id}`).then((r) => r.data),

  getCertifications: () =>
    apiClient.get('/students/profile/certifications').then((r) => r.data || []),

  addCertification: (payload) =>
    apiClient.post('/students/profile/certifications', payload).then((r) => r.data),

  updateCertification: (id, payload) =>
    apiClient.put(`/students/profile/certifications/${id}`, payload).then((r) => r.data),

  deleteCertification: (id) =>
    apiClient.delete(`/students/profile/certifications/${id}`).then((r) => r.data),

  uploadResume: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient
      .post('/students/profile/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },

  deleteResume: () =>
    apiClient.delete('/students/profile/resume').then((r) => r.data),

  downloadResume: async (studentId, fallbackName = 'resume.pdf') => {
    const response = await apiClient.get(`/students/${studentId}/resume`, {
      responseType: 'blob',
    });
    const disposition = response.headers?.['content-disposition'] || '';
    const match = disposition.match(/filename="?([^"]+)"?/i);
    const filename = match?.[1] || fallbackName;
    const blobUrl = window.URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(blobUrl);
  },

  getApplications: (params = {}) =>
    withMock(
      () => mockDataService.student.getApplications().then(toPageResult),
      () => apiClient.get('/applications/my', { params: cleanParams(params) }).then((r) => toPageResult(r.data)),
    ),

  getInternships: () =>
    withMock(
      () => mockDataService.student.getInternships(),
      () => apiClient.get('/internships/my').then((r) => r.data || []),
    ),
};

export const opportunityApi = {
  getAll: (params = {}) =>
    withMock(
      () => mockDataService.opportunities.getAll().then(toPageResult),
      () => apiClient.get('/opportunities', { params: cleanParams(params) }).then((r) => toPageResult(r.data)),
    ),

  getById: (id) =>
    withMock(
      () => mockDataService.opportunities.getById(id),
      () => apiClient.get(`/opportunities/${id}`).then((r) => r.data),
    ),

  getRecommendations: (params = { page: 0, size: 10 }) =>
    withMock(
      () => mockDataService.opportunities.getRecommendations().then(toPageResult),
      () =>
        apiClient
          .get('/matching/recommendations', { params: cleanParams(params) })
          .then((r) => toPageResult(r.data)),
    ),

  create: (payload) =>
    withMock(
      () => mockDataService.opportunities.create(payload),
      () => apiClient.post('/opportunities', payload).then((r) => r.data),
    ),

  update: (id, payload) =>
    withMock(
      () => mockDataService.opportunities.update(id, payload),
      () => apiClient.put(`/opportunities/${id}`, payload).then((r) => r.data),
    ),

  updateStatus: (id, status) =>
    withMock(
      () => mockDataService.opportunities.updateStatus(id, { status }),
      () => apiClient.patch(`/opportunities/${id}/status`, { status }).then((r) => r.data),
    ),
};

export const matchingApi = {
  getOpportunityMatch: (opportunityId) =>
    withMock(
      () => mockDataService.matching.getOpportunityMatch(opportunityId),
      () => apiClient.get(`/matching/opportunities/${opportunityId}`).then((r) => r.data),
    ),
};

export const applicationApi = {
  submit: (opportunityId) =>
    withMock(
      () => mockDataService.applications.submit({ opportunityId: Number(opportunityId) }),
      () => apiClient.post('/applications', { opportunityId: Number(opportunityId) }).then((r) => r.data),
    ),

  getMy: (params = {}) =>
    apiClient.get('/applications/my', { params: cleanParams(params) }).then((r) => toPageResult(r.data)),

  getById: (id) =>
    apiClient.get(`/applications/${id}`).then((r) => r.data),

  getByOpportunity: (oppId, params = {}) =>
    apiClient
      .get(`/opportunities/${oppId}/applications`, { params: cleanParams(params) })
      .then((r) => toPageResult(r.data)),

  updateStatus: (id, status) =>
    apiClient.patch(`/applications/${id}/status`, { status }).then((r) => r.data),
};

export const internshipApi = {
  getMy: () =>
    apiClient.get('/internships/my').then((r) => r.data || []),

  getCompanyMy: (params = {}) =>
    apiClient
      .get('/internships/company/my', { params: cleanParams(params) })
      .then((r) => toPageResult(r.data)),

  getById: (id) =>
    apiClient.get(`/internships/${id}`).then((r) => r.data),

  updateStatus: (id, payload) =>
    apiClient.patch(`/internships/${id}/status`, payload).then((r) => r.data),

  submitFeedback: (internshipId, feedbackText) =>
    apiClient
      .post(`/internships/${internshipId}/feedback`, { feedbackText })
      .then((r) => r.data),

  getFeedback: (internshipId) =>
    apiClient.get(`/internships/${internshipId}/feedback`).then((r) => r.data),
};

export const companyApi = {
  getProfile: () =>
    withMock(
      () => mockDataService.company.getProfile(),
      () => apiClient.get('/companies/profile').then((r) => r.data),
    ),

  getById: (id) =>
    apiClient.get(`/companies/${id}`).then((r) => r.data),

  updateProfile: (payload) =>
    apiClient.put('/companies/profile', payload).then((r) => r.data),

  getOpportunities: (params = {}) =>
    withMock(
      () => mockDataService.company.getOpportunities().then(toPageResult),
      () =>
        apiClient
          .get('/opportunities/company/my', { params: cleanParams(params) })
          .then((r) => toPageResult(r.data)),
    ),

  getAllApplications: async (params = {}) => {
    const oppRes = await apiClient.get('/opportunities/company/my', {
      params: { page: 0, size: 50 },
    });
    const opps = oppRes.data?.content || [];
    if (!opps.length) return [];

    const responses = await Promise.all(
      opps.map((opp) =>
        apiClient
          .get(`/opportunities/${opp.id}/applications`, {
            params: cleanParams({ ...params, page: 0, size: 50 }),
          })
          .then((r) =>
            (r.data?.content || []).map((app) => ({
              ...app,
              opportunityId: opp.id,
              opportunityTitle: opp.title,
              opportunityType: opp.type,
            })),
          )
          .catch(() => []),
      ),
    );
    return responses.flat().sort((a, b) => Number(b.matchPercentAtApply || 0) - Number(a.matchPercentAtApply || 0));
  },

  getInternships: (params = {}) =>
    withMock(
      () => mockDataService.company.getInternships().then(toPageResult),
      () =>
        apiClient
          .get('/internships/company/my', { params: cleanParams(params) })
          .then((r) => toPageResult(r.data)),
    ),

  submitFeedback: (internshipId, payload) =>
    apiClient.post(`/internships/${internshipId}/feedback`, payload).then((r) => r.data),
};

export const collegeApi = {
  getPublic: () =>
    withMock(
      () => Promise.resolve([]),
      () => apiClient.get('/colleges/public').then((r) => r.data || []),
    ),

  getProfile: () =>
    withMock(
      () => mockDataService.college.getProfile(),
      () => apiClient.get('/colleges/profile').then((r) => r.data),
    ),

  updateProfile: (payload) =>
    apiClient.put('/colleges/profile', payload).then((r) => r.data),

  getStudents: (params = {}) =>
    withMock(
      () => mockDataService.college.getStudents().then(toPageResult),
      () =>
        apiClient
          .get('/colleges/students', { params: cleanParams(params) })
          .then((r) => toPageResult(r.data)),
    ),

  getDepartments: () =>
    apiClient.get('/colleges/departments').then((r) => r.data || []),

  getFeedback: (params = {}) =>
    apiClient
      .get('/colleges/feedback', { params: cleanParams(params) })
      .then((r) => toPageResult(r.data)),

  getSkillAvailability: (params = {}) =>
    apiClient
      .get('/analytics/skills/availability', { params: cleanParams(params) })
      .then((r) => r.data || []),

  getIndustryDemand: (params = {}) =>
    apiClient
      .get('/analytics/skills/demand', { params: cleanParams(params) })
      .then((r) => r.data || []),

  getSkillGaps: (params = {}) =>
    apiClient.get('/analytics/skills/gap', { params: cleanParams(params) }).then((r) => r.data),

  getPlacementFunnel: (params = {}) =>
    apiClient
      .get('/analytics/placement-funnel', { params: cleanParams(params) })
      .then((r) => r.data),
};

export const adminApi = {
  getUsers: (params = {}) =>
    apiClient
      .get('/admin/users', { params: cleanParams(params) })
      .then((r) => toPageResult(r.data)),

  updateUserStatus: (id, isActive) =>
    apiClient.patch(`/admin/users/${id}/status`, { isActive }).then((r) => r.data),

  getVerifications: (params = {}) =>
    apiClient.get('/admin/verifications', { params: cleanParams(params) }).then((r) => r.data || []),

  updateVerification: (type, id, status) =>
    apiClient.patch(`/admin/verifications/${type}/${id}`, { status }).then((r) => r.data),

  moderateOpportunity: (id, status = 'CLOSED') =>
    apiClient.patch(`/admin/opportunities/${id}/status`, { status }).then((r) => r.data),
};

export const skillsApi = {
  getMaster: (params = {}) =>
    withMock(
      () => mockDataService.skills.getMaster(),
      () => apiClient.get('/skills', { params: cleanParams(params) }).then((r) => r.data || []),
    ),
  create: (payload) => apiClient.post('/skills', payload).then((r) => r.data),
  update: (id, payload) => apiClient.put(`/skills/${id}`, payload).then((r) => r.data),
  delete: (id) => apiClient.delete(`/skills/${id}`).then((r) => r.data),
};

export const departmentsApi = {
  getAll: (params = {}) =>
    apiClient.get('/departments', { params: cleanParams(params) }).then((r) => r.data || []),
  create: (payload) => apiClient.post('/departments', payload).then((r) => r.data),
};

export const platformApi = {
  getPublicCollegesCount: () =>
    apiClient.get('/colleges/public').then((r) => (r.data || []).length).catch(() => null),
  getDepartmentsCount: () =>
    apiClient.get('/departments').then((r) => (r.data || []).length).catch(() => null),
};
