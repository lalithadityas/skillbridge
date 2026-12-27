import { render, screen, fireEvent } from '@testing-library/react';
import MatchScore from '@/components/ui/MatchScore';
import SkillBadge from '@/components/ui/SkillBadge';
import StatusStepper from '@/components/shared/StatusStepper';
import VerificationBadge from '@/components/shared/VerificationBadge';
import PageQueryState from '@/components/shared/PageQueryState';

describe('Shared Domain Components', () => {
  it('renders MatchScore with coverage count subtitle', () => {
    render(<MatchScore percentage={80} matchedCount={4} requiredCount={5} />);
    expect(screen.getByText('80%')).toBeInTheDocument();
    expect(screen.getByText(/Matches 4 of 5 required skills/i)).toBeInTheDocument();
  });

  it('renders SkillBadge in missing dashed style and handles removal', () => {
    const onRemove = vi.fn();
    const { container } = render(
      <SkillBadge skill="Docker" variant="missing" removable onRemove={onRemove} />,
    );
    expect(container.querySelector('.skill-chip.missing')).toBeInTheDocument();
    const btn = screen.getByRole('button', { name: /remove docker/i });
    fireEvent.click(btn);
    expect(onRemove).toHaveBeenCalledWith('Docker');
  });

  it('renders StatusStepper for active and rejected applications', () => {
    const { rerender } = render(<StatusStepper status="INTERVIEW" />);
    expect(screen.getByLabelText(/Application status: Interview/i)).toBeInTheDocument();
    expect(screen.getByText('Shortlisted')).toBeInTheDocument();

    rerender(<StatusStepper status="REJECTED" />);
    expect(screen.getByLabelText(/Application status: Rejected/i)).toBeInTheDocument();
    expect(screen.getByText('Rejected')).toBeInTheDocument();
  });

  it('renders VerificationBadge states correctly', () => {
    const { rerender } = render(<VerificationBadge status="VERIFIED" />);
    expect(screen.getByText('Verified')).toBeInTheDocument();

    rerender(<VerificationBadge status="PENDING" />);
    expect(screen.getByText('Pending Verification')).toBeInTheDocument();

    rerender(<VerificationBadge status="REJECTED" />);
    expect(screen.getByText('Rejected')).toBeInTheDocument();
  });

  it('handles all 4 UI states in PageQueryState', () => {
    const onRetry = vi.fn();
    const { rerender } = render(
      <PageQueryState isLoading skeleton="cards">
        <div>Loaded</div>
      </PageQueryState>,
    );
    expect(screen.getByLabelText(/loading content/i)).toBeInTheDocument();

    rerender(
      <PageQueryState isError error={{ message: 'Server failed' }} onRetry={onRetry}>
        <div>Loaded</div>
      </PageQueryState>,
    );
    expect(screen.getByText('Server failed')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    rerender(
      <PageQueryState isEmpty emptyProps={{ title: 'Nothing here', message: 'Add items' }}>
        <div>Loaded</div>
      </PageQueryState>,
    );
    expect(screen.getByText('Nothing here')).toBeInTheDocument();

    rerender(
      <PageQueryState>
        <div>Loaded</div>
      </PageQueryState>,
    );
    expect(screen.getByText('Loaded')).toBeInTheDocument();
  });
});
