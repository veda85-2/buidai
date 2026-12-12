import { ArrowRight, Microscope } from 'lucide-react';

export default function Navbar({ activePage, onNavigate }) {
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

  return (
    <header className="sticky top-0 z-40 border-b border-[#073B60]/10 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#073B60] text-white shadow-sm transition-colors group-hover:bg-[#0891B2]">
            <Microscope className="h-5 w-5" />
          </div>
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-[#073B60]">
              MediScope <span className="text-[#0891B2]">AI</span>
            </span>
            <p className="hidden text-[10px] font-medium uppercase tracking-wider text-[#4B677D] sm:block">
              Autonomous Health Intelligence
            </p>
          </div>
        </button>

        <nav className="flex items-center gap-2 sm:gap-6">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className={`rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors ${
              activePage === 'landing'
                ? 'text-[#0891B2]'
                : 'text-[#102F46] hover:text-[#0891B2]'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            className={`rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors ${
              activePage === 'workspace'
                ? 'text-[#0891B2]'
                : 'text-[#102F46] hover:text-[#0891B2]'
            }`}
          >
            Research Workspace
          </button>
          <button
            type="button"
            onClick={scrollToAbout}
            className="hidden rounded-md px-2.5 py-1.5 text-sm font-medium text-[#102F46] transition-colors hover:text-[#0891B2] sm:inline-flex"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0891B2] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#073B60] focus:outline-none focus:ring-2 focus:ring-[#0891B2]/40"
          >
            <span>Start Research</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </nav>
      </div>
    </header>
  );
}
