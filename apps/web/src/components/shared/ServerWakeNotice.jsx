import { Loader2 } from 'lucide-react';

export default function ServerWakeNotice({
  elapsedSeconds = 0,
  isVerySlow = false,
  compact = false,
  context = 'request',
}) {
  const title = isVerySlow
    ? 'Still waking up the server…'
    : 'Waking up the server…';

  const description = compact
    ? isVerySlow
      ? 'Free-tier hosting can take up to 60 seconds after inactivity. Lists will fill in automatically.'
      : 'Our backend spins down when idle. Loading colleges and departments automatically…'
    : isVerySlow
    ? `Render free tier can take up to 60 seconds on a cold start. Your ${context} will continue automatically.`
    : `Our backend sleeps after inactivity. This usually takes 30–50 seconds — please keep this page open.`;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`rounded-xl border border-[#CBD3E4] bg-[#F4F6FA] text-left ${
        compact ? 'px-3 py-2.5' : 'px-3.5 py-3'
      }`}
    >
      <div className="flex items-start gap-2.5">
        <Loader2
          size={compact ? 15 : 16}
          className="mt-0.5 shrink-0 animate-spin text-[#4A5474]"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className={`${compact ? 'text-xs' : 'text-[13px]'} font-semibold text-[#1E2638]`}>
              {title}
            </p>
            {elapsedSeconds > 0 && (
              <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold tabular-nums text-[#4A5474] border border-[#DCE1EC]">
                {elapsedSeconds}s
              </span>
            )}
          </div>
          <p className={`mt-0.5 ${compact ? 'text-[11px]' : 'text-xs'} leading-relaxed text-[#4E596E]`}>
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}
