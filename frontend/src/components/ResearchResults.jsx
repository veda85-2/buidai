import {
  AlertTriangle,
  BookMarked,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileSearch,
  FlaskConical,
  Link2,
  ShieldAlert,
  Users,
} from 'lucide-react';
import EvidenceComparisonTable from './EvidenceComparisonTable';
import ResearchCopilot from './ResearchCopilot';

function MetadataPill({ icon: Icon, label, value }) {
  const isMissing = !value || value === 'Not reported';
  return (
    <div className="rounded-xl border border-[#073B60]/10 bg-[#F5F8FC] px-3 py-2">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#4B677D]">
        <Icon className="h-3.5 w-3.5 text-[#0891B2]" />
        <span>{label}</span>
      </div>
      <p className={`mt-1 text-xs font-medium ${isMissing ? 'italic text-[#4B677D]' : 'text-[#102F46]'}`}>
        {value || 'Not reported'}
      </p>
    </div>
  );
}

export default function ResearchResults({ runData }) {
  if (!runData || !runData.report) return null;

  const { query, report } = runData;
  const {
    executiveSummary,
    keyScientificFindings = [],
    publications = [],
    comparativeEvidence = [],
    supportingEvidence = [],
    conflictingEvidence = [],
    limitationsAndGaps = [],
    sourceReferences = [],
  } = report;

  return (
    <div className="space-y-6">
      {/* 1. Executive Summary */}
      <section className="rounded-2xl border border-[#073B60]/15 bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-[#0891B2]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0891B2]">
            1. Executive Summary
          </span>
          <span className="text-xs text-[#4B677D]">
            {publications.length} extracted {publications.length === 1 ? 'publication' : 'publications'}
          </span>
        </div>
        <h2 className="mt-3 font-display text-xl font-bold text-[#073B60]">{query}</h2>
        <p className="mt-3 text-sm leading-relaxed text-[#102F46]">{executiveSummary}</p>
      </section>

      {/* 2. Key Scientific Findings */}
      <section className="rounded-2xl border border-[#073B60]/10 bg-white p-6 shadow-card">
        <h3 className="font-display text-lg font-bold text-[#073B60]">
          2. Key Scientific Findings
        </h3>
        {keyScientificFindings.length === 0 ? (
          <p className="mt-2 text-sm italic text-[#4B677D]">
            No structured scientific claims were reported in the extracted pages.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {keyScientificFindings.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#073B60]/10 bg-[#F5F8FC] p-4 transition-colors hover:border-[#0891B2]/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#073B60]">{item.sourceName}</span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#4B677D] shadow-sm">
                    {item.stance}
                  </span>
                </div>
                <p className="mt-2 text-sm font-medium text-[#102F46]">{item.claim}</p>
                {item.detail && (
                  <p className="mt-1 text-xs text-[#4B677D]">
                    Reported quantitative detail: {item.detail}
                  </p>
                )}
                {item.url && item.url !== 'Not reported' && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0891B2] hover:underline"
                  >
                    <span className="max-w-md truncate">{item.publicationTitle}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Individual Source Cards */}
      <section className="space-y-4">
        <div>
          <h3 className="font-display text-lg font-bold text-[#073B60]">
            3. Individual Source Cards
          </h3>
          <p className="text-xs text-[#4B677D]">
            Complete publication metadata extracted directly from live webpages. Missing fields are
            explicitly marked &ldquo;Not reported&rdquo;.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {publications.map((pub, idx) => (
            <article
              key={idx}
              className="flex flex-col rounded-2xl border border-[#073B60]/10 bg-white p-6 shadow-card transition-all hover:border-[#0891B2]/40 hover:shadow-card-hover"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="rounded-full bg-[#073B60] px-3 py-1 text-[11px] font-semibold text-white">
                  {pub.sourceName}
                </span>
                {pub.originalUrl && pub.originalUrl !== 'Not reported' ? (
                  <a
                    href={pub.originalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0891B2] hover:underline"
                  >
                    <span>Original URL</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <span className="text-xs italic text-[#4B677D]">Not reported</span>
                )}
              </div>

              <h4 className="mt-3 font-display text-base font-bold leading-snug text-[#073B60]">
                {pub.publicationTitle}
              </h4>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <MetadataPill
                  icon={Calendar}
                  label="Publication Date"
                  value={pub.publicationDate}
                />
                <MetadataPill
                  icon={FlaskConical}
                  label="Study Type"
                  value={pub.studyType}
                />
                <MetadataPill
                  icon={Users}
                  label="Study Population"
                  value={pub.studyPopulation}
                />
                <MetadataPill
                  icon={FileSearch}
                  label="Sample Size"
                  value={pub.sampleSize}
                />
              </div>

              <div className="mt-4">
                <h5 className="text-xs font-bold uppercase tracking-wider text-[#073B60]">
                  Key Findings
                </h5>
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[#102F46]">
                  {pub.keyFindings.map((finding, fIdx) => (
                    <li key={fIdx}>{finding}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 rounded-xl border border-[#073B60]/10 bg-[#F5F8FC] p-3">
                <h5 className="text-[11px] font-bold uppercase tracking-wider text-[#4B677D]">
                  Limitations
                </h5>
                <p
                  className={`mt-1 text-xs leading-relaxed ${
                    pub.limitations === 'Not reported' ? 'italic text-[#4B677D]' : 'text-[#102F46]'
                  }`}
                >
                  {pub.limitations}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. Comparative Evidence Table */}
      <EvidenceComparisonTable
        comparisons={comparativeEvidence}
        publicationCount={publications.length}
      />

      {/* 5. Supporting Evidence & 6. Conflicting Evidence */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#15803D]/25 bg-white p-6 shadow-card">
          <div className="flex items-center gap-2 text-[#15803D]">
            <CheckCircle2 className="h-5 w-5" />
            <h3 className="font-display text-lg font-bold">5. Supporting Evidence</h3>
          </div>
          {supportingEvidence.length === 0 ? (
            <p className="mt-3 text-sm italic text-[#4B677D]">
              No strictly supporting interventional or positive association records were categorized
              from this run.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {supportingEvidence.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#15803D]/15 bg-[#15803D]/5 p-4"
                >
                  <p className="text-xs font-bold text-[#15803D]">{item.sourceName}</p>
                  <p className="mt-1 text-sm text-[#102F46]">{item.statement}</p>
                  {item.quantitativeSummary && item.quantitativeSummary !== 'Not reported' && (
                    <p className="mt-1 text-xs font-medium text-[#15803D]">
                      {item.quantitativeSummary}
                    </p>
                  )}
                  {item.url && item.url !== 'Not reported' && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0891B2] hover:underline"
                    >
                      <span>{item.publicationTitle}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[#D97706]/30 bg-white p-6 shadow-card">
          <div className="flex items-center gap-2 text-[#D97706]">
            <AlertTriangle className="h-5 w-5" />
            <h3 className="font-display text-lg font-bold">6. Conflicting Evidence</h3>
          </div>
          {conflictingEvidence.length === 0 ? (
            <p className="mt-3 text-sm text-[#4B677D]">
              No direct contradictions or null-effect conflicts were detected among the retrieved
              sources. See Comparative Evidence and Limitations for methodological caveats.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {conflictingEvidence.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#D97706]/25 bg-[#D97706]/5 p-4"
                >
                  <p className="text-xs font-bold text-[#D97706]">{item.sourceName}</p>
                  <p className="mt-1 text-sm font-medium text-[#102F46]">{item.statement}</p>
                  <p className="mt-1 text-xs text-[#4B677D]">{item.conflictReason}</p>
                  {item.url && item.url !== 'Not reported' && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0891B2] hover:underline"
                    >
                      <span>{item.publicationTitle}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 7. Research Limitations and Gaps */}
      <section className="rounded-2xl border border-[#073B60]/10 bg-white p-6 shadow-card">
        <div className="flex items-center gap-2 text-[#073B60]">
          <ShieldAlert className="h-5 w-5 text-[#0891B2]" />
          <h3 className="font-display text-lg font-bold">
            7. Research Limitations and Gaps
          </h3>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {limitationsAndGaps.map((gap, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-[#073B60]/10 bg-[#F5F8FC] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#073B60]">{gap.sourceName}</span>
                <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#4B677D]">
                  {gap.category}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#102F46]">{gap.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Source References */}
      <section className="rounded-2xl border border-[#073B60]/10 bg-white p-6 shadow-card">
        <div className="flex items-center gap-2 text-[#073B60]">
          <BookMarked className="h-5 w-5 text-[#0891B2]" />
          <h3 className="font-display text-lg font-bold">8. Source References</h3>
        </div>
        <ol className="mt-4 space-y-2.5 text-sm">
          {sourceReferences.map((ref) => (
            <li
              key={ref.index}
              className="flex flex-wrap items-baseline justify-between gap-2 rounded-xl border border-[#073B60]/10 bg-[#F5F8FC] px-4 py-3"
            >
              <div className="min-w-0 flex-1">
                <span className="mr-2 font-bold text-[#0891B2]">[{ref.index}]</span>
                <span className="font-semibold text-[#073B60]">{ref.title}</span>
                <span className="ml-2 text-xs text-[#4B677D]">
                  — {ref.sourceName} ({ref.publicationDate}) • {ref.studyType}
                </span>
              </div>
              {ref.url && ref.url !== 'Not reported' && (
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0891B2] hover:underline"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  <span>Open</span>
                </a>
              )}
            </li>
          ))}
        </ol>
      </section>

      {/* 9. Contextual Research Copilot */}
      <ResearchCopilot query={query} report={report} />
    </div>
  );
}
