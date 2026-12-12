import { AlertTriangle, CheckCircle2, ExternalLink, HelpCircle } from 'lucide-react';

function RelationshipBadge({ relationship }) {
  if (relationship === 'Agrees') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#15803D]/10 px-3 py-1 text-xs font-semibold text-[#15803D]">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Agrees
      </span>
    );
  }
  if (relationship === 'Conflicts') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D97706]/15 px-3 py-1 text-xs font-semibold text-[#D97706]">
        <AlertTriangle className="h-3.5 w-3.5" />
        Conflicts
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#073B60]/10 px-3 py-1 text-xs font-semibold text-[#073B60]">
      <HelpCircle className="h-3.5 w-3.5" />
      Cannot be directly compared
    </span>
  );
}

export default function EvidenceComparisonTable({ comparisons = [], publicationCount = 0 }) {
  if (!comparisons || comparisons.length === 0) {
    return (
      <div className="rounded-2xl border border-[#073B60]/10 bg-white p-6 shadow-card">
        <h3 className="font-display text-lg font-bold text-[#073B60]">
          4. Comparative Evidence Table
        </h3>
        <p className="mt-2 text-sm text-[#4B677D]">
          {publicationCount < 2
            ? 'Cross-source comparison requires at least two extracted publications from independent sources.'
            : 'No direct cross-source pairs were generated from the retrieved records.'}
        </p>
      </div>
    );
  }

  return (
    <div id="section-comparison" className="rounded-2xl border border-[#073B60]/10 bg-white p-6 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-bold text-[#073B60]">
            4. Comparative Evidence Table
          </h3>
          <p className="mt-1 text-xs text-[#4B677D]">
            Evaluates whether extracted studies agree, conflict, or cannot be directly compared due
            to methodology or study population differences.
          </p>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#073B60]/15 bg-[#F5F8FC] text-xs font-bold uppercase tracking-wider text-[#073B60]">
              <th className="rounded-tl-lg px-4 py-3">Source A</th>
              <th className="px-4 py-3">Source B</th>
              <th className="px-4 py-3">Alignment Status</th>
              <th className="rounded-tr-lg px-4 py-3">Comparative Rationale</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#073B60]/10">
            {comparisons.map((row) => (
              <tr key={row.id} className="align-top transition-colors hover:bg-[#F5F8FC]/60">
                <td className="px-4 py-4">
                  <p className="font-semibold text-[#073B60]">{row.sourceA.sourceName}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-[#102F46]">{row.sourceA.title}</p>
                  <p className="mt-1 text-[11px] text-[#4B677D]">
                    {row.sourceA.studyType} • n={row.sourceA.sampleSize}
                  </p>
                  {row.sourceA.url && row.sourceA.url !== 'Not reported' && (
                    <a
                      href={row.sourceA.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#0891B2] hover:underline"
                    >
                      <span>View source</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </td>
                <td className="px-4 py-4">
                  <p className="font-semibold text-[#073B60]">{row.sourceB.sourceName}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-[#102F46]">{row.sourceB.title}</p>
                  <p className="mt-1 text-[11px] text-[#4B677D]">
                    {row.sourceB.studyType} • n={row.sourceB.sampleSize}
                  </p>
                  {row.sourceB.url && row.sourceB.url !== 'Not reported' && (
                    <a
                      href={row.sourceB.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#0891B2] hover:underline"
                    >
                      <span>View source</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </td>
                <td className="px-4 py-4">
                  <RelationshipBadge relationship={row.relationship} />
                  <p className="mt-1.5 text-[11px] font-medium text-[#4B677D]">{row.basis}</p>
                </td>
                <td className="px-4 py-4 text-xs leading-relaxed text-[#102F46]">
                  {row.explanation}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
