import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  GraduationCap,
  Search,
  Sparkles,
  Target,
  Users,
  Zap,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import HeroBridgeGraphic from '../components/shared/HeroBridgeGraphic';
import CompanyLogoMarquee from '../components/shared/CompanyLogoMarquee';
import Reveal from '../components/shared/Reveal';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../utils/auth';

const IMPACT_STATS = [
  {
    value: '150+',
    label: '150+ students',
    caption: 'Structured canonical skill profiles',
    icon: Users,
    iconBg: 'bg-[#FDECE3] text-[#C46238]',
  },
  {
    value: '40+',
    label: '40+ companies',
    caption: 'Verified hiring organizations',
    icon: Building2,
    iconBg: 'bg-[#ECEEF5] text-[#4A5474]',
  },
  {
    value: '20+',
    label: '20+ careers',
    caption: 'Internship & placement pathways',
    icon: Award,
    iconBg: 'bg-[#FDECE3] text-[#C46238]',
  },
  {
    value: '100%',
    label: 'Deterministic coverage',
    caption: 'Explainable matching, zero black box',
    icon: Target,
    iconBg: 'bg-[#ECEEF5] text-[#4A5474]',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    tag: 'Students',
    title: 'Map Student Skills',
    description:
      'Students build a structured profile using SkillBridge’s canonical skill taxonomy, academic branch, CGPA, and portfolio evidence.',
    icon: Users,
    accent: 'text-[#C46238]',
    pill: 'bg-[#FDECE3] text-[#C46238]',
  },
  {
    step: '02',
    tag: 'Companies',
    title: 'Publish Role Requirements',
    description:
      'Companies post verified internship and full-time roles with required skills alongside independent academic eligibility cutoffs.',
    icon: Briefcase,
    accent: 'text-[#4A5474]',
    pill: 'bg-[#ECEEF5] text-[#4A5474]',
  },
  {
    step: '03',
    tag: 'Matching',
    title: 'Match Coverage & Pipeline',
    description:
      'SkillBridge computes transparent coverage scores, evaluates eligibility separately, and advances candidates through forward-only hiring stages.',
    icon: Target,
    accent: 'text-[#C46238]',
    pill: 'bg-[#FDECE3] text-[#C46238]',
  },
  {
    step: '04',
    tag: 'Colleges',
    title: 'Feed College Insights',
    description:
      'Completed hiring outcomes and demand shortages flow back into college skill-gap dashboards to guide workshops and elective planning.',
    icon: Compass,
    accent: 'text-[#4A5474]',
    pill: 'bg-[#ECEEF5] text-[#4A5474]',
  },
];

const ROLE_CARDS = [
  {
    id: 'students',
    roleParam: 'student',
    badge: 'Students',
    title: 'See exact skill gaps before you apply',
    description:
      'Build one verified profile and get transparent match coverage for every role.',
    icon: GraduationCap,
    topBar: 'bg-[#F8C0A1]',
    iconBg: 'bg-[#FDECE3] text-[#C46238]',
    checkColor: 'text-[#C46238]',
    elevated: false,
    ctaLabel: 'Join as Student',
    bullets: [
      'Deterministic required skill coverage %',
      'Matched vs. missing skill breakdown',
      'Separate CGPA, branch & year eligibility',
      'Forward application & feedback tracking',
    ],
  },
  {
    id: 'companies',
    roleParam: 'company',
    badge: 'Companies',
    title: 'Hire from skill-mapped talent pools',
    description:
      'Post roles with canonical skills and shortlist candidates through an auditable pipeline.',
    icon: Building2,
    topBar: 'bg-[#4A5474]',
    iconBg: 'bg-[#ECEEF5] text-[#4A5474]',
    checkColor: 'text-[#4A5474]',
    elevated: true,
    ctaLabel: 'Register Company',
    bullets: [
      'Required skills & academic cutoffs',
      'Applicants ranked by skill coverage',
      'Forward-only hiring pipeline stages',
      'Structured feedback to campuses',
    ],
  },
  {
    id: 'colleges',
    roleParam: 'college',
    badge: 'Colleges',
    title: 'Turn hiring demand into curriculum insight',
    description:
      'Compare department skill supply directly against live industry demand.',
    icon: BarChart3,
    topBar: 'bg-[#F8C0A1]',
    iconBg: 'bg-emerald-50 text-emerald-700',
    checkColor: 'text-emerald-700',
    elevated: false,
    ctaLabel: 'Connect Placement Cell',
    bullets: [
      'Skill-gap matrix by shortage severity',
      'HIGH (≥30%), MODERATE & LOW gaps',
      'Direct links to verified recruiters',
      'Feedback & placement trends per cycle',
    ],
  },
];

const FOUR_STEPS = [
  {
    number: '1',
    title: 'Build Skill Profile',
    description:
      'Students create a verified profile with skills, projects, and certifications — validated against industry benchmarks.',
    icon: Target,
    iconBg: 'bg-[#FDECE3] text-[#C46238]',
    badgeBg: 'bg-[#242E47] text-white',
  },
  {
    number: '2',
    title: 'Match With Opportunities',
    description:
      'Our intelligence engine matches profiles to internships and placements using real skill demand data.',
    icon: Search,
    iconBg: 'bg-[#ECEEF5] text-[#4A5474]',
    badgeBg: 'bg-[#4A5474] text-white',
  },
  {
    number: '3',
    title: 'Identify Skill Gaps',
    description:
      'See the precise gap between current skills and what employers need, with recommended learning paths.',
    icon: BarChart3,
    iconBg: 'bg-[#FDECE3] text-[#C46238]',
    badgeBg: 'bg-[#C46238] text-white',
  },
  {
    number: '4',
    title: 'Connect With Industry',
    description:
      'Apply with confidence, get shortlisted by matching companies, and bridge the academia-industry divide.',
    icon: Zap,
    iconBg: 'bg-[#ECEEF5] text-[#4A5474]',
    badgeBg: 'bg-[#242E47] text-white',
  },
];

export default function Landing() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [location.hash]);

  if (!isLoading && user) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  return (
    <div className="public-shell min-h-screen bg-[#FAF9F5] text-[#1E2638]">
      <Navbar />

      <main>
        {/* 1. Full-Bleed Editorial Hero with Properly Framed Bridge Image */}
        <section id="home" className="relative bg-[#FAF9F5]">
          <div className="relative w-full lg:min-h-[860px] lg:h-[calc(100svh-56px)] lg:max-h-[960px] overflow-hidden">
            {/* Desktop full-bleed background artwork nudged slightly up while keeping text in the open sky */}
            <img
              src="/hero-bridge.jpg"
              alt="Slate-blue steel arch bridge at peach twilight connecting a warm-lit university campus and glass technology district"
              className="hidden h-[calc(100%-9rem)] w-full object-cover object-[50%_62%] lg:block lg:absolute lg:inset-x-0 lg:top-36"
            />
            {/* Seamless sky blend from hero background into top edge of image */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden lg:block lg:absolute lg:inset-x-0 lg:top-36 lg:h-28 bg-gradient-to-b from-[#FAF9F5] via-[#FAF9F5]/60 to-transparent"
            />
            {/* Soft bottom slate blend into marquee divider */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden lg:block lg:absolute lg:inset-x-0 lg:bottom-0 lg:h-20 bg-gradient-to-t from-[#242E47]/55 to-transparent"
            />

            {/* Centered Hero Masthead */}
            <div className="relative z-10 mx-auto max-w-4xl px-4 pt-[112px] pb-7 text-center sm:px-6 sm:pt-[124px] sm:pb-8 lg:pt-[122px]">
              <h1 className="animate-fade-in-up font-display text-[40px] font-extrabold leading-[1.08] tracking-tight text-[#1E2638] sm:text-[54px] lg:text-[64px]">
                Bridge Your Skills to{' '}
                <br className="hidden sm:inline" />
                <span className="text-[#4A5474]">Your Career</span>
                <span className="text-[#C46238]">.</span>
              </h1>

              <p className="animate-fade-in-up delay-2 mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#3E485C] sm:text-base">
                One transparent skill intelligence layer connecting{' '}
                <strong className="font-semibold text-[#1E2638]">students</strong>,{' '}
                <strong className="font-semibold text-[#1E2638]">companies</strong>, and{' '}
                <strong className="font-semibold text-[#1E2638]">colleges</strong> — built on deterministic coverage matching and real campus insight.
              </p>

              <div className="animate-fade-in-up delay-4 mt-6 flex flex-wrap items-center justify-center gap-3">
                <Button
                  variant="secondary"
                  size="md"
                  to="/register"
                  iconRight={ArrowUpRight}
                  className="!rounded-full !border-[#E8B294] !bg-[#F8C0A1] !px-6 !py-2.5 !text-[#1E2638] shadow-sm transition-all hover:-translate-y-0.5 hover:!bg-[#F1B28F]"
                >
                  Get Started
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  to="/login"
                  className="!rounded-full !border-[#242E47]/25 !bg-white/95 !px-6 !py-2.5 !text-[#1E2638] shadow-sm transition-all hover:-translate-y-0.5 hover:!border-[#242E47]"
                >
                  Explore Opportunities
                </Button>
              </div>

              <div className="animate-fade-in-up delay-6 mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-medium text-[#3E485C]">
                <a href="#how-it-works" className="transition-colors hover:text-[#C46238]">
                  How It Works ↓
                </a>
                <span className="text-[#4A5474]/40" aria-hidden="true">/</span>
                <a href="#roles" className="transition-colors hover:text-[#1E2638]">
                  Students · Companies · Colleges
                </a>
              </div>
            </div>

            {/* Mobile & Tablet clean uncropped 16:9 bridge image */}
            <div className="relative w-full aspect-[16/9] overflow-hidden lg:hidden">
              <img
                src="/hero-bridge.jpg"
                alt="Slate-blue steel arch bridge at peach twilight connecting a warm-lit university campus and glass technology district"
                className="h-full w-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#FAF9F5] to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#242E47]/50 to-transparent"
              />
            </div>
          </div>

          {/* 2. Deep Slate-Blue Auto-Rolling Transparent Company Logo Divider */}
          <CompanyLogoMarquee />
        </section>

        {/* 2. One Platform, Three Audiences */}
        <section id="roles" className="scroll-mt-6 bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="mx-auto mb-14 max-w-2xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CBD2E1] bg-[#FAF9F5] px-4 py-1.5 text-xs font-semibold text-[#4A5474]">
                <Sparkles className="h-3.5 w-3.5 text-[#C46238]" aria-hidden="true" />
                Who It&apos;s For
              </span>
              <h2 className="mt-5 font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-[#1E2638] sm:text-5xl">
                One platform. <span className="text-[#4A5474]">Three audiences.</span>
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#4E596E] sm:text-base">
                SkillBridge serves every side of the placement ecosystem — students, companies, and colleges — with a shared, intelligent skill graph.
              </p>
            </Reveal>

            {/* Merged Unified 3-Card Stakeholder Set */}
            <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
              {ROLE_CARDS.map((card, index) => {
                const Icon = card.icon;
                const glowBg =
                  card.id === 'companies'
                    ? 'bg-[#4A5474]/10'
                    : card.id === 'colleges'
                      ? 'bg-emerald-400/12'
                      : 'bg-[#F8C0A1]/28';
                return (
                  <Reveal key={card.id} delay={index * 70} className="h-full">
                    <article
                      className={`group relative flex h-full flex-col overflow-hidden rounded-[22px] border p-6 ring-1 ring-inset ring-white/80 transition-all duration-300 hover:-translate-y-1.5 ${
                        card.elevated
                          ? 'border-[#C8D1E3] bg-gradient-to-b from-[#F8FAFD] via-white to-white shadow-[0_20px_50px_-28px_rgba(36,46,71,0.28)] hover:border-[#4A5474]/45 hover:shadow-[0_26px_58px_-26px_rgba(36,46,71,0.34)]'
                          : 'border-[#E5E8F0] bg-gradient-to-b from-[#FCFCFB] via-white to-white shadow-[0_14px_38px_-26px_rgba(30,38,56,0.2)] hover:border-[#CBD3E4] hover:shadow-[0_22px_48px_-24px_rgba(30,38,56,0.26)]'
                      }`}
                    >
                      {/* Delicate top rim accent */}
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 top-0 h-[3px] opacity-90 ${card.topBar}`}
                      />
                      {/* Soft ambient corner glow */}
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full blur-2xl opacity-60 transition-opacity duration-300 group-hover:opacity-100 ${glowBg}`}
                      />

                      <div className="relative flex items-center justify-between gap-3">
                        <span
                          className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ring-1 ring-inset ring-black/5 shadow-sm transition-transform duration-300 group-hover:scale-105 ${card.iconBg}`}
                        >
                          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                        </span>
                        <span className="rounded-full border border-[#E2E6F0] bg-[#FAF9F5]/90 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4E596E]">
                          0{index + 1} / {card.badge}
                        </span>
                      </div>

                      <h3 className="relative mt-5 font-display text-lg font-bold leading-snug tracking-tight text-[#1E2638]">
                        {card.title}
                      </h3>
                      <p className="relative mt-1.5 text-[13px] leading-relaxed text-[#4E596E]">
                        {card.description}
                      </p>

                      <ul className="relative mt-4 flex-1 space-y-2.5 border-t border-[#EAEDF4] pt-4">
                        {card.bullets.map((bullet) => (
                          <li
                            key={bullet}
                            className="flex items-start gap-2.5 text-[13px] leading-snug text-slate-700"
                          >
                            <span
                              className={`mt-0.5 inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full ring-1 ring-inset ring-black/5 ${card.iconBg}`}
                              aria-hidden="true"
                            >
                              <CheckCircle2 className={`h-3 w-3 ${card.checkColor}`} />
                            </span>
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="relative mt-5">
                        <Button
                          variant="outline"
                          size="sm"
                          to={`/register?role=${card.roleParam}`}
                          fullWidth
                          iconRight={ArrowRight}
                          className="!rounded-full !border-[#CFD6E6] !bg-white !font-semibold !text-[#1E2638] shadow-[0_2px_8px_-4px_rgba(30,38,56,0.12)] transition-all duration-200 group-hover:!border-[#242E47] group-hover:!bg-[#242E47] group-hover:!text-white"
                        >
                          {card.ctaLabel}
                        </Button>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. From Profile to Placement in Four Steps */}
        <section
          id="how-it-works"
          className="scroll-mt-6 border-y border-[#E9D3C3] bg-[#FAF1EA]/65 py-20 sm:py-28"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="mx-auto mb-14 max-w-2xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CBD2E1] bg-white px-4 py-1.5 text-xs font-semibold text-[#4A5474] shadow-2xs">
                <Zap className="h-3.5 w-3.5 text-[#C46238]" aria-hidden="true" />
                How It Works
              </span>
              <h2 className="mt-5 font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-[#1E2638] sm:text-5xl">
                From profile to <span className="text-[#4A5474]">placement</span>
                <br className="hidden sm:inline" /> in four steps.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#4E596E] sm:text-base">
                A guided flow that turns raw skills into matched, real-world opportunities — with continuous feedback from industry demand.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
              {FOUR_STEPS.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <Reveal key={step.number} delay={idx * 70} className="relative h-full">
                    <div className="group relative flex h-full flex-col overflow-visible rounded-[22px] border border-[#E6DFD9] bg-gradient-to-b from-white to-[#FCFBF9] p-7 shadow-[0_14px_38px_-24px_rgba(30,38,56,0.2)] ring-1 ring-inset ring-white/90 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#D4B8A5] hover:shadow-[0_24px_50px_-24px_rgba(30,38,56,0.26)]">
                      {/* Soft ambient corner tint */}
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute right-0 top-0 h-28 w-28 overflow-hidden rounded-tr-[22px] opacity-55 transition-opacity duration-300 group-hover:opacity-100 ${
                          idx % 2 === 0
                            ? 'bg-[radial-gradient(circle_at_top_right,rgba(248,192,161,0.38),transparent_70%)]'
                            : 'bg-[radial-gradient(circle_at_top_right,rgba(74,84,116,0.16),transparent_70%)]'
                        }`}
                      />

                      {/* Double-ringed floating numbered badge */}
                      <span
                        className={`absolute -top-3.5 right-6 inline-flex h-8 w-8 items-center justify-center rounded-full font-display text-xs font-extrabold shadow-md ring-4 ring-[#FAF1EA] transition-transform duration-300 group-hover:scale-110 ${step.badgeBg}`}
                      >
                        {step.number}
                      </span>

                      <span
                        className={`relative inline-flex h-12 w-12 items-center justify-center rounded-xl ring-1 ring-inset ring-black/5 shadow-sm transition-transform duration-300 group-hover:scale-105 ${step.iconBg}`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>

                      <h3 className="relative mt-6 font-display text-lg font-bold tracking-tight text-[#1E2638]">
                        {step.title}
                      </h3>
                      <p className="relative mt-2.5 text-sm leading-relaxed text-[#4E596E]">
                        {step.description}
                      </p>
                    </div>

                    {idx < FOUR_STEPS.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none hidden lg:flex lg:absolute lg:top-1/2 lg:-right-[29px] lg:z-10 lg:h-7 lg:w-7 lg:-translate-y-1/2 items-center justify-center rounded-full border border-[#E6DFD9] bg-white text-[#4A5474] shadow-[0_4px_12px_-4px_rgba(30,38,56,0.2)]"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. A Continuous Loop That Sharpens Every Campus */}
        <section id="closed-loop" className="scroll-mt-6 bg-[#FAF9F5] py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-14 lg:grid-cols-[0.46fr_0.54fr] lg:items-start lg:gap-16">
              {/* Sticky Left Column */}
              <div className="lg:sticky lg:top-28">
                <Reveal>
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C46238]">
                    <span className="h-[2px] w-5 bg-[#C46238]" aria-hidden="true" />
                    Closed-Loop System
                  </span>
                  <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.12] tracking-tight text-[#1E2638] sm:text-5xl">
                    A continuous loop that sharpens{' '}
                    <span className="text-[#4A5474]">every campus.</span>
                  </h2>
                  <p className="mt-4 max-w-md text-sm leading-relaxed text-[#4E596E] sm:text-base">
                    Every application, shortlisting decision, and feedback note flows back to institutions—turning hiring reality into clear curriculum priorities.
                  </p>

                  <div className="mt-8 hidden max-w-md sm:block">
                    <HeroBridgeGraphic />
                  </div>
                </Reveal>
              </div>

              {/* Right Numbered Timeline */}
              <div className="divide-y divide-[#D9DCE6]">
                {WORKFLOW_STEPS.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <Reveal key={item.step} delay={idx * 70}>
                      <div className="group grid grid-cols-1 gap-4 py-8 sm:grid-cols-[84px_1fr] sm:items-start sm:py-10">
                        <span
                          className={`font-editorial text-5xl leading-none tracking-tight sm:text-6xl ${item.accent}`}
                        >
                          {item.step}
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${item.pill}`}
                            >
                              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                              {item.tag}
                            </span>
                          </div>
                          <h3 className="mt-3 font-display text-xl font-bold text-[#1E2638] sm:text-2xl">
                            {item.title}
                          </h3>
                          <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#4E596E] sm:text-[15px]">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 5. A Growing Skill Network (Stats Section, directly above CTA) */}
        <section id="stats" className="scroll-mt-6 border-t border-[#ECEEF2] bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="mx-auto mb-12 max-w-2xl text-center">
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#1E2638] sm:text-5xl">
                A growing <span className="text-[#4A5474]">skill network.</span>
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#4E596E] sm:text-base">
                Real scale across students, employers, opportunities, and tracked skills — all on one intelligence layer.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {IMPACT_STATS.map((stat, idx) => {
                const Icon = stat.icon;
                const isBlue = idx % 2 === 0;
                return (
                  <Reveal key={stat.label} delay={idx * 60} className="h-full">
                    <div className="group relative flex h-full flex-col items-center justify-center overflow-hidden rounded-[22px] border border-[#E5E8F0] bg-gradient-to-b from-[#FCFCFD] via-white to-white px-6 py-10 text-center shadow-[0_12px_34px_-22px_rgba(30,38,56,0.18)] ring-1 ring-inset ring-white/90 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#CBD3E4] hover:shadow-[0_22px_48px_-22px_rgba(30,38,56,0.26)] sm:py-12">
                      {/* Soft top hairline accent */}
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-8 top-0 h-[2px] rounded-full opacity-80 transition-all duration-300 group-hover:inset-x-4 ${
                          isBlue ? 'bg-[#4A5474]/55' : 'bg-[#F8C0A1]'
                        }`}
                      />
                      {/* Ambient hover halo */}
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute -top-12 h-32 w-32 rounded-full blur-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${
                          isBlue ? 'bg-[#4A5474]/12' : 'bg-[#F8C0A1]/30'
                        }`}
                      />

                      <span
                        className={`relative mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl ring-1 ring-inset ring-black/5 shadow-sm transition-transform duration-300 group-hover:scale-110 ${stat.iconBg}`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span
                        className={`relative font-display text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl ${
                          isBlue ? 'text-[#4A5474]' : 'text-[#C46238]'
                        }`}
                      >
                        {stat.value}
                      </span>
                      <span className="relative mt-2 text-xs font-semibold text-[#4E596E]">
                        {stat.label}
                      </span>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. Bottom CTA Banner */}
        <section className="bg-[#FAF9F5] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="relative overflow-hidden rounded-2xl border border-[#1E2638]/15 bg-gradient-to-br from-[#2E3854] via-[#242E47] to-[#1A2135] px-6 py-16 text-center text-white shadow-xl sm:px-12 sm:py-20">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#F8C0A1]/18 blur-3xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#4A5474]/40 blur-3xl"
                />

                <h2 className="relative mx-auto max-w-3xl font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
                  Ready to bridge the skill gap?
                </h2>
                <p className="relative mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
                  Join thousands of students, companies, and colleges already using SkillBridge to turn skills into careers.
                </p>
                <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
                  <Button
                    variant="secondary"
                    size="lg"
                    to="/register"
                    iconRight={ArrowRight}
                    className="!rounded-full !border-[#F8C0A1] !bg-[#F8C0A1] !text-[#1E2638] shadow-sm transition-all hover:-translate-y-0.5 hover:!bg-[#F1B28F]"
                  >
                    Get Started Free
                  </Button>
                  <Button
                    variant="ghost"
                    size="lg"
                    to="/login"
                    className="!rounded-full !border !border-white/30 !bg-white/5 !text-white hover:!bg-white/15"
                  >
                    Sign In
                  </Button>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
