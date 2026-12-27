import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import Button from './ui/Button';

const NAV_ITEMS = [
  { label: 'Home', target: 'home' },
  { label: 'About', target: 'roles' },
  { label: 'For Students', to: '/register?role=student' },
  { label: 'For Colleges', to: '/register?role=college' },
  { label: 'For Industries', to: '/register?role=company' },
  { label: 'Impact', target: 'stats' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const handleSectionLink = (e, targetId) => {
    e.preventDefault();
    setMobileOpen(false);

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
    <header className="public-shell absolute inset-x-0 top-0 z-40 bg-transparent">
      <div className="flex h-[72px] w-full items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <Link
          to="/"
          onClick={(e) => {
            if (location.pathname === '/') {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
              setMobileOpen(false);
            }
          }}
          className="inline-flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A5474]"
        >
          <img
            src="/logo-mark.png"
            alt="SkillBridge logo"
            className="h-9 w-9 object-contain mix-blend-multiply"
          />
          <span className="font-display text-[17px] font-extrabold tracking-tight text-[#1E2638]">
            Skill<span className="text-[#4A5474]">Bridge</span>
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_ITEMS.map((item) =>
            item.to ? (
              <Link
                key={item.label}
                to={item.to}
                className="rounded-md px-3.5 py-1.5 text-[13px] font-medium text-[#3E485C] transition-colors hover:text-[#1E2638] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A5474]"
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.label}
                href={`#${item.target}`}
                onClick={(e) => handleSectionLink(e, item.target)}
                className="rounded-md px-3.5 py-1.5 text-[13px] font-medium text-[#3E485C] transition-colors hover:text-[#1E2638] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A5474]"
              >
                {item.label}
              </a>
            ),
          )}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            to="/register"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E8B294] bg-[#F8C0A1] px-4 py-1.5 text-[13px] font-semibold text-[#1E2638] transition-all hover:bg-[#F2B18C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A5474]"
          >
            Get Started
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center rounded-full border border-[#CBD2E1]/80 bg-white/90 px-4 py-1.5 text-[13px] font-semibold text-[#1E2638] transition-all hover:border-[#4A5474] hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A5474]"
          >
            Sign In
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          aria-controls="public-mobile-menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#CBD2E1]/80 bg-white/90 text-[#1E2638] transition-colors hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A5474] lg:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="public-mobile-menu"
          className="border-t border-[#CBD2E1]/80 bg-[#FAF9F5]/95 px-4 pb-5 pt-3 shadow-lg backdrop-blur-md lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) =>
              item.to ? (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#1E2638] transition-colors hover:bg-[#FDECE3]"
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={`#${item.target}`}
                  onClick={(e) => handleSectionLink(e, item.target)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#1E2638] transition-colors hover:bg-[#FDECE3]"
                >
                  {item.label}
                </a>
              ),
            )}
          </nav>

          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[#1E2638]/10 pt-4">
            <Button variant="outline" size="sm" to="/login" fullWidth className="!rounded-full">
              Sign In
            </Button>
            <Button
              variant="primary"
              size="sm"
              to="/register"
              fullWidth
              className="!rounded-full !bg-[#4A5474] !border-[#4A5474] hover:!bg-[#3F4865] !shadow-none"
            >
              Get Started
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
