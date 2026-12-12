import {
  ChevronLeft,
  ChevronRight,
  Clock,
  FileBarChart2,
  GitCompare,
  LayoutDashboard,
  PlusCircle,
  Trash2,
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
            <span className="text-xs font-bold uppercase tracking-wider text-[#073B60]">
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
              <span className="text-xs font-bold uppercase tracking-wider text-[#4B677D]">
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
                    <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#4B677D]">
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
                        {item.succeededCount}/{item.sourceResults?.length || 0} sources
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
