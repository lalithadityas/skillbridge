import { render, screen, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ToastProvider } from '@/components/ui/Toast';
import Login from '@/pages/auth/Login';
import ServerWakeNotice from '@/components/shared/ServerWakeNotice';
import { useSlowServerHint } from '@/hooks/useSlowServerHint';
import * as useAuthModule from '@/hooks/useAuth';

function HookProbe({ active }) {
  const hint = useSlowServerHint(active, { delayMs: 4000, extendedDelayMs: 15000 });
  return (
    <div>
      <span data-testid="slow">{String(hint.isSlow)}</span>
      <span data-testid="very-slow">{String(hint.isVerySlow)}</span>
      <span data-testid="elapsed">{hint.elapsedSeconds}</span>
    </div>
  );
}

describe('Render cold-start waking-up states', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('tracks slow and extended server wake thresholds and resets when finished', () => {
    const { rerender } = render(<HookProbe active={true} />);
    expect(screen.getByTestId('slow')).toHaveTextContent('false');
    expect(screen.getByTestId('very-slow')).toHaveTextContent('false');

    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(screen.getByTestId('slow')).toHaveTextContent('true');
    expect(screen.getByTestId('very-slow')).toHaveTextContent('false');
    expect(screen.getByTestId('elapsed')).toHaveTextContent('4');

    act(() => {
      vi.advanceTimersByTime(11000);
    });
    expect(screen.getByTestId('very-slow')).toHaveTextContent('true');

    rerender(<HookProbe active={false} />);
    expect(screen.getByTestId('slow')).toHaveTextContent('false');
    expect(screen.getByTestId('elapsed')).toHaveTextContent('0');
  });

  it('renders ServerWakeNotice messages for initial and extended wake states', () => {
    const { rerender } = render(<ServerWakeNotice elapsedSeconds={5} isVerySlow={false} context="sign-in" />);
    expect(screen.getByRole('status')).toHaveTextContent('Waking up the server…');
    expect(screen.getByText('5s')).toBeInTheDocument();

    rerender(<ServerWakeNotice elapsedSeconds={18} isVerySlow={true} context="sign-in" />);
    expect(screen.getByRole('status')).toHaveTextContent('Still waking up the server…');
    expect(screen.getByText(/up to 60 seconds/i)).toBeInTheDocument();
  });

  it('shows waking-up notice on Login instead of a blank screen during slow session check', () => {
    vi.spyOn(useAuthModule, 'useAuth').mockReturnValue({
      user: null,
      isLoading: true,
      login: vi.fn(),
    });

    render(
      <ToastProvider>
        <MemoryRouter>
          <Login />
        </MemoryRouter>
      </ToastProvider>,
    );

    expect(screen.getByText(/Checking your session/i)).toBeInTheDocument();
    expect(screen.queryByText(/Waking up the server/i)).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(screen.getByText(/Waking up the server/i)).toBeInTheDocument();
  });
});
