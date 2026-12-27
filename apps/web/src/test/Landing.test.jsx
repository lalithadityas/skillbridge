import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Landing from '@/pages/Landing';
import DashboardLayout from '@/layouts/DashboardLayout';
import * as AuthContextModule from '@/context/AuthContext';
import * as UseAuthModule from '@/hooks/useAuth';

function renderLanding(initialEntries = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/student/dashboard" element={<div>Student Dashboard Page</div>} />
        <Route path="/login" element={<div>Login Page</div>} />
        <Route path="/register" element={<div>Register Page</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('Public Landing Page (SCR-PUB-01)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders hero CTA without right card, role portals, workflow steps, and SIH26044 footer', () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
    });

    renderLanding();

    expect(
      screen.getByRole('heading', { name: /bridge your skills to/i }),
    ).toBeInTheDocument();
    expect(screen.getByAltText('SkillBridge logo')).toHaveAttribute('src', '/logo-mark.png');
    expect(screen.getByText('150+ students')).toBeInTheDocument();
    expect(screen.getByText('40+ companies')).toBeInTheDocument();
    expect(screen.getByText('20+ careers')).toBeInTheDocument();
    expect(
      screen.getByRole('img', {
        name: /illustration of skillbridge connecting academia, students, and industry/i,
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Skill Analytics')).not.toBeInTheDocument();
    expect(screen.getByText(/SkillBridge\. All rights reserved/i)).toBeInTheDocument();

    // Role cards
    expect(screen.getByText('See exact skill gaps before you apply')).toBeInTheDocument();
    expect(screen.getByText('Hire from skill-mapped talent pools')).toBeInTheDocument();
    expect(screen.getByText('Turn hiring demand into curriculum insight')).toBeInTheDocument();

    // Workflow steps
    expect(screen.getByText('Map Student Skills')).toBeInTheDocument();
    expect(screen.getByText('Feed College Insights')).toBeInTheDocument();
  });

  it('toggles accessible mobile navigation menu', () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
    });

    renderLanding();

    const toggle = screen.getByRole('button', { name: /open navigation menu/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(toggle);
    expect(
      screen.getByRole('button', { name: /close navigation menu/i }),
    ).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('navigation', { name: /mobile navigation/i })).toBeInTheDocument();
  });

  it('redirects authenticated user to their role dashboard', () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: { id: 1, role: 'STUDENT', name: 'Asha' },
      token: 'jwt-token',
      isAuthenticated: true,
      isLoading: false,
    });

    renderLanding();

    expect(screen.getByText('Student Dashboard Page')).toBeInTheDocument();
  });

  it('renders SkillBridge logo in dashboard sidebar without workspace status box', () => {
    vi.spyOn(UseAuthModule, 'useAuth').mockReturnValue({
      user: { id: 1, role: 'COLLEGE', name: 'placements', email: 'placements@college.edu' },
      logout: vi.fn(),
    });

    render(
      <MemoryRouter initialEntries={['/college/dashboard']}>
        <Routes>
          <Route
            path="/college/dashboard"
            element={<DashboardLayout navItems={[]} roleLabel="College" />}
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByAltText('SkillBridge logo')).toHaveAttribute('src', '/logo-mark.png');
    expect(screen.queryByText(/Workspace Active/i)).not.toBeInTheDocument();
  });
});
