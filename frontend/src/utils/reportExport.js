export function formatCitationText(pub) {
  const title = pub.publicationTitle || 'Untitled publication';
  const source = pub.sourceName || 'Unknown source';
  const date = pub.publicationDate && pub.publicationDate !== 'Not reported' ? pub.publicationDate : 'n.d.';
  const url = pub.originalUrl && pub.originalUrl !== 'Not reported' ? pub.originalUrl : '';
  return `${title}. ${source}. ${date}.${url ? ` Available at: ${url}` : ''}`;
}

function triggerDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function exportReportAsMarkdown(runData) {
  if (!runData?.report) return;
  const r = runData.report;
  const lines = [
    `# MediScope AI — Medical Research Intelligence Report`,
    ``,
    `**Research Question:** ${runData.query}`,
    `**Generated:** ${new Date(runData.completedAt || runData.startedAt).toLocaleString()}`,
    `**Status:** ${runData.status} (${runData.succeededCount} succeeded, ${runData.failedCount} failed)`,
    ``,
    `## 1. Executive Summary`,
    r.executiveSummary,
    ``,
    `## 2. Key Scientific Findings`,
    ...(r.keyScientificFindings || []).map(
      (f, idx) => `${idx + 1}. **${f.sourceName}** (${f.stance}): ${f.claim}${f.url && f.url !== 'Not reported' ? ` — [Source](${f.url})` : ''}`,
    ),
    ``,
    `## 3. Extracted Publications`,
    ...(r.publications || []).flatMap((p, idx) => [
      `### ${idx + 1}. ${p.publicationTitle}`,
      `- **Source:** ${p.sourceName}`,
      `- **Publication Date:** ${p.publicationDate}`,
      `- **Study Type:** ${p.studyType}`,
      `- **Study Population:** ${p.studyPopulation}`,
      `- **Sample Size:** ${p.sampleSize}`,
      `- **Original URL:** ${p.originalUrl}`,
      `- **Key Findings:**`,
      ...(p.keyFindings || []).map((kf) => `  - ${kf}`),
      `- **Limitations:** ${p.limitations}`,
      ``,
    ]),
    `## 4. Comparative Evidence`,
    ...(r.comparativeEvidence || []).map(
      (c) => `- **${c.sourceA.sourceName} vs. ${c.sourceB.sourceName}** [${c.relationship} — ${c.basis}]: ${c.explanation}`,
    ),
    ``,
    `## 5. Supporting Evidence`,
    ...(r.supportingEvidence || []).map((s) => `- **${s.sourceName}**: ${s.statement}`),
    ``,
    `## 6. Conflicting Evidence`,
    ...(r.conflictingEvidence || []).map((c) => `- **${c.sourceName}**: ${c.statement} (${c.conflictReason})`),
    ``,
    `## 7. Research Limitations and Gaps`,
    ...(r.limitationsAndGaps || []).map((g) => `- **${g.sourceName}** (${g.category}): ${g.detail}`),
    ``,
    `## 8. Source References`,
    ...(r.sourceReferences || []).map(
      (ref) => `[${ref.index}] ${ref.title} — ${ref.sourceName} (${ref.publicationDate}) ${ref.url}`,
    ),
    ``,
    `---`,
    `*MediScope AI is an evidence synthesis tool for research use only and does not provide clinical diagnosis or medical consultation.*`,
  ];

  const slug = runData.query
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  triggerDownload(`mediscope-${slug || 'report'}.md`, lines.join('\n'), 'text/markdown;charset=utf-8');
}

export function exportReportAsJson(runData) {
  if (!runData) return;
  const slug = (runData.query || 'report')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  triggerDownload(
    `mediscope-${slug || 'report'}.json`,
    JSON.stringify(runData, null, 2),
    'application/json;charset=utf-8',
  );
}
