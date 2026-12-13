import { useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  ChevronDown,
  LogIn,
  LogOut,
  Microscope,
  UserCheck,
  UserPlus,
} from 'lucide-react';

export default function Navbar({
  activePage,
  onNavigate,
  user,
  onOpenAuth,
  onOpenProfile,
  onLogout,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const scrollToAbout = () => {
    if (activePage !== 'landing') {
      onNavigate('landing');
      setTimeout(() => {
        document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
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

  return (
    <header className="sticky top-0 z-40 border-b border-[#073B60]/10 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#073B60] text-white shadow-sm transition-all duration-200 group-hover:scale-105 group-hover:bg-[#0891B2]">
            <Microscope className="h-5 w-5" />
          </div>
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-[#073B60]">
              MediScope <span className="text-[#0891B2]">AI</span>
            </span>
            <p className="hidden font-mono text-[10px] font-medium uppercase tracking-wider text-[#4B677D] sm:block">
              Autonomous Health Intelligence
            </p>
          </div>
        </button>

        <nav className="flex items-center gap-1.5 sm:gap-4">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className={`rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors ${
              activePage === 'landing'
                ? 'bg-[#0891B2]/10 text-[#0891B2]'
                : 'text-[#102F46] hover:text-[#0891B2]'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            className={`rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors ${
              activePage === 'workspace'
                ? 'bg-[#0891B2]/10 text-[#0891B2]'
                : 'text-[#102F46] hover:text-[#0891B2]'
            }`}
          >
            Research Workspace
          </button>
          <button
            type="button"
            onClick={scrollToAbout}
            className="hidden rounded-lg px-2.5 py-1.5 text-sm font-medium text-[#102F46] transition-colors hover:text-[#0891B2] md:inline-flex"
          >
            About
          </button>

          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-xl border border-[#073B60]/15 bg-[#F5F8FC] py-1.5 pl-1.5 pr-3 text-left transition-all hover:border-[#0891B2]"
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName}
                    className="h-7 w-7 rounded-lg object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#073B60] font-display text-xs font-bold text-white">
                    {initials}
                  </span>
                )}
                <div className="hidden max-w-[130px] sm:block">
                  <p className="truncate text-xs font-bold text-[#073B60]">{user.fullName}</p>
                  <p className="truncate text-[10px] text-[#4B677D]">{user.profile?.role}</p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-[#4B677D]" />
              </button>

              {menuOpen && (
                <div
                  onMouseLeave={() => setMenuOpen(false)}
                  className="absolute right-0 mt-2 w-60 rounded-2xl border border-[#073B60]/10 bg-white p-2 shadow-xl animate-fade-in"
                >
                  <div className="border-b border-[#073B60]/10 px-3 py-2">
                    <p className="truncate text-xs font-bold text-[#073B60]">{user.fullName}</p>
                    <p className="truncate text-[11px] text-[#4B677D]">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenProfile();
                    }}
                    className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#102F46] transition-colors hover:bg-[#F5F8FC] hover:text-[#0891B2]"
                  >
                    <UserCheck className="h-4 w-4 text-[#0891B2]" />
                    <span>
                      {user.profileCompleted ? 'Edit Researcher Profile' : 'Add Researcher Profile'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenProfile();
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#102F46] transition-colors hover:bg-[#F5F8FC] hover:text-[#0891B2]"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Bookmark className="h-4 w-4 text-[#0891B2]" />
                      <span>Saved Studies</span>
                    </span>
                    <span className="rounded-full bg-[#0891B2]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#0891B2]">
                      {user.bookmarks?.length || 0}
                    </span>
                  </button>
                  <div className="my-1 border-t border-[#073B60]/10" />
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-red-700 transition-colors hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#073B60]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#073B60] transition-colors hover:border-[#0891B2] hover:text-[#0891B2]"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Log In</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="hidden items-center gap-1.5 rounded-lg bg-[#073B60]/5 px-3 py-1.5 text-xs font-semibold text-[#073B60] transition-colors hover:bg-[#0891B2]/10 hover:text-[#0891B2] sm:inline-flex"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Sign Up</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0891B2] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#073B60] focus:outline-none focus:ring-2 focus:ring-[#0891B2]/40 sm:px-4 sm:text-sm"
          >
            <span>Start Research</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </nav>
      </div>
    </header>
  );
}
