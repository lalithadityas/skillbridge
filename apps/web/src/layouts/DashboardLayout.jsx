import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Menu, LogOut, Search, Settings, X } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { getDisplayName, normalizeRole } from '@/utils/auth';

const QUICK_SEARCH_ROUTES = {
  STUDENT: { path: '/student/opportunities', placeholder: 'Search opportunities...' },
  COMPANY: { path: '/company/candidates', placeholder: 'Search applicants...' },
  COLLEGE: { path: '/college/students', placeholder: 'Search student roster...' },
  ADMIN: { path: '/admin/users', placeholder: 'Search user accounts...' },
};

const PROFILE_ROUTES = {
  STUDENT: '/student/profile',
  COMPANY: '/company/profile',
  COLLEGE: '/college/profile',
  ADMIN: '/admin/verifications',
};

export default function DashboardLayout({ navItems, roleLabel }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const displayName = getDisplayName(user);
  const userInitials =
    displayName
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'U';

  const normalizedRole = normalizeRole(user?.role || roleLabel);
  const searchTarget = QUICK_SEARCH_ROUTES[normalizedRole] || {
    path: location.pathname,
    placeholder: 'Search workspace...',
  };
  const settingsItem = navItems.find((item) => item.path?.endsWith('/settings'));
  const profileRoute = PROFILE_ROUTES[normalizedRole];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const trimmed = quickQuery.trim();
    if (trimmed) {
      navigate(`${searchTarget.path}?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate(searchTarget.path);
    }
    setQuickQuery('');
  };

  const isActive = (path) => {
    if (!path) return false;
    if (location.pathname === path) return true;
    // Avoid marking /company/opportunities active when on /company/opportunities/create
    if (
      path === '/company/opportunities' &&
      location.pathname === '/company/opportunities/create'
    ) {
      return false;
    }
    return location.pathname.startsWith(`${path}/`);
  };

  const currentTitle =
    navItems.find((item) => isActive(item.path))?.label || `${roleLabel} Portal`;

  const mainNavItems = navItems.filter(
    (item) => item.action !== 'logout' && !item.path?.endsWith('/settings'),
  );
  const accountNavItems = navItems.filter(
    (item) => item.action === 'logout' || item.path?.endsWith('/settings'),
  );

  const renderNavButton = (item) => {
    const Icon = item.icon;
    if (item.action === 'logout') {
      return (
        <button
          key={item.label}
          type="button"
          className="sidebar-link logout w-full"
          onClick={handleLogout}
        >
          <Icon size={16} />
          <span>{item.label}</span>
        </button>
      );
    }
    const active = isActive(item.path);
    return (
      <button
        key={item.label}
        type="button"
        className={`sidebar-link w-full ${active ? 'active' : ''}`}
        aria-current={active ? 'page' : undefined}
        onClick={() => {
          navigate(item.path);
          setSidebarOpen(false);
        }}
      >
        <Icon size={16} />
        <span>{item.label}</span>
      </button>
    );
  };

  return (
    <div className="dashboard-layout">
      {sidebarOpen && (
        <div
          className="sidebar-mobile-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar ${sidebarOpen ? 'open' : ''}`}
        aria-label={`${roleLabel} navigation`}
      >
        <div className="sidebar-header justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo-mark.png"
              alt="SkillBridge logo"
              className="h-9 w-9 shrink-0 object-contain brightness-0 invert"
            />
            <div className="flex flex-col">
              <span className="sidebar-logo">
                Skill<span className="text-[#F8C0A1]">Bridge</span>
              </span>
              <span className="sidebar-logo-subtitle">Academia–Industry Portal</span>
            </div>
          </div>
          <button
            type="button"
            className="btn-icon sidebar-toggle-btn text-white/70 hover:bg-white/10 hover:text-white"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav flex flex-col justify-between">
          <div>
            <div className="sidebar-section-label">Main Menu</div>
            {mainNavItems.map(renderNavButton)}
          </div>

          {accountNavItems.length > 0 && (
            <div className="mt-3 border-t border-white/10 pt-2">
              <div className="sidebar-section-label">Account</div>
              {accountNavItems.map(renderNavButton)}
            </div>
          )}
        </nav>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              className="btn-icon sidebar-toggle-btn"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <h1 className="dashboard-topbar-title">{currentTitle}</h1>

            <form
              onSubmit={handleQuickSearch}
              className="hidden md:flex items-center gap-2 rounded-xl border border-transparent bg-[#f1f2f5] px-3.5 py-2 text-xs text-slate-600 transition-all focus-within:border-[#4A5474] focus-within:bg-white focus-within:shadow-[0_0_0_3px_rgba(74,84,116,0.12)]"
            >
              <Search size={14} className="shrink-0 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder={searchTarget.placeholder}
                aria-label={searchTarget.placeholder}
                className="w-48 lg:w-64 bg-transparent text-xs text-[#1e2638] placeholder:text-slate-400 focus:outline-none"
              />
            </form>
          </div>

          <div className="flex items-center gap-2.5">
            {settingsItem && (
              <button
                type="button"
                onClick={() => navigate(settingsItem.path)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e5e8f0] bg-white text-slate-600 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all hover:border-[#4A5474]/40 hover:bg-[#FAF9F5] hover:text-[#4A5474]"
                aria-label="Workspace settings"
                title="Settings"
              >
                <Settings size={15} />
              </button>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e5e8f0] bg-white text-slate-600 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              aria-label="Log out"
              title="Log out"
            >
              <LogOut size={15} />
            </button>

            <button
              type="button"
              onClick={() => profileRoute && navigate(profileRoute)}
              className="flex items-center gap-2.5 rounded-full border border-[#e5e8f0] bg-white py-1 pl-1 pr-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all hover:border-[#cbd3e4] hover:bg-[#FAF9F5]"
              title={displayName}
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#4A5474] to-[#242E47] text-xs font-bold text-white ring-2 ring-[#F8C0A1]/40">
                {userInitials}
              </div>
              <div className="hidden sm:flex flex-col text-left leading-tight">
                <span className="max-w-[140px] truncate text-xs font-bold text-[#1e2638]">
                  {displayName}
                </span>
                <span className="text-[11px] font-medium text-[#5c6475]">{roleLabel}</span>
              </div>
            </button>
          </div>
        </header>

        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
