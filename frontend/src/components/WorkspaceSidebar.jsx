import {
  ChevronLeft,
  ChevronRight,
  Clock,
  FileBarChart2,
  GitCompare,
  LayoutDashboard,
  LogIn,
  LogOut,
  PlusCircle,
  Trash2,
  UserCheck,
} from 'lucide-react';

export default function WorkspaceSidebar({
  collapsed,
  onToggleCollapse,
  activeSection,
  onSelectSection,
  onNewResearch,
  hasReport,
  history,
  activeRunId,
  onLoadHistoryItem,
  onClearHistory,
  user,
  onOpenProfile,
  onOpenAuth,
  onLogout,
}) {
  const navItems = [
    {
      id: 'new',
      label: 'New Research',
      icon: PlusCircle,
      action: onNewResearch,
      disabled: false,
    },
    {
      id: 'workspace',
      label: 'Research Workspace',
      icon: LayoutDashboard,
      action: () => onSelectSection('workspace'),
      disabled: false,
    },
    {
      id: 'comparison',
      label: 'Evidence Comparison',
      icon: GitCompare,
      action: () => onSelectSection('comparison'),
      disabled: !hasReport,
    },
    {
      id: 'reports',
      label: 'Reports',
      icon: FileBarChart2,
      action: () => onSelectSection('reports'),
      disabled: !hasReport,
    },
    {
      id: 'history',
      label: 'Research History',
      icon: Clock,
      action: () => onSelectSection('history'),
      disabled: false,
    },
  ];

  return (
    <aside
      className={`shrink-0 border-r border-[#073B60]/10 bg-white transition-all duration-200 ${
        collapsed ? 'w-16' : 'w-72'
      }`}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-[#073B60]/10 px-3 py-3.5">
          {!collapsed && (
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#073B60]">
              Lab Navigation
            </span>
          )}
          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg border border-[#073B60]/10 text-[#4B677D] transition-colors hover:bg-[#F5F8FC] hover:text-[#073B60]"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav className="space-y-1 p-2.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={item.disabled}
                onClick={item.action}
                title={collapsed ? item.label : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#073B60] text-white shadow-sm'
                    : item.disabled
                      ? 'cursor-not-allowed text-slate-300'
                      : 'text-[#102F46] hover:bg-[#F5F8FC] hover:text-[#0891B2]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {!collapsed && (
          <div className="mt-2 flex min-h-0 flex-1 flex-col border-t border-[#073B60]/10 p-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#4B677D]">
                Saved Runs ({history.length})
              </span>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4B677D] hover:text-amber-700"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            <div className="mt-2.5 flex-1 space-y-2 overflow-y-auto pr-1">
              {history.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#073B60]/15 bg-[#F5F8FC] p-3 text-xs text-[#4B677D]">
                  Completed investigations will be saved here locally for rapid review.
                </p>
              ) : (
                history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onLoadHistoryItem(item)}
                    className={`w-full rounded-xl border p-2.5 text-left transition-all ${
                      activeRunId === item.id
                        ? 'border-[#0891B2] bg-[#0891B2]/5'
                        : 'border-[#073B60]/10 bg-[#F5F8FC]/60 hover:border-[#0891B2]/40 hover:bg-white'
                    }`}
                  >
                    <p className="line-clamp-2 text-xs font-semibold text-[#102F46]">
                      {item.query}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-[#4B677D]">
                      <span>
                        {new Date(item.completedAt || item.startedAt).toLocaleDateString()}
                      </span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 font-semibold ${
                          item.status === 'success'
                            ? 'bg-[#15803D]/10 text-[#15803D]'
                            : item.status === 'partial'
                              ? 'bg-[#D97706]/10 text-[#D97706]'
                              : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {item.succeededCount}/{item.sourceResults?.length || 0}
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {/* Researcher Profile & Session Footer */}
        <div className="border-t border-[#073B60]/10 p-3">
          {user ? (
            collapsed ? (
              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenProfile}
                  title="Researcher Profile"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#073B60] text-white hover:bg-[#0891B2]"
                >
                  <UserCheck className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  title="Log Out"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#073B60]/10 bg-[#F5F8FC] p-3">
                <p className="truncate text-xs font-bold text-[#073B60]">{user.fullName}</p>
                <p className="truncate text-[11px] text-[#4B677D]">
                  {user.profile?.role}
                  {user.profile?.institution ? ` • ${user.profile.institution}` : ''}
                </p>
                <div className="mt-2.5 flex gap-1.5">
                  <button
                    type="button"
                    onClick={onOpenProfile}
                    className="flex-1 rounded-lg bg-[#073B60] px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#0891B2]"
                  >
                    {user.profileCompleted ? 'Profile' : 'Add Profile'}
                  </button>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-red-700 transition-colors hover:bg-red-50"
                  >
                    <LogOut className="h-3 w-3" />
                    <span>Log Out</span>
                  </button>
                </div>
              </div>
            )
          ) : collapsed ? (
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              title="Log In / Sign Up"
              className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-[#0891B2] text-white hover:bg-[#073B60]"
            >
              <LogIn className="h-4 w-4" />
            </button>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#073B60]/20 bg-[#F5F8FC] p-3">
              <p className="text-xs font-semibold text-[#073B60]">Researcher Account</p>
              <p className="mt-0.5 text-[11px] text-[#4B677D]">
                Sign in to save your profile, default sources, and bookmarked studies.
              </p>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#073B60] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0891B2]"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Log In / Sign Up</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
