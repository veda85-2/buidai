import { Microscope, ShieldCheck } from 'lucide-react';

export default function Footer({ onNavigate }) {
  return (
    <footer className="border-t border-[#073B60]/10 bg-[#073B60] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0891B2] text-white">
                <Microscope className="h-5 w-5" />
              </div>
              <span className="font-display text-lg font-bold tracking-tight">
                MediScope <span className="text-cyan-300">AI</span>
              </span>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-200">
              Autonomous medical research intelligence for scientists, medical students, and
              healthcare professionals. Powered by live web navigation and structured scientific
              evidence extraction.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
              Platform Navigation
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-200">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('landing')}
                  className="transition-colors hover:text-cyan-300"
                >
                  Home Overview
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('workspace')}
                  className="transition-colors hover:text-cyan-300"
                >
                  Research Workspace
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
                  Credible Medical Sources
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
              Scientific Governance Notice
            </h3>
            <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-white/15 bg-white/5 p-3.5 text-xs leading-relaxed text-slate-200">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
              <p>
                MediScope AI is strictly an evidence synthesis and literature investigation tool. It
                does not provide patient consultations, clinical diagnosis, or treatment
                prescriptions. All findings link back to original peer-reviewed or agency sources.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-xs text-slate-300 sm:flex-row">
          <p>© {new Date().getFullYear()} MediScope AI — Autonomous Health Intelligence Agent.</p>
          <p>Live Web Extraction Engine • Zero Fabricated Citations</p>
        </div>
      </div>
    </footer>
  );
}
