import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Github, Linkedin, Mail, Twitter } from 'lucide-react';

const PLATFORM_LINKS = [
  { label: 'Home', target: 'home' },
  { label: 'Features', target: 'roles' },
  { label: 'How It Works', target: 'how-it-works' },
  { label: 'About', target: 'closed-loop' },
];

const RESOURCE_LINKS = [
  { label: 'About', target: 'closed-loop' },
  { label: 'Contact', href: '#contact' },
  { label: 'Privacy', href: '#privacy' },
  { label: 'Terms', href: '#terms' },
];

const GET_STARTED_LINKS = [
  { label: 'Login', to: '/login' },
  { label: 'Create Account', to: '/register' },
  { label: 'For Companies', target: 'roles' },
  { label: 'For Colleges', target: 'roles' },
];

const SOCIAL_LINKS = [
  { label: 'Twitter', icon: Twitter, href: '#twitter' },
  { label: 'LinkedIn', icon: Linkedin, href: '#linkedin' },
  {
    label: 'GitHub',
    icon: Github,
    href: 'https://github.com/lalithadityas/SkillBridge',
    external: true,
  },
  { label: 'Email', icon: Mail, href: '#contact' },
];

export default function Footer() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionClick = (e, targetId) => {
    e.preventDefault();
    if (location.pathname !== '/') {
      navigate(`/#${targetId}`);
      return;
    }
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <footer className="border-t border-white/10 bg-[#141A29] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-5">
            <Link
              to="/"
              onClick={(e) => handleSectionClick(e, 'home')}
              className="inline-flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8C0A1]"
            >
              <img
                src="/logo-mark.png"
                alt="SkillBridge emblem"
                className="h-9 w-9 object-contain brightness-0 invert"
              />
              <span className="font-display text-xl font-extrabold tracking-tight text-white">
                Skill<span className="text-[#F8C0A1]">Bridge</span>
              </span>
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
              The academia-industry skill intelligence platform bridging the gap
              between what students learn and what employers need.
            </p>

            <div className="mt-6 flex items-center gap-2.5">
              {SOCIAL_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    aria-label={item.label}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noreferrer' : undefined}
                    onClick={item.external ? undefined : (e) => e.preventDefault()}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition-colors hover:border-[#F8C0A1]/40 hover:bg-[#F8C0A1]/15 hover:text-[#F8C0A1] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8C0A1]"
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Platform Column */}
          <div className="lg:col-span-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-white">
              Platform
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {PLATFORM_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={`#${item.target}`}
                    onClick={(e) => handleSectionClick(e, item.target)}
                    className="text-slate-400 transition-colors hover:text-[#F8C0A1] focus:outline-none focus-visible:text-[#F8C0A1]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Column */}
          <div className="lg:col-span-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-white">
              Resources
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {RESOURCE_LINKS.map((item) => (
                <li key={item.label}>
                  {item.target ? (
                    <a
                      href={`#${item.target}`}
                      onClick={(e) => handleSectionClick(e, item.target)}
                      className="text-slate-400 transition-colors hover:text-[#F8C0A1] focus:outline-none focus-visible:text-[#F8C0A1]"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <a
                      href={item.href}
                      onClick={(e) => e.preventDefault()}
                      className="text-slate-400 transition-colors hover:text-[#F8C0A1] focus:outline-none focus-visible:text-[#F8C0A1]"
                    >
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Get Started Column */}
          <div className="lg:col-span-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-white">
              Get Started
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {GET_STARTED_LINKS.map((item) => (
                <li key={item.label}>
                  {item.to ? (
                    <Link
                      to={item.to}
                      className="text-slate-400 transition-colors hover:text-[#F8C0A1] focus:outline-none focus-visible:text-[#F8C0A1]"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <a
                      href={`#${item.target}`}
                      onClick={(e) => handleSectionClick(e, item.target)}
                      className="text-slate-400 transition-colors hover:text-[#F8C0A1] focus:outline-none focus-visible:text-[#F8C0A1]"
                    >
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} SkillBridge. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a
              href="#privacy"
              onClick={(e) => e.preventDefault()}
              className="transition-colors hover:text-[#F8C0A1]"
            >
              Privacy Policy
            </a>
            <a
              href="#terms"
              onClick={(e) => e.preventDefault()}
              className="transition-colors hover:text-[#F8C0A1]"
            >
              Terms of Service
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
