import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Play,
  RefreshCw,
  Search,
  Square,
} from 'lucide-react';
import { authFetch } from '../utils/authStorage';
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
    description: 'Peer-reviewed studies & trials',
  },
  {
    id: 'who',
    name: 'World Health Organization (WHO)',
    shortName: 'WHO',
    domain: 'who.int',
    description: 'Global guidelines & fact sheets',
  },
  {
    id: 'nih',
    name: 'National Institutes of Health (NIH)',
    shortName: 'NIH',
    domain: 'nih.gov',
    description: 'Clinical guidance & research summaries',
  },
  {
    id: 'cdc',
    name: 'Centers for Disease Control and Prevention (CDC)',
    shortName: 'CDC',
    domain: 'cdc.gov',
    description: 'Surveillance & MMWR briefs',
  },
];

const DEFAULT_SUGGESTIONS = [
  'What does current clinical evidence show about GLP-1 receptor agonists and cardiovascular outcomes in non-diabetic adults with obesity?',
  'How effective are mRNA COVID-19 booster vaccines against severe disease across recent variants, and where do public health recommendations differ?',
  'What is the scientific consensus and conflicting evidence on daily low-dose aspirin for primary prevention of cardiovascular disease?',
  'What do clinical studies and global guidelines report on vitamin D supplementation for preventing acute respiratory infections?',
];

function getFriendlyStatus(status) {
  switch (status) {
    case 'queued':
      return {
        label: 'Waiting',
        badgeClass: 'bg-slate-100 text-[#4B677D]',
        spinning: false,
      };
    case 'searching':
      return {
        label: 'Searching',
        badgeClass: 'bg-[#0891B2]/10 text-[#0891B2]',
        spinning: true,
      };
    case 'navigating':
    case 'extracting':
      return {
        label: 'Retrieving',
        badgeClass: 'bg-[#0891B2]/15 text-[#073B60]',
        spinning: true,
      };
    case 'completed':
    case 'partial':
      return {
        label: 'Completed',
        badgeClass: 'bg-[#15803D]/10 text-[#15803D]',
        spinning: false,
      };
    case 'failed':
      return {
        label: 'Failed',
        badgeClass: 'bg-red-100 text-red-700',
        spinning: false,
      };
    default:
      return {
        label: 'Waiting',
        badgeClass: 'bg-slate-100 text-[#4B677D]',
        spinning: false,
      };
  }
}

function StepProgressIndicator({ runPhase, sourceProgress }) {
  const entries = Object.values(sourceProgress);
  const hasStarted = runPhase !== 'idle' || entries.length > 0;
  const anySearching = entries.some((e) => e.status === 'searching');
  const anyRetrieving = entries.some(
    (e) => e.status === 'navigating' || e.status === 'extracting',
  );
  const allFinished =
    entries.length > 0 &&
    entries.every(
      (e) => e.status === 'completed' || e.status === 'partial' || e.status === 'failed',
    );
  const hasReportReady = runPhase === 'success' || runPhase === 'partial';

  let currentStep = 0;
  if (hasReportReady || (allFinished && runPhase !== 'loading')) currentStep = 4;
  else if (anyRetrieving) currentStep = 3;
  else if (anySearching || hasStarted) currentStep = 2;
  else currentStep = 1;

  const steps = [
    { id: 1, label: 'Question Ready' },
    { id: 2, label: 'Searching Sources' },
    { id: 3, label: 'Retrieving Evidence' },
    { id: 4, label: 'Comparing Findings' },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {steps.map((step) => {
          const isComplete = currentStep > step.id || (step.id === 4 && hasReportReady);
          const isActive = currentStep === step.id && !isComplete && runPhase === 'loading';
          return (
            <div key={step.id} className="flex items-center gap-2.5 min-w-0">
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                  isComplete
                    ? 'bg-[#15803D] text-white'
                    : isActive
                      ? 'bg-[#0891B2] text-white'
                      : 'border border-slate-200 bg-[#F5F8FC] text-[#4B677D]'
                }`}
              >
                {isComplete ? (
                  <Check className="h-3.5 w-3.5" />
                ) : isActive ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  step.id
                )}
              </div>
              <span
                className={`truncate text-[13px] font-medium ${
                  isComplete || isActive ? 'text-[#073B60]' : 'text-[#4B677D]'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function ResearchWorkspace({
  user,
  initialSection = 'workspace',
  initialQuery = '',
  onClearInitialQuery,
  preloadedRun = null,
  onClearPreloadedRun,
  onRequireAuth,
  onSessionExpired,
  onUsageUpdated,
  onToggleBookmark,
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeSection, setActiveSection] = useState(initialSection);
  const [sourcesCatalog, setSourcesCatalog] = useState(DEFAULT_SOURCES);
  const [suggestedQuestions, setSuggestedQuestions] = useState(DEFAULT_SUGGESTIONS);

  const [query, setQuery] = useState('');
  const [selectedSourceIds, setSelectedSourceIds] = useState(
    user?.profile?.preferredSources || ['pubmed', 'who', 'nih'],
  );

  const [runPhase, setRunPhase] = useState('idle'); // idle | loading | success | partial | error
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [sourceProgress, setSourceProgress] = useState({});
  const [activeRunData, setActiveRunData] = useState(null);
  const [retryingIds, setRetryingIds] = useState([]);

  const [history, setHistory] = useState(() => loadResearchHistory(user?.id));
  const abortControllerRef = useRef(null);

  useEffect(() => {
    setActiveSection(initialSection);
  }, [initialSection]);

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      onClearInitialQuery?.();
    }
  }, [initialQuery]);

  useEffect(() => {
    if (preloadedRun) {
      handleLoadHistoryItem(preloadedRun);
      onClearPreloadedRun?.();
    }
  }, [preloadedRun]);

  useEffect(() => {
    setHistory(loadResearchHistory(user?.id));
    if (user?.profile?.preferredSources?.length) {
      setSelectedSourceIds(user.profile.preferredSources);
    }
  }, [user?.id, user?.profile?.preferredSources]);

  useEffect(() => {
    authFetch('/api/sources')
      .then((res) => {
        if (res.status === 401) {
          onSessionExpired?.(query);
          return null;
        }
        return res.ok ? res.json() : null;
      })
      .then((data) => {
        if (data?.sources?.length) setSourcesCatalog(data.sources);
        if (data?.suggestedQuestions?.length) setSuggestedQuestions(data.suggestedQuestions);
      })
      .catch(() => {
        // Keep built-in source definitions if backend metadata probe fails
      });
  }, []);

  const failedSourceIds = useMemo(
    () =>
      Object.values(sourceProgress)
        .filter((item) => item.status === 'failed')
        .map((item) => item.sourceId),
    [sourceProgress],
  );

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
    setRetryingIds([]);
    setQuery('');
  };

  const handleCancelRun = () => {
    abortControllerRef.current?.abort();
    setRunPhase('idle');
    setRetryingIds([]);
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
    setErrorMessage(item.status === 'error' ? 'Previous run failed across selected sources.' : '');
    setStatusMessage(
      `Loaded saved investigation from ${new Date(item.completedAt || item.startedAt).toLocaleString()}.`,
    );
    setActiveSection('reports');
  };

  const streamResearchSources = async ({ targetQuery, sourceIds, signal }) => {
    const response = await authFetch('/api/research/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: targetQuery, sources: sourceIds }),
      signal,
    });

    if (response.status === 401) {
      onSessionExpired?.(targetQuery);
      const err = new Error('Session expired. Please log in to continue.');
      err.isAuthError = true;
      throw err;
    }

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      throw new Error(errBody?.error || `Backend returned HTTP ${response.status}`);
    }

    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = '';
    let terminalPayload = null;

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
        if (parsed.usage) onUsageUpdated?.(parsed.usage);
      } else if (eventName === 'source_progress') {
        setSourceProgress((prev) => ({
          ...prev,
          [parsed.sourceId]: {
            ...(prev[parsed.sourceId] || {}),
            ...parsed,
          },
        }));
      } else if (eventName === 'report_ready') {
        if (parsed.usage) onUsageUpdated?.(parsed.usage);
        terminalPayload = { ok: true, result: parsed };
      } else if (eventName === 'research_error') {
        if (parsed.usage) onUsageUpdated?.(parsed.usage);
        terminalPayload = { ok: false, error: parsed.error, result: parsed.result || null };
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

    return terminalPayload;
  };

  const handleStartResearch = async (e) => {
    e?.preventDefault();
    const trimmed = query.trim();
    if (!user) {
      onRequireAuth?.(trimmed);
      return;
    }
    if (trimmed.length < 5) {
      setErrorMessage('Please enter a medical research question (at least 5 characters).');
      return;
    }
    if (selectedSourceIds.length === 0) {
      setErrorMessage('Select at least one medical source to investigate.');
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setRunPhase('loading');
    setErrorMessage('');
    setActiveRunData(null);
    setActiveSection('workspace');
    setRetryingIds([]);
    setStatusMessage('Searching and retrieving evidence from selected sources...');

    const initialProgress = {};
    for (const id of selectedSourceIds) {
      const src = sourcesCatalog.find((s) => s.id === id);
      initialProgress[id] = {
        sourceId: id,
        sourceName: src?.name || id,
        status: 'queued',
        message: 'Waiting to start...',
      };
    }
    setSourceProgress(initialProgress);

    try {
      const terminal = await streamResearchSources({
        targetQuery: trimmed,
        sourceIds: selectedSourceIds,
        signal: controller.signal,
      });

      if (!terminal) {
        if (!controller.signal.aborted) {
          setRunPhase('error');
          setErrorMessage('The live research stream ended before delivering a final report.');
        }
        return;
      }

      if (terminal.ok) {
        const result = terminal.result;
        setActiveRunData(result);
        const nextPhase = result.status === 'partial' ? 'partial' : 'success';
        setRunPhase(nextPhase);
        setStatusMessage(
          nextPhase === 'partial'
            ? `Retrieved evidence from ${result.succeededCount} of ${result.sourceResults?.length || selectedSourceIds.length} sources. You can retry failed sources below.`
            : `All ${result.succeededCount} selected sources completed extraction.`,
        );
        setHistory(saveResearchToHistory(result, user?.id));
      } else {
        setRunPhase('error');
        setErrorMessage(terminal.error || 'All selected sources failed to return evidence.');
        if (terminal.result) {
          setActiveRunData(terminal.result);
        }
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setRunPhase('error');
      setErrorMessage(err?.message || 'Network or API error while running research.');
    }
  };

  const handleRetrySources = async (idsToRetry) => {
    const cleanIds = idsToRetry.filter(Boolean);
    if (cleanIds.length === 0 || runPhase === 'loading') return;

    const targetQuery = (activeRunData?.query || query).trim();
    if (!targetQuery) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setRunPhase('loading');
    setRetryingIds(cleanIds);
    setErrorMessage('');
    setStatusMessage(`Retrying ${cleanIds.length} failed ${cleanIds.length === 1 ? 'source' : 'sources'}...`);

    setSourceProgress((prev) => {
      const next = { ...prev };
      for (const id of cleanIds) {
        next[id] = {
          ...(next[id] || {}),
          status: 'queued',
          message: 'Waiting to retry...',
        };
      }
      return next;
    });

    try {
      const terminal = await streamResearchSources({
        targetQuery,
        sourceIds: cleanIds,
        signal: controller.signal,
      });

      const retriedSourceResults = terminal?.result?.sourceResults || [];
      const priorSourceResults = activeRunData?.sourceResults || [];

      const mergedById = new Map();
      for (const sr of priorSourceResults) {
        mergedById.set(sr.sourceId, sr);
      }
      for (const sr of retriedSourceResults) {
        mergedById.set(sr.sourceId, sr);
      }
      const combinedResults = Array.from(mergedById.values());

      if (combinedResults.length === 0) {
        setRunPhase('error');
        setErrorMessage(terminal?.error || 'Retry did not return extractable evidence.');
        return;
      }

      const synthResp = await authFetch('/api/research/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: targetQuery,
          sourceResults: combinedResults,
        }),
        signal: controller.signal,
      });
      if (synthResp.status === 401) {
        onSessionExpired?.(targetQuery);
        return;
      }
      const combinedRun = await synthResp.json();
      if (!synthResp.ok) {
        throw new Error(combinedRun?.error || 'Failed to synthesize combined results.');
      }

      setActiveRunData(combinedRun);
      if (combinedRun.status === 'error') {
        setRunPhase('error');
        setErrorMessage('Retried sources failed to return extractable evidence.');
      } else if (combinedRun.status === 'partial') {
        setRunPhase('partial');
        setStatusMessage(
          `Retrieved evidence from ${combinedRun.succeededCount} of ${combinedRun.sourceResults.length} sources. Remaining failed sources can be retried below.`,
        );
        setHistory(saveResearchToHistory(combinedRun, user?.id));
      } else {
        setRunPhase('success');
        setStatusMessage(`All ${combinedRun.succeededCount} selected sources completed extraction.`);
        setHistory(saveResearchToHistory(combinedRun, user?.id));
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setRunPhase(activeRunData?.report ? 'partial' : 'error');
      setErrorMessage(err?.message || 'Retry failed.');
    } finally {
      setRetryingIds([]);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] w-full overflow-x-hidden bg-[#F5F8FC]">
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
      />

      <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-5xl space-y-6">
          {/* Page Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-[26px] font-semibold text-[#073B60] sm:text-[32px]">
                Research Workspace
              </h1>
              <p className="mt-1 text-[15px] text-[#4B677D]">
                Ask a biomedical research question and compare evidence across credible sources.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {user?.usage && (
                <span className="rounded-xl border border-[#0891B2]/30 bg-[#0891B2]/5 px-3.5 py-2 text-[13px] font-medium text-[#073B60]">
                  {user.usage.remainingResearchRuns} / {user.usage.dailyResearchLimit} daily runs
                  remaining
                </span>
              )}
              <span className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-medium text-[#4B677D]">
                Research tool only • Not for clinical diagnosis
              </span>
            </div>
          </div>

          {/* Mobile Section Bar */}
          <div className="flex flex-wrap gap-2 md:hidden">
            <button
              type="button"
              onClick={handleNewResearch}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[13px] font-medium text-[#073B60]"
            >
              New Research
            </button>
            <button
              type="button"
              onClick={() => handleSelectSection('workspace')}
              className={`rounded-lg px-3 py-1.5 text-[13px] font-medium ${
                activeSection === 'workspace'
                  ? 'bg-[#073B60] text-white'
                  : 'border border-slate-200 bg-white text-[#073B60]'
              }`}
            >
              Workspace
            </button>
            <button
              type="button"
              onClick={() => handleSelectSection('history')}
              className={`rounded-lg px-3 py-1.5 text-[13px] font-medium ${
                activeSection === 'history'
                  ? 'bg-[#073B60] text-white'
                  : 'border border-slate-200 bg-white text-[#073B60]'
              }`}
            >
              History ({history.length})
            </button>
          </div>

          {/* History View Panel */}
          {activeSection === 'history' && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[22px] font-semibold text-[#073B60]">Research History</h2>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setHistory(clearResearchHistory(user?.id))}
                    className="text-[13px] font-medium text-amber-700 hover:underline"
                  >
                    Clear History
                  </button>
                )}
              </div>
              {history.length === 0 ? (
                <p className="mt-3 text-[15px] text-[#4B677D]">
                  No completed research runs saved yet. Start an investigation below to save reports
                  for quick review.
                </p>
              ) : (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {history.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleLoadHistoryItem(item)}
                      className="rounded-xl border border-slate-200 bg-[#F5F8FC] p-4 text-left transition-colors hover:border-[#0891B2] hover:bg-white"
                    >
                      <p className="font-medium text-[#073B60] break-words">{item.query}</p>
                      <p className="mt-1.5 text-[13px] text-[#4B677D]">
                        {new Date(item.completedAt || item.startedAt).toLocaleString()} •{' '}
                        {item.report?.publications?.length || 0} publications extracted
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Primary Focus: Research Question Composer */}
          <form
            onSubmit={handleStartResearch}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-7"
          >
            <label
              htmlFor="research-query"
              className="block text-[16px] font-semibold text-[#073B60]"
            >
              Research Question
            </label>
            <div className="relative mt-2.5">
              <Search className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-[#4B677D]" />
              <textarea
                id="research-query"
                rows={3}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                disabled={runPhase === 'loading'}
                placeholder="Example: What does clinical evidence show about GLP-1 receptor agonists and cardiovascular outcomes in non-diabetic adults with obesity?"
                className="w-full rounded-xl border border-slate-300 bg-[#F5F8FC] py-3 pl-11 pr-4 text-[15px] leading-[1.6] text-[#102F46] placeholder-[#64748B] transition-colors focus:border-[#0891B2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]/20 disabled:opacity-60"
              />
            </div>

            {/* Compact Source Selection Cards */}
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[14px] font-semibold text-[#073B60]">
                  Select Medical Sources
                </span>
                <span className="text-[13px] text-[#4B677D]">
                  Select at least 2 sources for cross-study comparison
                </span>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {sourcesCatalog.map((src) => {
                  const selected = selectedSourceIds.includes(src.id);
                  return (
                    <button
                      key={src.id}
                      type="button"
                      disabled={runPhase === 'loading'}
                      onClick={() => toggleSource(src.id)}
                      aria-pressed={selected}
                      className={`flex items-start justify-between gap-2 rounded-xl border px-3.5 py-3 text-left transition-all ${
                        selected
                          ? 'border-[#0891B2] bg-[#0891B2]/5 ring-1 ring-[#0891B2]/25'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-[#F5F8FC]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold text-[#073B60]">{src.shortName}</p>
                        <p className="mt-0.5 truncate text-[12px] text-[#4B677D]">
                          {src.description}
                        </p>
                      </div>
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          selected
                            ? 'border-[#0891B2] bg-[#0891B2] text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {selected && <Check className="h-3 w-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Suggested Research Questions */}
            <div className="mt-6 border-t border-slate-100 pt-5">
              <p className="text-[13px] font-medium text-[#4B677D]">
                Example research questions
              </p>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {suggestedQuestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    disabled={runPhase === 'loading'}
                    onClick={() => setQuery(suggestion)}
                    className="rounded-xl border border-slate-200 bg-[#F5F8FC] px-3.5 py-2.5 text-left text-[13px] leading-snug text-[#102F46] transition-colors hover:border-[#0891B2]/50 hover:bg-white disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>

            {/* Action Bar */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
              <p className="text-[14px] text-[#4B677D]">
                {selectedSourceIds.length}{' '}
                {selectedSourceIds.length === 1 ? 'source' : 'sources'} selected
              </p>

              <div className="flex flex-wrap items-center gap-3">
                {runPhase === 'loading' && (
                  <button
                    type="button"
                    onClick={handleCancelRun}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-[14px] font-medium text-red-700 transition-colors hover:bg-red-100"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" />
                    <span>Cancel</span>
                  </button>
                )}
                <button
                  type="submit"
                  disabled={runPhase === 'loading'}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#073B60] px-6 py-2.5 text-[15px] font-semibold text-white shadow-sm transition-colors hover:bg-[#0891B2] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {runPhase === 'loading' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Researching...</span>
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

          {/* Step-by-Step Progress Indicator */}
          {(runPhase !== 'idle' || Object.keys(sourceProgress).length > 0) && (
            <StepProgressIndicator runPhase={runPhase} sourceProgress={sourceProgress} />
          )}

          {/* Status Banners: Error / Partial Results / Complete Results */}
          {runPhase === 'error' && errorMessage && (
            <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800 animate-fade-in">
              <div className="flex items-start gap-3 min-w-0">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold">Research Could Not Complete</p>
                  <p className="mt-1 text-[14px] leading-relaxed break-words">{errorMessage}</p>
                </div>
              </div>
              {failedSourceIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleRetrySources(failedSourceIds)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-red-300 bg-white px-4 py-2 text-[13px] font-semibold text-red-700 hover:bg-red-100"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Retry Failed Sources</span>
                </button>
              )}
            </div>
          )}

          {runPhase === 'partial' && (
            <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-[#D97706]/35 bg-[#D97706]/10 p-4 text-[#92400E] animate-fade-in">
              <div className="flex items-start gap-3 min-w-0">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold">Partial Research Results</p>
                  <p className="mt-1 text-[14px] leading-relaxed">{statusMessage}</p>
                </div>
              </div>
              {failedSourceIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleRetrySources(failedSourceIds)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#D97706]/40 bg-white px-4 py-2 text-[13px] font-semibold text-[#92400E] hover:bg-amber-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Retry Failed Sources</span>
                </button>
              )}
            </div>
          )}

          {runPhase === 'success' && statusMessage && (
            <div className="flex items-start gap-3 rounded-2xl border border-[#15803D]/25 bg-[#15803D]/10 p-4 text-[#14532D] animate-fade-in">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D]" />
              <div>
                <p className="text-[15px] font-semibold">Complete Research Results</p>
                <p className="mt-1 text-[14px] leading-relaxed">{statusMessage}</p>
              </div>
            </div>
          )}

          {/* Source Extraction Progress Cards */}
          {Object.keys(sourceProgress).length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[18px] font-semibold text-[#073B60]">
                  Source Retrieval Status
                </h2>
                {runPhase === 'loading' && (
                  <span className="text-[13px] font-medium text-[#0891B2]">{statusMessage}</span>
                )}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {Object.values(sourceProgress).map((item) => {
                  const statusMeta = getFriendlyStatus(item.status);
                  const isRetryingThis = retryingIds.includes(item.sourceId);
                  return (
                    <div
                      key={item.sourceId}
                      className="min-w-0 rounded-xl border border-slate-200 bg-[#F5F8FC] p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[14px] font-semibold text-[#073B60]">
                          {item.sourceName}
                        </span>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-medium ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.spinning && <Loader2 className="h-3 w-3 animate-spin" />}
                          <span>{statusMeta.label}</span>
                        </span>
                      </div>

                      <p className="mt-2 break-words text-[13px] leading-relaxed text-[#102F46]">
                        {item.message}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-3 min-w-0">
                          {item.targetUrl && (
                            <a
                              href={item.targetUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex max-w-full items-center gap-1 text-[12px] font-medium text-[#0891B2] hover:underline"
                            >
                              <span className="truncate max-w-[210px]">{item.targetUrl}</span>
                              <ExternalLink className="h-3 w-3 shrink-0" />
                            </a>
                          )}
                          {item.streamingUrl && (
                            <a
                              href={item.streamingUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#073B60] hover:text-[#0891B2] hover:underline"
                            >
                              <span>Watch browser</span>
                              <ExternalLink className="h-3 w-3 shrink-0" />
                            </a>
                          )}
                        </div>

                        {item.status === 'failed' && runPhase !== 'loading' && (
                          <button
                            type="button"
                            disabled={isRetryingThis}
                            onClick={() => handleRetrySources([item.sourceId])}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1 text-[12px] font-medium text-red-700 transition-colors hover:bg-red-50"
                          >
                            <RefreshCw className="h-3 w-3" />
                            <span>Retry</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Structured Research Results */}
          {activeRunData?.report && (
            <div id="results-anchor" className="min-w-0 pt-2">
              <ResearchResults
                runData={activeRunData}
                user={user}
                onToggleBookmark={onToggleBookmark}
                onRequireAuth={() => onRequireAuth?.(query)}
                onSessionExpired={() => onSessionExpired?.(query)}
                onUsageUpdated={onUsageUpdated}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
