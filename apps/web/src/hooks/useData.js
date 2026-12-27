import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/utils/constants';
import {
  studentApi,
  opportunityApi,
  matchingApi,
  applicationApi,
  internshipApi,
  companyApi,
  collegeApi,
  adminApi,
  skillsApi,
  departmentsApi,
} from '@/api';

// Student hooks
export function useStudentProfile() {
  return useQuery({ queryKey: queryKeys.students.profile, queryFn: studentApi.getProfile });
}

export function useStudentById(id) {
  return useQuery({
    queryKey: queryKeys.students.byId(id),
    queryFn: () => studentApi.getProfileById(id),
    enabled: Boolean(id),
  });
}

export function useStudentSkills() {
  return useQuery({ queryKey: queryKeys.students.skills, queryFn: studentApi.getSkills });
}

export function useStudentApplications(params = {}) {
  return useQuery({
    queryKey: queryKeys.students.applications(params),
    queryFn: () => studentApi.getApplications(params),
  });
}

export function useStudentInternships() {
  return useQuery({ queryKey: queryKeys.students.internships, queryFn: studentApi.getInternships });
}

// Opportunity & Matching hooks
export function useOpportunities(filters = {}) {
  return useQuery({
    queryKey: queryKeys.opportunities.all(filters),
    queryFn: () => opportunityApi.getAll(filters),
  });
}

export function useOpportunity(id) {
  return useQuery({
    queryKey: queryKeys.opportunities.detail(id),
    queryFn: () => opportunityApi.getById(id),
    enabled: Boolean(id),
  });
}

export function useOpportunityMatch(id, enabled = true) {
  return useQuery({
    queryKey: queryKeys.matching.opportunity(id),
    queryFn: () => matchingApi.getOpportunityMatch(id),
    enabled: Boolean(id) && enabled,
  });
}

export function useRecommendations(params = { page: 0, size: 10 }) {
  return useQuery({
    queryKey: queryKeys.opportunities.recommendations(params),
    queryFn: () => opportunityApi.getRecommendations(params),
  });
}

// Company hooks
export function useCompanyProfile() {
  return useQuery({ queryKey: queryKeys.company.profile, queryFn: companyApi.getProfile });
}

export function useCompanyOpportunities(params = {}) {
  return useQuery({
    queryKey: queryKeys.company.opportunities(params),
    queryFn: () => companyApi.getOpportunities(params),
  });
}

export function useOpportunityApplicants(opportunityId, params = {}) {
  return useQuery({
    queryKey: queryKeys.company.applicants(opportunityId, params),
    queryFn: () => applicationApi.getByOpportunity(opportunityId, params),
    enabled: Boolean(opportunityId),
  });
}

export function useCompanyAllApplications(params = {}) {
  return useQuery({
    queryKey: queryKeys.company.applications(params),
    queryFn: () => companyApi.getAllApplications(params),
  });
}

export function useCompanyInternships(params = {}) {
  return useQuery({
    queryKey: queryKeys.company.internships(params),
    queryFn: () => companyApi.getInternships(params),
  });
}

export function useInternshipFeedback(internshipId, enabled = true) {
  return useQuery({
    queryKey: ['internships', 'feedback', internshipId],
    queryFn: () => internshipApi.getFeedback(internshipId),
    enabled: Boolean(internshipId) && enabled,
    retry: false,
  });
}

// College & Analytics hooks
export function usePublicColleges() {
  return useQuery({
    queryKey: queryKeys.college.public,
    queryFn: collegeApi.getPublic,
  });
}

export function useCollegeProfile() {
  return useQuery({ queryKey: queryKeys.college.profile, queryFn: collegeApi.getProfile });
}

export function useCollegeStudents(filters = {}) {
  return useQuery({
    queryKey: queryKeys.college.students(filters),
    queryFn: () => collegeApi.getStudents(filters),
  });
}

export function useCollegeDepartments() {
  return useQuery({
    queryKey: queryKeys.college.departments,
    queryFn: collegeApi.getDepartments,
  });
}

export function useCollegeFeedback(params = {}) {
  return useQuery({
    queryKey: queryKeys.college.feedback(params),
    queryFn: () => collegeApi.getFeedback(params),
  });
}

export function useSkillAvailability(params = {}) {
  return useQuery({
    queryKey: queryKeys.college.skillStatistics(params),
    queryFn: () => collegeApi.getSkillAvailability(params),
  });
}

export function useIndustryDemand(params = {}) {
  return useQuery({
    queryKey: queryKeys.college.industryDemand(params),
    queryFn: () => collegeApi.getIndustryDemand(params),
  });
}

export function useCollegeSkillGaps(params = {}) {
  return useQuery({
    queryKey: queryKeys.college.skillGaps(params),
    queryFn: () => collegeApi.getSkillGaps(params),
  });
}

export function usePlacementFunnel(params = {}) {
  return useQuery({
    queryKey: queryKeys.college.recruitment(params),
    queryFn: () => collegeApi.getPlacementFunnel(params),
  });
}

// Admin hooks
export function useAdminUsers(params = {}) {
  return useQuery({
    queryKey: queryKeys.admin.users(params),
    queryFn: () => adminApi.getUsers(params),
  });
}

export function useAdminVerifications(params = {}) {
  return useQuery({
    queryKey: queryKeys.admin.verifications(params),
    queryFn: () => adminApi.getVerifications(params),
  });
}

// Master Taxonomy hooks
export function useMasterSkills(params = {}) {
  return useQuery({
    queryKey: queryKeys.skills.master(params),
    queryFn: () => skillsApi.getMaster(params),
  });
}

export function useDepartments(params = {}) {
  return useQuery({
    queryKey: queryKeys.departments.master,
    queryFn: () => departmentsApi.getAll(params),
  });
}
