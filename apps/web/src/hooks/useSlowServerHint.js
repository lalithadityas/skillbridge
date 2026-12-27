import { useEffect, useState } from 'react';

/**
 * Tracks long-running requests (e.g., Render free-tier cold starts) so the UI
 * can inform users that the backend is waking up instead of appearing frozen.
 */
export function useSlowServerHint(
  isActive,
  { delayMs = 4000, extendedDelayMs = 15000 } = {},
) {
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    if (!isActive) {
      setElapsedMs(0);
      return undefined;
    }

    const startedAt = Date.now();
    const interval = setInterval(() => {
      setElapsedMs(Date.now() - startedAt);
    }, 1000);

    return () => clearInterval(interval);
  }, [isActive]);

  return {
    isSlow: isActive && elapsedMs >= delayMs,
    isVerySlow: isActive && elapsedMs >= extendedDelayMs,
    elapsedSeconds: Math.floor(elapsedMs / 1000),
  };
}
