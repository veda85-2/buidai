import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookMarked,
  Bookmark,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileJson,
  FileSearch,
  Filter,
  FlaskConical,
  Link2,
  ShieldAlert,
  Users,
} from 'lucide-react';
import EvidenceComparisonTable from './EvidenceComparisonTable';
import ResearchCopilot from './ResearchCopilot';
import {
  exportReportAsJson,
  exportReportAsMarkdown,
  formatCitationText,
} from '../utils/reportExport';

function MetadataPill({ icon: Icon, label, value }) {
  const isMissing = !value || value === 'Not reported';
  return (
    <div className="rounded-xl border border-[#073B60]/10 bg-[#F5F8FC] px-3 py-2">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#4B677D]">
        <Icon className="h-3.5 w-3.5 text-[#0891B2]" />
        <span>{label}</span>
      </div>
      <p
        className={`mt-1 text-xs font-medium ${
          isMissing ? 'italic text-[#4B677D]' : 'font-mono text-[#102F46]'
        }`}
      >
        {value || 'Not reported'}
      </p>
    </div>
  );
}

export default function ResearchResults({
  runData,
  user,
  onToggleBookmark,
  onRequireAuth,
}) {
  const [stanceFilter, setStanceFilter] = useState('all');
  const [copiedIdx, setCopiedIdx] = useState(null);

  const report = runData?.report;
  const publications = report?.publications || [];

  const filteredPublications = useMemo(() => {
    if (stanceFilter === 'all') return publications;
    if (stanceFilter === 'supporting') {
      return publications.filter((p) => p.evidenceStance === 'supports_efficacy_or_association');
    }
    if (stanceFilter === 'conflicting') {
      return publications.filter(
        (p) =>
          p.evidenceStance === 'no_significant_effect_or_refutes' ||
          p.evidenceStance === 'mixed_or_inconclusive',
      );
    }
    if (stanceFilter === 'guidance') {
      return publications.filter((p) => p.evidenceStance === 'guidance_or_descriptive');
    }
    return publications;
  }, [publications, stanceFilter]);

  if (!runData || !report) return null;

  const { query } = runData;
  const {
    executiveSummary,
    keyScientificFindings = [],
    comparativeEvidence = [],
    supportingEvidence = [],
    conflictingEvidence = [],
    limitationsAndGaps = [],
    sourceReferences = [],
  } = report;

  const isBookmarked = (pub) => {
    const key = `${pub.originalUrl || ''}::${pub.publicationTitle || ''}`;
    return (user?.bookmarks || []).some(
      (b) => `${b.originalUrl || ''}::${b.publicationTitle || ''}` === key,
    );
  };

  const handleCopyCitation = async (pub, idx) => {
    try {
      await navigator.clipboard.writeText(formatCitationText(pub));
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1800);
    } catch {
      // Ignore clipboard API restrictions
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* 1. Executive Summary + Export Bar */}
      <section className="rounded-2xl border border-[#073B60]/15 bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="rounded-full bg-[#0891B2]/10 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[#0891B2]">
              1. Executive Summary
            </span>
            <span className="font-mono text-xs text-[#4B677D]">
              {publications.length} extracted {publications.length === 1 ? 'publication' : 'publications'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => exportReportAsMarkdown(runData)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#073B60]/15 bg-[#F5F8FC] px-3 py-1.5 text-xs font-semibold text-[#073B60] transition-colors hover:border-[#0891B2] hover:bg-white hover:text-[#0891B2]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Markdown</span>
            </button>
            <button
              type="button"
              onClick={() => exportReportAsJson(runData)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#073B60]/15 bg-[#F5F8FC] px-3 py-1.5 text-xs font-semibold text-[#073B60] transition-colors hover:border-[#0891B2] hover:bg-white hover:text-[#0891B2]"
            >
              <FileJson className="h-3.5 w-3.5" />
              <span>Export JSON</span>
            </button>
          </div>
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
                className="rounded-xl border border-[#073B60]/10 bg-[#F5F8FC] p-4 transition-all hover:border-[#0891B2]/45 hover:bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#073B60]">{item.sourceName}</span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#4B677D] shadow-sm">
                    {item.stance}
                  </span>
                </div>
                <p className="mt-2 text-sm font-medium text-[#102F46]">{item.claim}</p>
                {item.detail && (
                  <p className="mt-1 font-mono text-xs text-[#4B677D]">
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

      {/* 3. Individual Source Cards with Filter + Bookmark + Copy Citation */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[#073B60]">
              3. Individual Source Cards
            </h3>
            <p className="text-xs text-[#4B677D]">
              Complete publication metadata extracted directly from live webpages. Missing fields
              are explicitly marked &ldquo;Not reported&rdquo;.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#073B60]/10 bg-white p-1 shadow-sm">
            <Filter className="ml-2 h-3.5 w-3.5 text-[#4B677D]" />
            {[
              { id: 'all', label: `All (${publications.length})` },
              { id: 'supporting', label: 'Supporting' },
              { id: 'conflicting', label: 'Conflicting / Mixed' },
              { id: 'guidance', label: 'Guidance' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStanceFilter(tab.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  stanceFilter === tab.id
                    ? 'bg-[#073B60] text-white'
                    : 'text-[#4B677D] hover:text-[#073B60]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {filteredPublications.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-[#073B60]/15 bg-white p-6 text-center text-sm text-[#4B677D]">
              No extracted publications match the selected evidence filter.
            </div>
          ) : (
            filteredPublications.map((pub, idx) => {
              const saved = isBookmarked(pub);
              return (
                <article
                  key={idx}
                  className="flex flex-col rounded-2xl border border-[#073B60]/10 bg-white p-6 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0891B2]/45 hover:shadow-card-hover"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[#073B60] px-3 py-1 text-[11px] font-semibold text-white">
                      {pub.sourceName}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyCitation(pub, idx)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#073B60]/10 bg-[#F5F8FC] px-2.5 py-1 text-[11px] font-semibold text-[#073B60] transition-colors hover:border-[#0891B2] hover:text-[#0891B2]"
                      >
                        {copiedIdx === idx ? (
                          <>
                            <Check className="h-3 w-3 text-[#15803D]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Cite</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (!user) {
                            onRequireAuth?.();
                          } else {
                            onToggleBookmark?.(pub);
                          }
                        }}
                        title={user ? (saved ? 'Remove bookmark' : 'Save study to profile') : 'Log in to bookmark study'}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          saved
                            ? 'border-[#0891B2] bg-[#0891B2]/10 text-[#0891B2]'
                            : 'border-[#073B60]/10 bg-[#F5F8FC] text-[#4B677D] hover:border-[#0891B2] hover:text-[#0891B2]'
                        }`}
                      >
                        <Bookmark className={`h-3 w-3 ${saved ? 'fill-current' : ''}`} />
                        <span>{saved ? 'Saved' : 'Save'}</span>
                      </button>

                      {pub.originalUrl && pub.originalUrl !== 'Not reported' ? (
                        <a
                          href={pub.originalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0891B2] hover:underline"
                        >
                          <span>Source</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <span className="text-xs italic text-[#4B677D]">Not reported</span>
                      )}
                    </div>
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
              );
            })
          )}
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
                    <p className="mt-1 font-mono text-xs font-medium text-[#15803D]">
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
                <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#4B677D]">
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
                <span className="mr-2 font-mono font-bold text-[#0891B2]">[{ref.index}]</span>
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
