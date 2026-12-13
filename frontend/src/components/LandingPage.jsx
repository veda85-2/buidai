import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Database,
  Download,
  MessageSquareText,
  Scale,
} from 'lucide-react';

const SUPPORTED_SOURCES = [
  {
    name: 'PubMed',
    subtitle: 'National Library of Medicine',
    description:
      'Peer-reviewed biomedical articles, clinical trials, systematic reviews, and abstracts.',
  },
  {
    name: 'WHO',
    subtitle: 'World Health Organization',
    description:
      'Global public health guidelines, disease fact sheets, and international policy guidance.',
  },
  {
    name: 'NIH',
    subtitle: 'National Institutes of Health',
    description:
      'Institute clinical updates, research summaries, and evidence-based medical references.',
  },
  {
    name: 'CDC',
    subtitle: 'Centers for Disease Control and Prevention',
    description:
      'Epidemiological surveillance reports, clinical recommendations, and public health briefings.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    number: '1',
    icon: MessageSquareText,
    title: 'Ask a research question.',
    description:
      'Enter a clinical, biomedical, or public health question and select the credible medical sources you want to investigate.',
  },
  {
    number: '2',
    icon: Scale,
    title: 'Retrieve and compare scientific evidence.',
    description:
      'MediScope navigates live source pages, extracts reported study details, and highlights agreements, conflicts, and methodological differences.',
  },
  {
    number: '3',
    icon: Download,
    title: 'Explore and export research findings.',
    description:
      'Review source-linked findings, inspect limitations, ask follow-up questions, and export structured reports for further study.',
  },
];

export default function LandingPage({ onStartResearch }) {
  const scrollToCapabilities = () => {
    document.getElementById('supported-sources')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-[#F5F8FC]">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#073B60] text-white">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/images/hero-lab.jpg')" }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(7, 59, 96, 0.94) 0%, rgba(7, 59, 96, 0.84) 52%, rgba(8, 145, 178, 0.45) 100%)',
          }}
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8 lg:py-36">
          <div className="max-w-2xl">
            <h1 className="text-[36px] font-semibold leading-[1.15] tracking-tight text-white sm:text-[44px] lg:text-[48px] animate-fade-up">
              Discover Evidence. Advance Science.
            </h1>

            <p className="mt-6 text-[16px] font-normal leading-[1.7] text-slate-100 sm:text-[17px] animate-fade-up stagger-1">
              Explore credible medical research, compare scientific findings and uncover
              evidence-based insights with an intelligent research assistant.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4 animate-fade-up stagger-2">
              <button
                type="button"
                onClick={onStartResearch}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0891B2] px-6 py-3.5 text-[15px] font-semibold text-white shadow-sm transition-all duration-200 hover:bg-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-300"
              >
                <span>Start Research</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={scrollToCapabilities}
                className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-white/10 px-6 py-3.5 text-[15px] font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus:outline-none"
              >
                <span>Explore Capabilities</span>
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[14px] text-slate-200 animate-fade-up stagger-3">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-cyan-300" />
                <span>Source-linked research findings</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-cyan-300" />
                <span>Designed for medical research and study</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Supported Research Sources */}
      <section id="supported-sources" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <h2 className="text-[24px] font-semibold leading-snug text-[#073B60] sm:text-[26px]">
            Supported Research Sources
          </h2>
          <p className="mt-3 text-[15px] leading-[1.7] text-[#4B677D] sm:text-[16px]">
            MediScope AI investigates publicly accessible, peer-reviewed biomedical databases and
            authoritative global health organizations.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SUPPORTED_SOURCES.map((source) => (
            <div
              key={source.name}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0891B2]/50 hover:shadow-card-hover"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5F8FC] text-[#0891B2]">
                <Database className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-[18px] font-semibold text-[#073B60]">{source.name}</h3>
              <p className="mt-0.5 text-[13px] font-medium text-[#0891B2]">{source.subtitle}</p>
              <p className="mt-3 text-[15px] leading-[1.7] text-[#4B677D]">
                {source.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Simple 3-Step How It Works */}
      <section id="how-it-works" className="border-t border-slate-200/80 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-[24px] font-semibold leading-snug text-[#073B60] sm:text-[26px]">
              How It Works
            </h2>
            <p className="mt-3 text-[15px] leading-[1.7] text-[#4B677D] sm:text-[16px]">
              Investigate complex healthcare literature in three structured steps.
            </p>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.number}
                  className="rounded-2xl border border-slate-200 bg-[#F5F8FC] p-7 transition-colors hover:border-[#0891B2]/45 hover:bg-white"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#073B60] text-[14px] font-semibold text-white">
                      {step.number}
                    </span>
                    <Icon className="h-5 w-5 text-[#0891B2]" />
                  </div>
                  <h3 className="mt-5 text-[18px] font-semibold text-[#073B60]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-[1.7] text-[#4B677D]">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
