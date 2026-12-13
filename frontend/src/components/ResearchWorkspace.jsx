import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Globe,
  Loader2,
  Play,
  Sparkles,
  Square,
  UserCheck,
} from 'lucide-react';
import ResearchResults from './ResearchResults';
import WorkspaceSidebar from './WorkspaceSidebar';
import {
  clearResearchHistory,
  loadResearchHistory,
  saveResearchToHistory,
} from '../utils/historyStorage';

const DEFAULT_SOURCES = [
  {
    id: 'pubmed',
    name: 'PubMed / NCBI',
    shortName: 'PubMed',
    domain: 'pubmed.ncbi.nlm.nih.gov',
    description: 'Peer-reviewed biomedical literature, clinical trials, and systematic reviews.',
  },
  {
    id: 'who',
    name: 'World Health Organization (WHO)',
    shortName: 'WHO',
    domain: 'who.int',
    description: 'Global public health guidelines, fact sheets, and international consensus.',
  },
  {
    id: 'nih',
    name: 'National Institutes of Health (NIH)',
    shortName: 'NIH',
    domain: 'nih.gov',
    description: 'NIH institute clinical guidance and biomedical research summaries.',
  },
  {
    id: 'cdc',
    name: 'Centers for Disease Control and Prevention (CDC)',
    shortName: 'CDC',
    domain: 'cdc.gov',
    description: 'U.S. public health guidelines, MMWR reports, and surveillance data.',
  },
];

const DEFAULT_SUGGESTIONS = [
  'What does current clinical evidence show about GLP-1 receptor agonists and cardiovascular outcomes in non-diabetic adults with obesity?',
  'How effective are mRNA COVID-19 booster vaccines against severe disease across recent variants, and where do public health recommendations differ?',
  'What is the scientific consensus and conflicting evidence on daily low-dose aspirin for primary prevention of cardiovascular disease?',
  'What do clinical studies and global guidelines report on vitamin D supplementation for preventing acute respiratory infections?',
];

function StatusBadge({ status }) {
  switch (status) {
    case 'completed':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#15803D]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
          <CheckCircle2 className="h-3 w-3" />
          Completed
        </span>
      );
    case 'partial':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#D97706]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#D97706]">
          <AlertTriangle className="h-3 w-3" />
          Partial
        </span>
      );
    case 'failed':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-semibold text-red-700">
          <AlertCircle className="h-3 w-3" />
          Failed
        </span>
      );
    case 'searching':
    case 'navigating':
    case 'extracting':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#0891B2]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#0891B2]">
          <Loader2 className="h-3 w-3 animate-spin" />
          {status === 'searching'
            ? 'Searching'
            : status === 'navigating'
              ? 'Navigating'
              : 'Extracting'}
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#4B677D]">
          Queued
        </span>
      );
  }
}

export default function ResearchWorkspace({
  user,
  onOpenAuth,
  onOpenProfile,
  onLogout,
  onToggleBookmark,
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeSection, setActiveSection] = useState('workspace');
  const [sourcesCatalog, setSourcesCatalog] = useState(DEFAULT_SOURCES);
  const [suggestedQuestions, setSuggestedQuestions] = useState(DEFAULT_SUGGESTIONS);

  const [query, setQuery] = useState('');
  const [selectedSourceIds, setSelectedSourceIds] = useState(
    user?.profile?.preferredSources || ['pubmed', 'who', 'nih'],
  );

  const [runPhase, setRunPhase] = useState('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [sourceProgress, setSourceProgress] = useState({});
  const [activeRunData, setActiveRunData] = useState(null);

  const [history, setHistory] = useState(() => loadResearchHistory(user?.id));
  const abortControllerRef = useRef(null);

  useEffect(() => {
    setHistory(loadResearchHistory(user?.id));
    if (user?.profile?.preferredSources?.length) {
      setSelectedSourceIds(user.profile.preferredSources);
    }
  }, [user?.id, user?.profile?.preferredSources]);

  useEffect(() => {
    fetch('/api/sources')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.sources?.length) setSourcesCatalog(data.sources);
        if (data?.suggestedQuestions?.length) setSuggestedQuestions(data.suggestedQuestions);
      })
      .catch(() => {
        // Keep built-in source definitions if backend metadata probe is unavailable
      });
  }, []);

  const toggleSource = (sourceId) => {
    if (runPhase === 'loading') return;
    setSelectedSourceIds((prev) =>
      prev.includes(sourceId) ? prev.filter((id) => id !== sourceId) : [...prev, sourceId],
    );
  };

  const handleNewResearch = () => {
    if (runPhase === 'loading') {
      abortControllerRef.current?.abort();
    }
    setActiveSection('workspace');
    setRunPhase('idle');
    setStatusMessage('');
    setErrorMessage('');
    setSourceProgress({});
    setActiveRunData(null);
    setQuery('');
  };

  const handleCancelRun = () => {
    abortControllerRef.current?.abort();
    setRunPhase('idle');
    setStatusMessage('Research run cancelled.');
  };

  const handleSelectSection = (section) => {
    setActiveSection(section);
    if (section === 'comparison') {
      setTimeout(() => {
        document.getElementById('section-comparison')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else if (section === 'reports') {
      setTimeout(() => {
        document.getElementById('results-anchor')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  const handleLoadHistoryItem = (item) => {
    setQuery(item.query);
    setActiveRunData(item);
    setRunPhase(item.status === 'partial' ? 'partial' : item.status === 'error' ? 'error' : 'success');
    const restoredProgress = {};
    for (const sr of item.sourceResults || []) {
      restoredProgress[sr.sourceId] = {
        sourceId: sr.sourceId,
        sourceName: sr.sourceName,
        status: sr.status,
        runId: sr.runId,
        streamingUrl: sr.streamingUrl,
        targetUrl: sr.targetUrl,
        message:
          sr.error ||
          `Extracted ${sr.publications?.length || 0} record(s) from ${sr.sourceName}`,
      };
    }
    setSourceProgress(restoredProgress);
    setErrorMessage(item.status === 'error' ? 'Previous run failed across all sources.' : '');
    setStatusMessage(`Loaded saved investigation from ${new Date(item.completedAt || item.startedAt).toLocaleString()}.`);
    setActiveSection('reports');
  };

  const handleStartResearch = async (e) => {
    e?.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length < 5) {
      setErrorMessage('Please enter a specific medical research question (at least 5 characters).');
      return;
    }
    if (selectedSourceIds.length === 0) {
      setErrorMessage('Select at least one credible medical source to investigate.');
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setRunPhase('loading');
    setErrorMessage('');
    setActiveRunData(null);
    setActiveSection('workspace');
    setStatusMessage('Dispatching concurrent TinyFish autonomous research agents...');

    const initialProgress = {};
    for (const id of selectedSourceIds) {
      const src = sourcesCatalog.find((s) => s.id === id);
      initialProgress[id] = {
        sourceId: id,
        sourceName: src?.name || id,
        status: 'queued',
        message: 'Queued for concurrent live navigation...',
      };
    }
    setSourceProgress(initialProgress);

    try {
      const response = await fetch('/api/research/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmed, sources: selectedSourceIds }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody?.error || `Backend returned HTTP ${response.status}`);
      }

      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = '';
      let receivedTerminal = false;

      const handleFrame = (rawFrame) => {
        let eventName = 'message';
        const dataLines = [];
        for (const line of rawFrame.split('\n')) {
          if (line.startsWith('event:')) {
            eventName = line.slice('event:'.length).trim();
          } else if (line.startsWith('data:')) {
            dataLines.push(line.slice('data:'.length).trim());
          }
        }
        if (dataLines.length === 0) return;
        const parsed = JSON.parse(dataLines.join('\n'));

        if (eventName === 'session_started') {
          setStatusMessage(
            `Investigating ${parsed.sources?.length || selectedSourceIds.length} independent medical sources concurrently...`,
          );
        } else if (eventName === 'source_progress') {
          setSourceProgress((prev) => ({
            ...prev,
            [parsed.sourceId]: {
              ...(prev[parsed.sourceId] || {}),
              ...parsed,
            },
          }));
        } else if (eventName === 'report_ready') {
          receivedTerminal = true;
          setActiveRunData(parsed);
          const nextPhase = parsed.status === 'partial' ? 'partial' : 'success';
          setRunPhase(nextPhase);
          setStatusMessage(
            nextPhase === 'partial'
              ? `Completed with partial failures (${parsed.succeededCount} succeeded, ${parsed.failedCount} failed). Findings below reflect retrieved sources.`
              : `Research complete across ${parsed.succeededCount} medical sources.`,
          );
          const updatedHistory = saveResearchToHistory(parsed, user?.id);
          setHistory(updatedHistory);
        } else if (eventName === 'research_error') {
          receivedTerminal = true;
          setRunPhase('error');
          setErrorMessage(parsed.error || 'All selected sources failed to return evidence.');
          if (parsed.result) {
            setActiveRunData(parsed.result);
          }
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += value.replaceAll('\r\n', '\n');
        const frames = buffer.split('\n\n');
        buffer = frames.pop() ?? '';
        for (const frame of frames) {
          if (frame.trim()) handleFrame(frame);
        }
      }
      if (buffer.trim()) handleFrame(buffer);

      if (!receivedTerminal && !controller.signal.aborted) {
        setRunPhase('error');
        setErrorMessage('The live research stream ended before delivering a final report.');
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setRunPhase('error');
      setErrorMessage(err?.message || 'Network or API error while running research.');
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-[#F5F8FC]">
      <WorkspaceSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        onNewResearch={handleNewResearch}
        hasReport={Boolean(activeRunData?.report)}
        history={history}
        activeRunId={activeRunData?.id}
        onLoadHistoryItem={handleLoadHistoryItem}
        onClearHistory={() => setHistory(clearResearchHistory(user?.id))}
        user={user}
        onOpenProfile={onOpenProfile}
        onOpenAuth={onOpenAuth}
        onLogout={onLogout}
      />

      <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 animate-fade-up">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#0891B2]">
                Autonomous Research Workbench
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold text-[#073B60] sm:text-3xl">
                Medical Evidence Investigation
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {user && !user.profileCompleted && (
                <button
                  type="button"
                  onClick={onOpenProfile}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#0891B2]/40 bg-[#0891B2]/10 px-3.5 py-2 text-xs font-semibold text-[#073B60] transition-colors hover:bg-[#0891B2]/20"
                >
                  <UserCheck className="h-3.5 w-3.5 text-[#0891B2]" />
                  <span>Complete Your Researcher Profile</span>
                </button>
              )}
              <div className="rounded-xl border border-[#073B60]/10 bg-white px-3.5 py-2 text-xs text-[#4B677D] shadow-sm">
                Research synthesis only • Not for clinical diagnosis
              </div>
            </div>
          </div>

          {/* History View Panel */}
          {activeSection === 'history' && (
            <section className="rounded-2xl border border-[#073B60]/10 bg-white p-6 shadow-card animate-fade-in">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[#073B60]">
                  Saved Research History (LocalStorage)
                </h2>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setHistory(clearResearchHistory(user?.id))}
                    className="text-xs font-semibold text-amber-700 hover:underline"
                  >
                    Clear All History
                  </button>
                )}
              </div>
              {history.length === 0 ? (
                <p className="mt-3 text-sm text-[#4B677D]">
                  No completed research runs saved yet. Start an investigation below to store
                  reports locally.
                </p>
              ) : (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {history.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleLoadHistoryItem(item)}
                      className="rounded-xl border border-[#073B60]/10 bg-[#F5F8FC] p-4 text-left transition-all hover:border-[#0891B2] hover:bg-white"
                    >
                      <p className="font-semibold text-[#073B60]">{item.query}</p>
                      <p className="mt-1.5 font-mono text-xs text-[#4B677D]">
                        {new Date(item.completedAt || item.startedAt).toLocaleString()} •{' '}
                        {item.report?.publications?.length || 0} publications extracted
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Query Input & Source Selection Composer */}
          <form
            onSubmit={handleStartResearch}
            className="rounded-2xl border border-[#073B60]/15 bg-white p-6 shadow-card animate-fade-up"
          >
            <label
              htmlFor="research-query"
              className="block font-display text-sm font-bold text-[#073B60]"
            >
              Natural-Language Medical Research Question
            </label>
            <textarea
              id="research-query"
              rows={3}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={runPhase === 'loading'}
              placeholder="e.g., What does current clinical evidence show about GLP-1 receptor agonists and cardiovascular outcomes in non-diabetic adults with obesity?"
              className="mt-2 w-full rounded-xl border border-[#073B60]/20 bg-[#F5F8FC] px-4 py-3 text-sm text-[#102F46] placeholder-[#4B677D] transition-colors focus:border-[#0891B2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]/20 disabled:opacity-60"
            />

            {/* Suggested Research Questions */}
            <div className="mt-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4B677D]">
                <Sparkles className="h-3.5 w-3.5 text-[#0891B2]" />
                <span>Suggested Research Questions</span>
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {suggestedQuestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    disabled={runPhase === 'loading'}
                    onClick={() => setQuery(suggestion)}
                    className="rounded-xl border border-[#073B60]/10 bg-[#F5F8FC] px-3 py-2 text-left text-xs text-[#102F46] transition-all hover:border-[#0891B2]/50 hover:bg-white disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>

            {/* Source Selection Controls */}
            <div className="mt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#073B60]">
                  Credible Medical Sources (Concurrent Execution)
                </span>
                <span className="text-xs text-[#4B677D]">
                  Recommended: select at least 2 independent sources
                </span>
              </div>

              <div className="mt-2.5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {sourcesCatalog.map((src) => {
                  const selected = selectedSourceIds.includes(src.id);
                  return (
                    <button
                      key={src.id}
                      type="button"
                      disabled={runPhase === 'loading'}
                      onClick={() => toggleSource(src.id)}
                      className={`flex flex-col rounded-xl border p-3.5 text-left transition-all ${
                        selected
                          ? 'border-[#0891B2] bg-[#0891B2]/5 shadow-sm'
                          : 'border-[#073B60]/10 bg-[#F5F8FC] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#073B60]">{src.shortName}</span>
                        <span
                          className={`h-3.5 w-3.5 rounded-full border ${
                            selected
                              ? 'border-[#0891B2] bg-[#0891B2]'
                              : 'border-slate-300 bg-white'
                          }`}
                        />
                      </div>
                      <span className="mt-1 font-mono text-[11px] font-medium text-[#0891B2]">
                        {src.domain}
                      </span>
                      <p className="mt-1.5 line-clamp-2 text-[11px] text-[#4B677D]">
                        {src.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action Bar */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#073B60]/10 pt-4">
              <p className="text-xs text-[#4B677D]">
                Selected: <strong className="font-mono">{selectedSourceIds.length}</strong>{' '}
                {selectedSourceIds.length === 1 ? 'source' : 'sources'} • Powered by TinyFish
                autonomous browser extraction
              </p>
              <div className="flex items-center gap-3">
                {runPhase === 'loading' && (
                  <button
                    type="button"
                    onClick={handleCancelRun}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" />
                    <span>Cancel</span>
                  </button>
                )}
                <button
                  type="submit"
                  disabled={runPhase === 'loading'}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#073B60] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#0891B2] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {runPhase === 'loading' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Investigating Live Sources...</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 fill-current" />
                      <span>Start Research</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>

          {/* Status Banners: Loading / Success / Partial Failure / Error */}
          {runPhase === 'error' && errorMessage && (
            <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 animate-fade-in">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
              <div>
                <p className="font-bold">Research Extraction Error</p>
                <p className="mt-1 text-xs leading-relaxed">{errorMessage}</p>
              </div>
            </div>
          )}

          {runPhase === 'partial' && (
            <div className="flex items-start gap-3 rounded-2xl border border-[#D97706]/30 bg-[#D97706]/10 p-4 text-sm text-[#92400E] animate-fade-in">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
              <div>
                <p className="font-bold">Partial Extraction Completed</p>
                <p className="mt-1 text-xs leading-relaxed">{statusMessage}</p>
              </div>
            </div>
          )}

          {runPhase === 'success' && statusMessage && (
            <div className="flex items-start gap-3 rounded-2xl border border-[#15803D]/25 bg-[#15803D]/10 p-4 text-sm text-[#14532D] animate-fade-in">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D]" />
              <div>
                <p className="font-bold">Live Evidence Extraction Complete</p>
                <p className="mt-1 text-xs leading-relaxed">{statusMessage}</p>
              </div>
            </div>
          )}

          {/* Real-Time Source Extraction Progress */}
          {Object.keys(sourceProgress).length > 0 && (
            <section className="rounded-2xl border border-[#073B60]/10 bg-white p-6 shadow-card animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-[#0891B2]" />
                  <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#073B60]">
                    Real-Time Source Extraction Progress
                  </h2>
                </div>
                {runPhase === 'loading' && (
                  <span className="text-xs font-medium text-[#0891B2]">{statusMessage}</span>
                )}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {Object.values(sourceProgress).map((item) => (
                  <div
                    key={item.sourceId}
                    className="rounded-xl border border-[#073B60]/10 bg-[#F5F8FC] p-4 transition-all"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#073B60]">{item.sourceName}</span>
                      <StatusBadge status={item.status} />
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#102F46]">{item.message}</p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] text-[#4B677D]">
                      {item.targetUrl && (
                        <a
                          href={item.targetUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-mono font-medium text-[#0891B2] hover:underline"
                        >
                          <span className="max-w-[200px] truncate">{item.targetUrl}</span>
                          <ExternalLink className="h-3 w-3 shrink-0" />
                        </a>
                      )}
                      {item.streamingUrl && (
                        <a
                          href={item.streamingUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#073B60] hover:text-[#0891B2] hover:underline"
                        >
                          <span>Watch live browser</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Page 3: Structured Research Results */}
          {activeRunData?.report && (
            <div id="results-anchor" className="pt-2">
              <ResearchResults
                runData={activeRunData}
                user={user}
                onToggleBookmark={onToggleBookmark}
                onRequireAuth={() => onOpenAuth('login')}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
