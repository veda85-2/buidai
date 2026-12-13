import {
  Activity,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Database,
  FileText,
  FlaskConical,
  GitCompare,
  Globe,
  Microscope,
  SearchCheck,
  ShieldAlert,
  UserPlus,
} from 'lucide-react';

const FEATURES = [
  {
    icon: Globe,
    title: 'Autonomous Web Research',
    description:
      'Concurrently navigates peer-reviewed literature and global health portals via live browser automation—extracting verified metadata directly from primary pages.',
    badge: 'Live Navigation',
  },
  {
    icon: GitCompare,
    title: 'Scientific Evidence Comparison',
    description:
      'Cross-references study designs, populations, sample sizes, and quantitative outcomes to classify agreements, contradictions, and methodological incompatibilities.',
    badge: 'Conflict Detection',
  },
  {
    icon: FileText,
    title: 'Intelligence Reports',
    description:
      'Generates structured, source-linked research dossiers with executive synthesis, limitations, gaps, Markdown/JSON export, and a grounded copilot.',
    badge: 'Traceable Claims',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    icon: FlaskConical,
    title: 'Formulate Research Question',
    text: 'Enter a clinical, epidemiological, or biomedical question and select independent authoritative medical sources.',
  },
  {
    step: '02',
    icon: Compass,
    title: 'Concurrent Autonomous Extraction',
    text: 'MediScope dispatches TinyFish web agents concurrently across PubMed, WHO, NIH, and CDC to inspect real articles and guidelines.',
  },
  {
    step: '03',
    icon: SearchCheck,
    title: 'Cross-Source Evidence Audit',
    text: 'Extracted findings are normalized—marking missing fields as "Not reported"—and compared across methodology, population, and effect direction.',
  },
  {
    step: '04',
    icon: BookOpen,
    title: 'Structured Report & Copilot',
    text: 'Review all 9 structured evidence sections with direct citations, export dossiers, bookmark studies, and ask follow-ups.',
  },
];

const SOURCES = [
  {
    name: 'PubMed / NCBI',
    domain: 'pubmed.ncbi.nlm.nih.gov',
    focus: 'Peer-reviewed clinical trials, systematic reviews, and biomedical abstracts.',
  },
  {
    name: 'World Health Organization (WHO)',
    domain: 'who.int',
    focus: 'Global clinical guidelines, epidemiological briefs, and international health consensus.',
  },
  {
    name: 'National Institutes of Health (NIH)',
    domain: 'nih.gov',
    focus: 'Federal biomedical research releases, institute summaries, and clinical study syntheses.',
  },
  {
    name: 'Centers for Disease Control (CDC)',
    domain: 'cdc.gov',
    focus: 'MMWR surveillance reports, clinical guidance, and public health epidemiology.',
  },
];

export default function LandingPage({ onStartResearch, onOpenAuth, user }) {
  const scrollToCapabilities = () => {
    document.getElementById('capabilities')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-[#F5F8FC]">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#04263F] text-white">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-1000"
          style={{ backgroundImage: "url('/images/hero-lab.jpg')" }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(102deg, rgba(4, 38, 63, 0.95) 0%, rgba(7, 59, 96, 0.85) 52%, rgba(8, 145, 178, 0.46) 100%)',
          }}
          aria-hidden="true"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-12 lg:px-8 lg:py-32">
          <div className="lg:col-span-7 animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/35 bg-[#073B60]/75 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-200 backdrop-blur-sm animate-pulse-glow">
              <Microscope className="h-3.5 w-3.5 text-cyan-300" />
              <span>Autonomous Medical Research Intelligence</span>
            </div>

            <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[56px] lg:leading-[1.08]">
              Discover Evidence.{' '}
              <span className="text-cyan-300">Advance Science.</span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              MediScope AI investigates complex healthcare and biomedical questions through live
              autonomous web navigation—extracting structured evidence from credible sources,
              detecting conflicting findings, and generating verifiable research reports for
              researchers, medical students, and healthcare professionals.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onStartResearch}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0891B2] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-cyan-950/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-300"
              >
                <span>Start Research</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={scrollToCapabilities}
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20 focus:outline-none"
              >
                <span>Explore Capabilities</span>
              </button>
              {!user && (
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/35 bg-[#073B60]/70 px-5 py-3.5 text-sm font-semibold text-cyan-200 backdrop-blur-sm transition-all hover:bg-[#0891B2]/30 hover:text-white"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Create Researcher Account</span>
                </button>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-cyan-300" />
                Concurrent multi-source extraction
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-cyan-300" />
                Zero fabricated citations
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-cyan-300" />
                Research tool only — not clinical diagnosis
              </span>
            </div>
          </div>

          {/* Floating Telemetry Card */}
          <div className="hidden lg:col-span-5 lg:block animate-float-slow">
            <div className="rounded-3xl border border-white/20 bg-[#04263F]/80 p-6 backdrop-blur-md shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/15 pb-3.5">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-cyan-300" />
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-cyan-200">
                    Evidence Pipeline Telemetry
                  </span>
                </div>
                <span className="rounded-full bg-[#15803D]/25 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                  LIVE EXTRACTION
                </span>
              </div>

              <div className="mt-4 space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
                  <span className="text-slate-200">pubmed.ncbi.nlm.nih.gov</span>
                  <span className="text-cyan-300">Structured JSON</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
                  <span className="text-slate-200">who.int / nih.gov / cdc.gov</span>
                  <span className="text-cyan-300">Concurrent SSE</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
                  <span className="text-slate-200">Cross-Study Audit</span>
                  <span className="text-emerald-300">Agrees / Conflicts</span>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-slate-300">
                Missing metadata fields are explicitly labeled{' '}
                <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-cyan-200">
                  &quot;Not reported&quot;
                </code>
                —never interpolated.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Three Core Feature Cards */}
      <section id="capabilities" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-2xl text-center animate-fade-up">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#0891B2]">
            Core Capabilities
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#073B60] sm:text-4xl">
            Built for Rigorous Scientific Inquiry
          </h2>
          <p className="mt-3 text-base text-[#4B677D]">
            Every finding is retrieved live from primary scientific portals and audited for
            methodological comparability.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {FEATURES.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className={`group rounded-2xl border border-[#073B60]/10 bg-white p-7 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:border-[#0891B2]/45 hover:shadow-card-hover animate-fade-up stagger-${idx + 1}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#073B60]/5 text-[#0891B2] transition-all duration-300 group-hover:scale-105 group-hover:bg-[#0891B2] group-hover:text-white">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="rounded-full bg-[#F5F8FC] px-3 py-1 font-mono text-[11px] font-semibold text-[#073B60]">
                    {feature.badge}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-[#073B60]">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#4B677D]">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How MediScope Works */}
      <section id="how-it-works" className="border-y border-[#073B60]/10 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#0891B2]">
              Research Pipeline
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#073B60]">
              How MediScope Works
            </h2>
            <p className="mt-3 text-base text-[#4B677D]">
              From a natural-language research prompt to a verified, source-linked scientific report
              in four transparent stages.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className={`relative rounded-2xl border border-[#073B60]/10 bg-[#F5F8FC] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#0891B2]/45 hover:bg-white hover:shadow-card animate-fade-up stagger-${idx + 1}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-2xl font-bold text-[#0891B2]/40">
                      {item.step}
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#073B60] text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-[#073B60]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4B677D]">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Supported Research Sources */}
      <section id="supported-sources" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#0891B2]">
              Verified Repositories
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#073B60]">
              Supported Medical Research Sources
            </h2>
            <p className="mt-2 max-w-2xl text-base text-[#4B677D]">
              MediScope navigates credible, publicly accessible biomedical databases and global
              health authorities—never unverified blogs or social forums.
            </p>
          </div>
          <button
            type="button"
            onClick={onStartResearch}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#073B60] px-5 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#0891B2]"
          >
            <span>Open Research Workspace</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SOURCES.map((src, idx) => (
            <div
              key={src.name}
              className={`rounded-2xl border border-[#073B60]/10 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-[#0891B2]/45 hover:shadow-card-hover animate-fade-up stagger-${idx + 1}`}
            >
              <div className="flex items-center gap-2.5">
                <Database className="h-5 w-5 text-[#0891B2]" />
                <span className="font-mono text-xs font-semibold text-[#0891B2]">{src.domain}</span>
              </div>
              <h3 className="mt-3 font-display text-lg font-bold text-[#073B60]">{src.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4B677D]">{src.focus}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
