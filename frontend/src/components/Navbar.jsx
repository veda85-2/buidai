import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  History,
  LogIn,
  LogOut,
  Menu,
  Microscope,
  Settings,
  User,
  X,
} from 'lucide-react';

export default function Navbar({
  activePage,
  activeWorkspaceSection,
  onNavigate,
  onOpenHistory,
  onOpenProfileTab,
  user,
  onOpenAuth,
  onLogout,
}) {
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setAvatarOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const scrollToAbout = () => {
    setMobileOpen(false);
    if (activePage !== 'landing') {
      onNavigate('landing');
      setTimeout(() => {
        document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
      }, 90);
    } else {
      document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const initials = user
    ? (user.fullName || user.email || 'R')
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() || '')
        .join('')
    : '';

  const isHistoryActive =
    (activePage === 'workspace' && activeWorkspaceSection === 'history') ||
    activePage === 'profile-history';
  const isWorkspaceActive =
    activePage === 'workspace' && activeWorkspaceSection !== 'history';

  const navItems = [
    {
      id: 'home',
      label: 'Home',
      active: activePage === 'landing',
      onClick: () => {
        setMobileOpen(false);
        onNavigate('landing');
      },
    },
    {
      id: 'workspace',
      label: 'Research Workspace',
      active: isWorkspaceActive,
      onClick: () => {
        setMobileOpen(false);
        onNavigate('workspace');
      },
    },
    {
      id: 'history',
      label: 'Research History',
      active: isHistoryActive,
      onClick: () => {
        setMobileOpen(false);
        onOpenHistory();
      },
    },
    {
      id: 'about',
      label: 'About',
      active: false,
      onClick: scrollToAbout,
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Logo & Brand */}
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            onNavigate('landing');
          }}
          className="group flex shrink-0 items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#073B60] text-white transition-colors duration-200 group-hover:bg-[#0891B2]">
            <Microscope className="h-5 w-5" />
          </div>
          <span className="text-[17px] font-semibold tracking-tight text-[#073B60]">
            MediScope <span className="text-[#0891B2]">AI</span>
          </span>
        </button>

        {/* Centre: Primary Navigation */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`relative py-5 text-[14px] font-medium transition-colors ${
                item.active
                  ? 'text-[#0891B2]'
                  : 'text-[#102F46] hover:text-[#0891B2]'
              }`}
            >
              <span>{item.label}</span>
              {item.active && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#0891B2]" />
              )}
            </button>
          ))}
        </nav>

        {/* Right: Start Research + Circular Avatar / Auth */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigate('workspace');
            }}
            className="hidden items-center gap-1.5 rounded-xl bg-[#0891B2] px-4 py-2 text-[14px] font-medium text-white shadow-sm transition-colors hover:bg-[#073B60] focus:outline-none focus:ring-2 focus:ring-[#0891B2]/30 sm:inline-flex"
          >
            <span>Start Research</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setAvatarOpen((v) => !v)}
                aria-label="Open researcher account menu"
                aria-expanded={avatarOpen}
                className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-[#073B60] text-xs font-semibold text-white ring-offset-2 transition-all hover:border-[#0891B2] focus:outline-none focus:ring-2 focus:ring-[#0891B2]/40"
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{initials}</span>
                )}
              </button>

              {avatarOpen && (
                <div className="absolute right-0 mt-2.5 w-60 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl animate-fade-in">
                  <div className="border-b border-slate-100 px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-[#073B60]">
                      {user.fullName}
                    </p>
                    <p className="truncate text-xs text-[#4B677D]">{user.email}</p>
                  </div>

                  <div className="mt-1 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setAvatarOpen(false);
                        onOpenProfileTab('overview');
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[14px] font-medium text-[#102F46] transition-colors hover:bg-[#F5F8FC] hover:text-[#0891B2]"
                    >
                      <User className="h-4 w-4 text-[#0891B2]" />
                      <span>My Profile</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAvatarOpen(false);
                        onOpenProfileTab('bookmarks');
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[14px] font-medium text-[#102F46] transition-colors hover:bg-[#F5F8FC] hover:text-[#0891B2]"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Bookmark className="h-4 w-4 text-[#0891B2]" />
                        <span>Saved Studies</span>
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-[#073B60]">
                        {user.bookmarks?.length || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAvatarOpen(false);
                        onOpenProfileTab('history');
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[14px] font-medium text-[#102F46] transition-colors hover:bg-[#F5F8FC] hover:text-[#0891B2]"
                    >
                      <History className="h-4 w-4 text-[#0891B2]" />
                      <span>Research History</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAvatarOpen(false);
                        onOpenProfileTab('settings');
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[14px] font-medium text-[#102F46] transition-colors hover:bg-[#F5F8FC] hover:text-[#0891B2]"
                    >
                      <Settings className="h-4 w-4 text-[#0891B2]" />
                      <span>Settings</span>
                    </button>
                  </div>

                  <div className="my-1.5 border-t border-slate-100" />

                  <button
                    type="button"
                    onClick={() => {
                      setAvatarOpen(false);
                      onLogout();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[14px] font-medium text-red-700 transition-colors hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuth('login');
              }}
              className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-[14px] font-medium text-[#073B60] transition-colors hover:border-[#0891B2] hover:text-[#0891B2] sm:inline-flex"
            >
              <LogIn className="h-4 w-4" />
              <span>Log In</span>
            </button>
          )}

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-[#073B60] hover:bg-[#F5F8FC] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden animate-fade-in">
          <div className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-[15px] font-medium transition-colors ${
                  item.active
                    ? 'bg-[#0891B2]/10 text-[#0891B2]'
                    : 'text-[#102F46] hover:bg-[#F5F8FC]'
                }`}
              >
                <span>{item.label}</span>
                {item.active && <span className="h-2 w-2 rounded-full bg-[#0891B2]" />}
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigate('workspace');
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0891B2] px-4 py-2.5 text-[14px] font-semibold text-white"
            >
              <span>Start Research</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            {!user && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth('login');
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[14px] font-medium text-[#073B60]"
              >
                <LogIn className="h-4 w-4" />
                <span>Log In / Sign Up</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
