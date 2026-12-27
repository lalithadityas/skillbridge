import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from '@/components/ui/Toast';
import OpportunityDetails from '@/pages/student/OpportunityDetails';
import AdminVerifications from '@/pages/admin/AdminVerifications';
import * as apiModule from '@/api';

function renderWithProviders(ui, initialEntries = ['/']) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe('Critical Frontend User Flows', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('displays skill match breakdown and submits application via OpenAPI contract', async () => {
    vi.spyOn(apiModule.opportunityApi, 'getById').mockResolvedValue({
      id: 42,
      companyId: 10,
      companyName: 'Acme Tech',
      companyVerificationStatus: 'VERIFIED',
      title: 'Backend Engineering Intern',
      description: 'Build Spring Boot REST APIs.',
      type: 'INTERNSHIP',
      mode: 'HYBRID',
      location: 'Bengaluru',
      durationWeeks: 12,
      stipendAmount: 30000,
      stipendCurrency: 'INR',
      minCgpa: 7.0,
      applicationDeadline: '2099-12-31',
      status: 'OPEN',
      requiredSkills: [
        { id: 1, name: 'Java' },
        { id: 2, name: 'Docker' },
      ],
      eligibleDepartments: [{ id: 1, name: 'Computer Science', code: 'CSE' }],
      eligibleYears: [3, 4],
      matchBreakdown: {
        matchedSkills: [{ id: 1, name: 'Java' }],
        missingSkills: [{ id: 2, name: 'Docker' }],
        matchPercent: 50,
        isEligible: true,
        ineligibilityReasons: [],
      },
    });
    vi.spyOn(apiModule.studentApi, 'getApplications').mockResolvedValue({
      content: [],
      page: { totalElements: 0, totalPages: 0 },
    });
    vi.spyOn(apiModule.studentApi, 'getProfile').mockResolvedValue({
      id: 7,
      name: 'Alex Student',
      departmentCode: 'CSE',
      cgpa: 8.5,
      hasResume: true,
    });
    const submitSpy = vi.spyOn(apiModule.applicationApi, 'submit').mockResolvedValue({
      id: 99,
      opportunityId: 42,
      status: 'APPLIED',
      matchPercentAtApply: 50,
    });

    renderWithProviders(
      <Routes>
        <Route path="/student/opportunities/:id" element={<OpportunityDetails />} />
      </Routes>,
      ['/student/opportunities/42'],
    );

    expect(await screen.findByText('Backend Engineering Intern')).toBeInTheDocument();
    expect(screen.getByText('50%')).toBeInTheDocument();
    expect(screen.getByText('Matches 1 of 2 required skills (Coverage only)')).toBeInTheDocument();

    const applyButtons = screen.getAllByRole('button', { name: /apply now/i });
    fireEvent.click(applyButtons[0]);

    expect(screen.getByText(/Confirm Application Submission/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /confirm submission/i }));

    await waitFor(() => {
      expect(submitSpy).toHaveBeenCalledWith(42);
    });
  });

  it('allows Admin to verify a pending company in AdminVerifications', async () => {
    vi.spyOn(apiModule.adminApi, 'getVerifications').mockResolvedValue([
      {
        id: 15,
        type: 'COMPANY',
        name: 'Nova Cloud Labs',
        contactEmail: 'hr@novacloud.io',
        website: 'https://novacloud.io',
        verificationStatus: 'PENDING',
        submittedAt: '2026-10-01T10:00:00Z',
      },
    ]);
    const verifySpy = vi.spyOn(apiModule.adminApi, 'updateVerification').mockResolvedValue({
      id: 15,
      type: 'COMPANY',
      name: 'Nova Cloud Labs',
      verificationStatus: 'VERIFIED',
    });

    renderWithProviders(<AdminVerifications />);

    expect(await screen.findByText('Nova Cloud Labs')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^verify$/i }));

    await waitFor(() => {
      expect(verifySpy).toHaveBeenCalledWith('COMPANY', 15, 'VERIFIED');
    });
  });
});
