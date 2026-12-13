import { Microscope, ShieldCheck } from 'lucide-react';

export default function Footer({ onNavigate, onOpenWorkspace, onOpenHistory }) {
  return (
    <footer className="border-t border-slate-200 bg-[#073B60] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0891B2] text-white">
                <Microscope className="h-5 w-5" />
              </div>
              <span className="text-[17px] font-semibold tracking-tight">
                MediScope <span className="text-cyan-300">AI</span>
              </span>
            </div>
            <p className="mt-3 max-w-sm text-[15px] leading-[1.7] text-slate-200">
              Medical research intelligence for researchers, medical students, and healthcare
              professionals.
            </p>
          </div>

          <div>
            <h3 className="text-[15px] font-semibold text-cyan-300">Navigation</h3>
            <ul className="mt-3 space-y-2 text-[14px] text-slate-200">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('landing')}
                  className="transition-colors hover:text-cyan-300"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenWorkspace}
                  className="transition-colors hover:text-cyan-300"
                >
                  Research Workspace
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenHistory}
                  className="transition-colors hover:text-cyan-300"
                >
                  Research History
                </button>
              </li>
              <li>
                <a
                  href="#supported-sources"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('landing');
                    setTimeout(() => {
                      document.getElementById('supported-sources')?.scrollIntoView({ behavior: 'smooth' });
                    }, 80);
                  }}
                  className="transition-colors hover:text-cyan-300"
                >
                  Supported Sources
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[15px] font-semibold text-cyan-300">Research Scope</h3>
            <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-white/15 bg-white/5 p-4 text-[14px] leading-[1.65] text-slate-200">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
              <p>
                MediScope AI supports literature exploration and evidence comparison. It does not
                provide patient consultations, clinical diagnosis, or medical prescriptions.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-[13px] text-slate-300 sm:flex-row">
          <p>© {new Date().getFullYear()} MediScope AI.</p>
          <p>Source-linked research findings</p>
        </div>
      </div>
    </footer>
  );
}
