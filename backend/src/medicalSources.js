export const MEDICAL_SOURCES = {
  pubmed: {
    id: 'pubmed',
    name: 'PubMed / NCBI',
    shortName: 'PubMed',
    domain: 'pubmed.ncbi.nlm.nih.gov',
    includeDomains: 'pubmed.ncbi.nlm.nih.gov',
    description: 'Peer-reviewed biomedical literature, clinical trials, systematic reviews, and meta-analyses indexed by NCBI/NLM.',
    buildFallbackUrl: (query) =>
      `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(query)}`,
    searchDomainType: 'research_paper',
  },
  who: {
    id: 'who',
    name: 'World Health Organization (WHO)',
    shortName: 'WHO',
    domain: 'who.int',
    includeDomains: 'who.int',
    description: 'Global public health guidelines, epidemiological surveillance briefs, fact sheets, and international consensus recommendations.',
    buildFallbackUrl: (query) =>
      `https://www.who.int/home/search-results?indexCatalogue=genericsearchindex1&searchQuery=${encodeURIComponent(query)}&wordsMode=AllWords`,
    searchDomainType: 'web',
  },
  nih: {
    id: 'nih',
    name: 'National Institutes of Health (NIH)',
    shortName: 'NIH',
    domain: 'nih.gov',
    includeDomains: 'nih.gov,ncbi.nlm.nih.gov,medlineplus.gov,clinicaltrials.gov',
    description: 'NIH institute clinical guidance, research summaries, evidence syntheses, and federal biomedical findings.',
    buildFallbackUrl: (query) =>
      `https://search.nih.gov/search?affiliate=nih&query=${encodeURIComponent(query)}`,
    searchDomainType: 'web',
  },
  cdc: {
    id: 'cdc',
    name: 'Centers for Disease Control and Prevention (CDC)',
    shortName: 'CDC',
    domain: 'cdc.gov',
    includeDomains: 'cdc.gov',
    description: 'U.S. public health guidelines, MMWR epidemiological reports, surveillance summaries, and clinical recommendations.',
    buildFallbackUrl: (query) =>
      `https://search.cdc.gov/search/?query=${encodeURIComponent(query)}`,
    searchDomainType: 'web',
  },
};

export const DEFAULT_SOURCE_IDS = ['pubmed', 'who', 'nih'];

export const SUGGESTED_RESEARCH_QUESTIONS = [
  'What does current clinical evidence show about GLP-1 receptor agonists and cardiovascular outcomes in non-diabetic adults with obesity?',
  'How effective are mRNA COVID-19 booster vaccines against severe disease across recent variants, and where do public health recommendations differ?',
  'What is the scientific consensus and conflicting evidence on daily low-dose aspirin for primary prevention of cardiovascular disease?',
  'What do clinical studies and global guidelines report on vitamin D supplementation for preventing acute respiratory infections?',
];

export function resolveSelectedSources(sourceIds) {
  const requested = Array.isArray(sourceIds) && sourceIds.length > 0 ? sourceIds : DEFAULT_SOURCE_IDS;
  const resolved = [];
  for (const id of requested) {
    if (MEDICAL_SOURCES[id]) {
      resolved.push(MEDICAL_SOURCES[id]);
    }
  }
  return resolved.length > 0 ? resolved : DEFAULT_SOURCE_IDS.map((id) => MEDICAL_SOURCES[id]);
}
