import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CircleDashed,
  ShieldCheck,
  AlertTriangle,
  SlidersHorizontal,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const SAMPLE_ROLES = [
  {
    id: 'backend',
    label: 'Backend Java Intern',
    company: 'Veritas Cloud Systems',
    type: 'INTERNSHIP',
    stipend: '₹30,000 / mo',
    minCgpa: 7.0,
    branches: 'CSE · IT',
    years: 'Year 3–4',
    requiredSkills: ['Java', 'Spring Boot', 'SQL', 'REST APIs', 'Docker'],
    defaultOwned: ['Java', 'Spring Boot', 'SQL'],
  },
  {
    id: 'frontend',
    label: 'Frontend React Engineer',
    company: 'Northstar Labs',
    type: 'PLACEMENT',
    stipend: '₹9.5 LPA',
    minCgpa: 7.0,
    branches: 'CSE · IT · ECE',
    years: 'Year 4',
    requiredSkills: ['JavaScript', 'React', 'Tailwind CSS', 'REST APIs', 'Git'],
    defaultOwned: ['JavaScript', 'React', 'Git', 'REST APIs'],
  },
  {
    id: 'data',
    label: 'Data Systems Trainee',
    company: 'Meridian Grid Tech',
    type: 'INTERNSHIP',
    stipend: '₹25,000 / mo',
    minCgpa: 7.5,
    branches: 'CSE · IT · DS',
    years: 'Year 3–4',
    requiredSkills: ['SQL', 'Python', 'Statistics', 'Power BI', 'ETL'],
    defaultOwned: ['SQL', 'Python'],
  },
];

export default function InteractiveMatchShowcase() {
  const [roleId, setRoleId] = useState(SAMPLE_ROLES[0].id);
  const [ownedByRole, setOwnedByRole] = useState(() =>
    Object.fromEntries(SAMPLE_ROLES.map((r) => [r.id, r.defaultOwned])),
  );
  const [meetsAcademic, setMeetsAcademic] = useState(true);

  const activeRole = useMemo(
    () => SAMPLE_ROLES.find((r) => r.id === roleId) || SAMPLE_ROLES[0],
    [roleId],
  );

  const ownedSkills = ownedByRole[activeRole.id] || [];

  const toggleSkill = (skill) => {
    setOwnedByRole((prev) => {
      const current = prev[activeRole.id] || [];
      const exists = current.includes(skill);
      return {
        ...prev,
        [activeRole.id]: exists
          ? current.filter((s) => s !== skill)
          : [...current, skill],
      };
    });
  };

  const matched = activeRole.requiredSkills.filter((s) => ownedSkills.includes(s));
  const missing = activeRole.requiredSkills.filter((s) => !ownedSkills.includes(s));
  const total = activeRole.requiredSkills.length;
  const matchPercent = total === 0 ? 0 : Math.round((matched.length / total) * 100);

  // Match Score Ring geometry
  const size = 128;
  const stroke = 10;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (matchPercent / 100) * circumference;

  const ringColor =
    matchPercent >= 75 ? '#34D399' : matchPercent >= 50 ? '#FBBF24' : '#94A3B8';
  const ringTextClass =
    matchPercent >= 75
      ? 'text-emerald-300'
      : matchPercent >= 50
        ? 'text-amber-300'
        : 'text-slate-300';
  const matchBand =
    matchPercent >= 75
      ? 'High Coverage'
      : matchPercent >= 50
        ? 'Moderate Coverage'
        : 'Low Coverage';

  return (
    <div className="relative mx-auto w-full max-w-4xl">
      {/* Subtle layered ambient glow under the showcase window */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-6 -bottom-6 top-8 rounded-3xl bg-[#1E2638]/20 blur-3xl"
      />

      <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#121724] text-slate-100 shadow-[0_30px_70px_-20px_rgba(30,38,56,0.5)]">
        {/* Window Top Chrome */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#171D2E] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F8C0A1]" aria-hidden="true" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/25" aria-hidden="true" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" aria-hidden="true" />
            <span className="ml-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-300">
              Interactive Match Preview
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F8C0A1]/30 bg-[#F8C0A1]/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#F8C0A1]">
              {matched.length} / {total} required
            </span>
          </div>
        </div>

        {/* Role Selector Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-white/10 bg-[#141A29] px-5 py-3">
          {SAMPLE_ROLES.map((role) => {
            const active = role.id === activeRole.id;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => setRoleId(role.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8C0A1] ${
                  active
                    ? 'bg-[#F8C0A1] text-[#1E2638] shadow-sm'
                    : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {role.label}
              </button>
            );
          })}
        </div>

        {/* Main Interactive Content Grid */}
        <div className="grid grid-cols-1 gap-6 p-5 sm:p-7 md:grid-cols-[1.35fr_0.85fr]">
          {/* Left: Toggleable Skills + Separate Eligibility */}
          <div className="flex flex-col gap-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-white">{activeRole.label}</h3>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {activeRole.company} · {activeRole.type} · {activeRole.stipend}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-medium text-slate-300">
                  <SlidersHorizontal className="h-3 w-3 text-[#F8C0A1]" aria-hidden="true" />
                  Click skills to toggle
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {activeRole.requiredSkills.map((skill) => {
                  const hasSkill = ownedSkills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      aria-pressed={hasSkill}
                      onClick={() => toggleSkill(skill)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8C0A1] ${
                        hasSkill
                          ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                          : 'border-dashed border-slate-500 bg-white/5 text-slate-300 hover:border-[#F8C0A1]/70 hover:text-white'
                      }`}
                    >
                      {hasSkill ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      ) : (
                        <CircleDashed className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      )}
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Matched vs Missing Summary */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                  Matched ({matched.length})
                </span>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                  {matched.length > 0 ? matched.join(', ') : 'None toggled yet'}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F8C0A1]">
                  Missing ({missing.length})
                </span>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {missing.length > 0 ? missing.join(', ') : 'Full required coverage'}
                </p>
              </div>
            </div>

            {/* Separate Academic Eligibility Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
              <div className="flex items-start gap-2.5">
                {meetsAcademic ? (
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-white">
                      Eligibility Check: {meetsAcademic ? 'Eligible' : 'Not Eligible'}
                    </span>
                    <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                      Separate Rule
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Min CGPA {activeRole.minCgpa.toFixed(1)} · {activeRole.branches} · {activeRole.years}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setMeetsAcademic((prev) => !prev)}
                className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-slate-200 transition-colors hover:border-[#F8C0A1]/50 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8C0A1]"
              >
                {meetsAcademic ? 'Simulate CGPA < Min' : 'Restore Eligible'}
              </button>
            </div>
          </div>

          {/* Right: Live Deterministic Match Score Ring */}
          <div className="flex flex-col items-center justify-between rounded-xl border border-white/10 bg-[#171E31] p-6 text-center">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Deterministic Score
            </span>

            <div className="relative my-4 flex items-center justify-center">
              <svg
                width={size}
                height={size}
                className="-rotate-90"
                role="img"
                aria-label={`Sample match coverage score ${matchPercent} percent`}
              >
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth={stroke}
                />
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={ringColor}
                  strokeWidth={stroke}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  style={{ transition: 'stroke-dashoffset 450ms cubic-bezier(0.4,0,0.2,1), stroke 250ms ease' }}
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className={`font-display text-3xl font-extrabold tabular-nums ${ringTextClass}`}>
                  {matchPercent}%
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {matchBand}
                </span>
              </div>
            </div>

            <div className="w-full space-y-3">
              <div className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 font-mono text-[11px] text-slate-300">
                Matches {matched.length} of {total} required skills (Coverage only)
              </div>
              <Link
                to="/register"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#F8C0A1] px-4 py-2 text-xs font-bold text-[#1E2638] transition-all hover:bg-[#F0B18E] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Try With Your Skills
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        {/* Footer Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#0E131F] px-5 py-2.5 text-[11px] text-slate-400">
          <span>
            <strong className="text-white">SkillBridge</strong> · Unweighted set intersection · No black-box AI scoring
          </span>
          <span className="font-mono text-[#F8C0A1]/85">
            Eligibility never alters match %
          </span>
        </div>
      </div>
    </div>
  );
}
