import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const TABS = [
  {
    id: 'student',
    label: 'Student Workspace',
    eyebrow: 'FOR STUDENTS',
    icon: GraduationCap,
    headline: 'Know where you stand before clicking apply.',
    summary:
      'Keep a single verified skill profile and immediately inspect matched skills, missing requirements, and academic eligibility side by side.',
    ctaLabel: 'Open Student Portal',
    accent: 'peach',
  },
  {
    id: 'company',
    label: 'Company Hiring',
    eyebrow: 'FOR COMPANIES',
    icon: Building2,
    headline: 'Shortlist candidates with transparent coverage proof.',
    summary:
      'Post internships or full-time roles with canonical skill lists and review eligible applicants ranked deterministically inside a forward-only pipeline.',
    ctaLabel: 'Register Company',
    accent: 'blue',
  },
  {
    id: 'college',
    label: 'College Insights',
    eyebrow: 'FOR PLACEMENT CELLS',
    icon: BarChart3,
    headline: 'Turn live market demand into campus action.',
    summary:
      'Spot exactly where campus skill supply lags industry demand using severity bands (HIGH ≥30%, MODERATE, LOW, SURPLUS) and aggregate employer feedback.',
    ctaLabel: 'Connect Placement Cell',
    accent: 'peach',
  },
];

function StudentPreview() {
  const opps = [
    {
      role: 'Backend Java Intern',
      org: 'Veritas Cloud',
      match: 80,
      eligible: true,
      skills: ['Java', 'Spring Boot', 'SQL', 'REST APIs'],
      missing: 'Docker',
    },
    {
      role: 'Frontend React Engineer',
      org: 'Northstar Labs',
      match: 60,
      eligible: true,
      skills: ['JavaScript', 'React', 'Git'],
      missing: 'Tailwind CSS',
    },
    {
      role: 'Platform QA Analyst',
      org: 'Meridian Grid',
      match: 100,
      eligible: false,
      skills: ['SQL', 'Postman', 'Java'],
      missing: null,
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between border-b border-[#E7E9F0] pb-3">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#C46238]">
            Recommended Matches
          </p>
          <p className="text-sm font-bold text-[#1E2638]">Asha Nair · B.Tech CSE</p>
        </div>
        <span className="rounded-full bg-[#ECEEF5] px-2.5 py-1 text-[11px] font-semibold text-[#4A5474]">
          8 Skills Mapped
        </span>
      </div>

      {opps.map((o) => (
        <div
          key={o.role}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E7E9F0] bg-[#FAF9F5] p-3.5 transition-colors hover:border-[#4A5474]/40"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-[#1E2638]">{o.role}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  o.eligible
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-800'
                }`}
              >
                {o.eligible ? 'Eligible' : 'CGPA < 7.5'}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#4E596E]">
              {o.org} · {o.missing ? `Missing: ${o.missing}` : 'All required skills covered'}
            </p>
          </div>
          <div className="text-right">
            <span
              className={`font-display text-lg font-extrabold tabular-nums ${
                o.match >= 75 ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {o.match}%
            </span>
            <p className="text-[10px] text-slate-500">coverage</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function CompanyPreview() {
  const candidates = [
    { name: 'Rohan Mehta', dept: 'CSE · Yr 4', match: 100, stage: 'INTERVIEW', eligible: true },
    { name: 'Priya Menon', dept: 'IT · Yr 4', match: 80, stage: 'SHORTLISTED', eligible: true },
    { name: 'Karthik Rao', dept: 'ECE · Yr 3', match: 60, stage: 'APPLIED', eligible: true },
  ];

  const stageStyle = {
    INTERVIEW: 'bg-[#ECEEF5] text-[#4A5474] border-[#CFD6E6]',
    SHORTLISTED: 'bg-[#FDECE3] text-[#C46238] border-[#EABBA0]',
    APPLIED: 'bg-sky-50 text-sky-700 border-sky-200',
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between border-b border-[#E7E9F0] pb-3">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#4A5474]">
            Applicant Pipeline
          </p>
          <p className="text-sm font-bold text-[#1E2638]">Backend Java Intern · Verified</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
          Forward-Only
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#E7E9F0] text-[10px] uppercase tracking-wider text-slate-500">
              <th className="py-2 pr-3 font-semibold">Candidate</th>
              <th className="py-2 pr-3 font-semibold">Match</th>
              <th className="py-2 font-semibold text-right">Stage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ECEEF2]">
            {candidates.map((c) => (
              <tr key={c.name}>
                <td className="py-3 pr-3">
                  <p className="font-bold text-[#1E2638]">{c.name}</p>
                  <p className="text-[11px] text-slate-500">{c.dept}</p>
                </td>
                <td className="py-3 pr-3 font-display text-sm font-bold text-[#4A5474] tabular-nums">
                  {c.match}%
                </td>
                <td className="py-3 text-right">
                  <span
                    className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${stageStyle[c.stage]}`}
                  >
                    {c.stage}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CollegePreview() {
  const rows = [
    { skill: 'Docker & CI', demand: 74, avail: 31, band: 'HIGH', tone: 'bg-rose-500', badge: 'bg-rose-50 text-rose-700' },
    { skill: 'Spring Boot', demand: 68, avail: 44, band: 'MOD', tone: 'bg-amber-500', badge: 'bg-amber-50 text-amber-800' },
    { skill: 'SQL Queries', demand: 82, avail: 73, band: 'LOW', tone: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-700' },
    { skill: 'Core Java', demand: 65, avail: 78, band: 'SURPLUS', tone: 'bg-sky-500', badge: 'bg-sky-50 text-sky-700' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[#E7E9F0] pb-3">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#C46238]">
            Campus Supply vs. Demand
          </p>
          <p className="text-sm font-bold text-[#1E2638]">Institution-Level Gap Matrix</p>
        </div>
        <span className="rounded-full bg-[#FDECE3] px-2.5 py-1 text-[11px] font-semibold text-[#C46238]">
          OD-01 Bands
        </span>
      </div>

      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.skill} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#1E2638]">{r.skill}</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-slate-500">
                  D {r.demand}% / A {r.avail}%
                </span>
                <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${r.badge}`}>
                  {r.band}
                </span>
              </div>
            </div>
            <div className="relative h-2 overflow-hidden rounded-full bg-[#ECEEF5]">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-[#4A5474]/35"
                style={{ width: `${r.demand}%` }}
              />
              <div
                className={`absolute inset-y-0 left-0 rounded-full ${r.tone}`}
                style={{ width: `${r.avail}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function RolePortalShowcase() {
  const [activeId, setActiveId] = useState('student');
  const active = TABS.find((t) => t.id === activeId) || TABS[0];

  return (
    <div className="overflow-hidden rounded-2xl border border-[#DCE1EC] bg-white shadow-[0_24px_60px_-30px_rgba(30,38,56,0.22)]">
      {/* Top Segmented Role Tabs */}
      <div
        role="tablist"
        aria-label="Portal previews"
        className="grid grid-cols-1 border-b border-[#E7E9F0] bg-[#FAF9F5] sm:grid-cols-3"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.id === active.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveId(tab.id)}
              className={`relative flex items-center justify-center gap-2 px-5 py-4 text-sm font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4A5474] ${
                isActive
                  ? 'bg-white text-[#1E2638]'
                  : 'text-[#4E596E] hover:bg-white/60 hover:text-[#1E2638]'
              }`}
            >
              <Icon
                className={`h-4 w-4 ${
                  isActive
                    ? tab.accent === 'peach'
                      ? 'text-[#C46238]'
                      : 'text-[#4A5474]'
                    : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
              <span>{tab.label}</span>
              {isActive && (
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-[3px] ${
                    tab.accent === 'peach' ? 'bg-[#F8C0A1]' : 'bg-[#4A5474]'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Stage Body */}
      <div className="grid grid-cols-1 gap-8 p-6 sm:p-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
        <div>
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${
              active.accent === 'peach'
                ? 'bg-[#FDECE3] text-[#C46238]'
                : 'bg-[#ECEEF5] text-[#4A5474]'
            }`}
          >
            {active.eyebrow}
          </span>
          <h3 className="mt-4 font-editorial text-3xl font-normal leading-tight text-[#1E2638] sm:text-4xl">
            {active.headline}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[#4E596E]">{active.summary}</p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-full bg-[#242E47] px-5 py-2.5 text-xs font-semibold text-white transition-all hover:bg-[#364263]"
            >
              {active.ctaLabel}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Role-scoped access
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#E7E9F0] bg-white p-5 shadow-xs sm:p-6">
          {active.id === 'student' && <StudentPreview />}
          {active.id === 'company' && <CompanyPreview />}
          {active.id === 'college' && <CollegePreview />}
        </div>
      </div>
    </div>
  );
}
