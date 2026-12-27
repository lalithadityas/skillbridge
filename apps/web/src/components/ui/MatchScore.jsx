export default function MatchScore({ percentage = 0, size = 120, label = 'Coverage', matchedCount, requiredCount }) {
  const safePercent = Math.max(0, Math.min(100, Math.round(Number(percentage) || 0)));
  const radius = (size - 14) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safePercent / 100) * circumference;

  const strokeColor =
    safePercent >= 75
      ? '#059669' // Emerald 600
      : safePercent >= 50
      ? '#D97706' // Amber 600
      : '#64748B'; // Slate 500

  return (
    <div className="inline-flex flex-col items-center gap-2">
      <div className="match-ring" style={{ width: size, height: size }}>
        <svg width={size} height={size} aria-label={`${safePercent}% skill coverage`}>
          <circle
            className="match-ring-bg"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth="8"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.7s ease-out' }}
          />
        </svg>
        <div className="match-ring-text">
          <div className="match-ring-percent" style={{ color: strokeColor }}>
            {safePercent}%
          </div>
          <div className="match-ring-label">{label}</div>
        </div>
      </div>
      {typeof matchedCount === 'number' && typeof requiredCount === 'number' && (
        <p className="text-xs text-secondary text-center">
          Matches {matchedCount} of {requiredCount} required skills (Coverage only)
        </p>
      )}
    </div>
  );
}
