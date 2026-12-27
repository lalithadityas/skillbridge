import {
  LayoutDashboard,
  User,
  Award,
  Briefcase,
  Sparkles,
  FileText,
  Target,
  Settings,
  LogOut,
  Building2,
  Users,
  BarChart3,
  TrendingUp,
  PieChart,
  UserPlus,
  ClipboardList,
  GraduationCap,
  Shield,
  MessageSquare,
  Layers,
} from 'lucide-react';

export const studentNav = [
  { label: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
  { label: 'My Profile', path: '/student/profile', icon: User },
  { label: 'My Skills', path: '/student/skills', icon: Award },
  { label: 'Opportunities', path: '/student/opportunities', icon: Briefcase },
  { label: 'Recommendations', path: '/student/recommendations', icon: Sparkles },
  { label: 'Applications', path: '/student/applications', icon: FileText },
  { label: 'Internships', path: '/student/internships', icon: GraduationCap },
  { label: 'Settings', path: '/student/settings', icon: Settings },
  { label: 'Logout', path: '', icon: LogOut, action: 'logout' },
];

export const companyNav = [
  { label: 'Dashboard', path: '/company/dashboard', icon: LayoutDashboard },
  { label: 'Company Profile', path: '/company/profile', icon: Building2 },
  { label: 'My Opportunities', path: '/company/opportunities', icon: Briefcase },
  { label: 'Post Opportunity', path: '/company/opportunities/create', icon: UserPlus },
  { label: 'Applicants', path: '/company/candidates', icon: Users },
  { label: 'Applications', path: '/company/applications', icon: ClipboardList },
  { label: 'Confirmed Interns', path: '/company/internships', icon: GraduationCap },
  { label: 'Settings', path: '/company/settings', icon: Settings },
  { label: 'Logout', path: '', icon: LogOut, action: 'logout' },
];

export const collegeNav = [
  { label: 'Dashboard', path: '/college/dashboard', icon: LayoutDashboard },
  { label: 'College Profile', path: '/college/profile', icon: Building2 },
  { label: 'Students & Depts', path: '/college/students', icon: Users },
  { label: 'Skill Availability', path: '/college/analytics/availability', icon: BarChart3 },
  { label: 'Industry Demand', path: '/college/analytics/demand', icon: TrendingUp },
  { label: 'Skill Gap Analysis', path: '/college/analytics/skill-gap', icon: Target },
  { label: 'Placement Funnel', path: '/college/analytics/funnel', icon: PieChart },
  { label: 'Company Feedback', path: '/college/feedback', icon: MessageSquare },
  { label: 'Settings', path: '/college/settings', icon: Settings },
  { label: 'Logout', path: '', icon: LogOut, action: 'logout' },
];

export const adminNav = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'User Accounts', path: '/admin/users', icon: Users },
  { label: 'Verifications', path: '/admin/verifications', icon: Shield },
  { label: 'Skills Taxonomy', path: '/admin/skills', icon: Award },
  { label: 'Departments', path: '/admin/departments', icon: Layers },
  { label: 'Moderation', path: '/admin/opportunities', icon: Briefcase },
  { label: 'Logout', path: '', icon: LogOut, action: 'logout' },
];
