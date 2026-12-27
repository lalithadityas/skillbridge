import { Link } from 'react-router-dom';

const LEFT_NAV_LINKS = [
  { label: 'About', to: '/#roles' },
  { label: 'How it works', to: '/#how-it-works' },
  { label: 'Impact', to: '/#stats' },
];

const TRUST_LOGOS = ['Microsoft', 'Amazon', 'Google', 'JPMC', 'Flipkart', 'PayPal'];

export default function AuthShell({
  headline,
  subtitle,
  children,
  trustLabel = 'Trusted by 150+ students & 40+ companies',
  footerText = 'Hiring Tracks & Target Employers',
}) {
  return (
    <div className="public-shell auth-minimal min-h-screen w-full bg-white p-3 sm:p-4 lg:h-screen lg:overflow-hidden lg:p-5 grid grid-cols-1 lg:grid-cols-[1.04fr_0.96fr] gap-4 lg:gap-0">
      {/* Left Rounded Dark Atmospheric Panel (locked in place on desktop) */}
      <div className="relative hidden lg:flex lg:h-full flex-col justify-between overflow-hidden rounded-[24px] bg-[#0B0F19] p-10 xl:p-12 text-white">
        {/* Diffused Slate-Blue + Peach Glow Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(640px 560px at 78% 74%, rgba(56, 102, 178, 0.72), transparent 62%),' +
              'radial-gradient(480px 400px at 66% 96%, rgba(28, 76, 148, 0.6), transparent 64%),' +
              'radial-gradient(420px 320px at 18% 22%, rgba(248, 192, 161, 0.14), transparent 66%),' +
              'radial-gradient(500px 380px at 88% 14%, rgba(74, 84, 116, 0.28), transparent 68%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,15,25,0.45) 0%, rgba(11,15,25,0) 40%, rgba(11,15,25,0.5) 100%)',
          }}
        />

        {/* Top Bar Inside Dark Panel */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8C0A1]"
          >
            <img
              src="/logo-mark.png"
              alt="SkillBridge logo"
              className="h-8 w-8 object-contain brightness-0 invert"
            />
            <span className="font-display text-base font-bold tracking-tight text-white">
              SkillBridge
            </span>
          </Link>

          <nav aria-label="Auth quick links" className="flex items-center gap-6 text-[13px] font-medium text-white/75">
            {LEFT_NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="transition-colors hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Bottom Hero Copy */}
        <div className="relative z-10 max-w-md pt-24">
          <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 backdrop-blur-md">
            <div className="flex -space-x-2" aria-hidden="true">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#0B0F19] bg-[#F8C0A1] text-[10px] font-bold text-[#1E2638]">
                S
              </span>
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#0B0F19] bg-[#4A5474] text-[10px] font-bold text-white">
                C
              </span>
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#0B0F19] bg-emerald-200 text-[10px] font-bold text-emerald-950">
                I
              </span>
            </div>
            <span className="pr-1 text-xs font-medium text-white/90">
              {trustLabel}
            </span>
          </div>

          <h2 className="font-display text-4xl xl:text-[44px] font-semibold leading-[1.08] tracking-tight text-white">
            {headline}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-white/70">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Right Open Minimalist White Form Panel (scrollable independently on desktop) */}
      <div className="flex flex-col bg-white lg:h-full lg:overflow-y-auto px-5 py-8 sm:px-10 lg:px-14 xl:px-20">
        <div className="mx-auto my-auto w-full max-w-[390px]">
          <div className="mb-6 flex justify-center">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A5474]"
            >
              <img
                src="/logo-mark.png"
                alt="SkillBridge logo"
                className="h-9 w-9 object-contain mix-blend-multiply"
              />
              <span className="font-display text-base font-extrabold tracking-tight text-[#1E2638] lg:hidden">
                Skill<span className="text-[#4A5474]">Bridge</span>
              </span>
            </Link>
          </div>

          {children}

          <div className="mt-10 border-t border-[#ECEDF0] pt-6">
            <p className="text-[11px] font-semibold text-[#5C6475]">
              {footerText}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-bold tracking-tight text-[#1E2638]/75">
              {TRUST_LOGOS.map((brand) => (
                <span key={brand} className="select-none">
                  {brand}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
