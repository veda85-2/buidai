import { useState } from 'react';
import { authFetch } from '../utils/authStorage';
import {
  Bot,
  ExternalLink,
  Globe,
  Loader2,
  Send,
  Sparkles,
  User,
} from 'lucide-react';

const QUICK_PROMPTS = [
  'Which retrieved sources conflict or cannot be directly compared, and why?',
  'Summarize the study populations and sample sizes across all extracted papers.',
  'What are the key limitations and evidence gaps reported in these sources?',
];

export default function ResearchCopilot({ query, report, onSessionExpired, onUsageUpdated }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [useLiveTinyFish, setUseLiveTinyFish] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const sendQuestion = async (questionText) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const userMsg = { role: 'user', content: trimmed };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const response = await authFetch('/api/research/followup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          report: { query, ...report },
          history: messages,
          useLiveTinyFish,
        }),
      });

      if (response.status === 401) {
        onSessionExpired?.();
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to generate follow-up response.');
      }

      if (data.usage) {
        onUsageUpdated?.(data.usage);
      }

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.answer,
          citations: data.citations || [],
          mode: data.mode,
        },
      ]);
    } catch (err) {
      setError(err?.message || 'Follow-up request failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="section-copilot"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#073B60] text-white">
            <Sparkles className="h-5 w-5 text-cyan-300" />
          </div>
          <div>
            <h3 className="text-[22px] font-semibold text-[#073B60]">
              9. Contextual Research Copilot
            </h3>
            <p className="mt-0.5 text-[14px] text-[#4B677D]">
              Ask follow-up questions grounded in the retrieved evidence, or enable live lookup to
              verify additional details.
            </p>
          </div>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-[#F5F8FC] px-3.5 py-2 text-[13px] font-medium text-[#073B60]">
          <input
            type="checkbox"
            checked={useLiveTinyFish}
            onChange={(e) => setUseLiveTinyFish(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-[#0891B2] focus:ring-[#0891B2]"
          />
          <Globe className="h-4 w-4 text-[#0891B2]" />
          <span>Live follow-up lookup</span>
        </label>
      </div>

      {/* Quick Prompts */}
      <div className="mt-4 flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={loading}
            onClick={() => sendQuestion(prompt)}
            className="rounded-xl border border-slate-200 bg-[#F5F8FC] px-3 py-1.5 text-left text-[13px] font-medium text-[#073B60] transition-colors hover:border-[#0891B2]/50 hover:bg-white disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Conversation Feed */}
      <div className="mt-4 max-h-96 space-y-3 overflow-y-auto pr-1">
        {messages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-[#F5F8FC]/60 p-4 text-[14px] text-[#4B677D]">
            Select a prompt above or ask a question about sample sizes, populations, reported
            outcomes, conflicting evidence, or methodological gaps.
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-3 rounded-xl p-4 ${
                msg.role === 'user'
                  ? 'ml-4 border border-[#0891B2]/20 bg-[#0891B2]/5 sm:ml-8'
                  : 'mr-2 border border-slate-200 bg-[#F5F8FC]'
              }`}
            >
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                  msg.role === 'user'
                    ? 'bg-[#0891B2] text-white'
                    : 'bg-[#073B60] text-cyan-300'
                }`}
              >
                {msg.role === 'user' ? (
                  <User className="h-4 w-4" />
                ) : (
                  <Bot className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="whitespace-pre-wrap break-words text-[14px] leading-[1.65] text-[#102F46] sm:text-[15px]">
                  {msg.content}
                </div>
                {msg.citations && msg.citations.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-200/80 pt-2">
                    {msg.citations.map((cit, cIdx) =>
                      cit.url && cit.url !== 'Not reported' ? (
                        <a
                          key={cIdx}
                          href={cit.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[12px] font-medium text-[#0891B2] hover:underline"
                        >
                          <span className="max-w-[180px] truncate">{cit.sourceName}</span>
                          <ExternalLink className="h-3 w-3 shrink-0" />
                        </a>
                      ) : null,
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-[#F5F8FC] p-3 text-[13px] font-medium text-[#073B60]">
            <Loader2 className="h-4 w-4 animate-spin text-[#0891B2]" />
            <span>
              {useLiveTinyFish
                ? 'Searching retrieved evidence and verifying additional sources...'
                : 'Generating answer from retrieved evidence...'}
            </span>
          </div>
        )}
      </div>

      {error && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-[13px] text-red-700">{error}</p>
      )}

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion(input);
        }}
        className="mt-4 flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a follow-up question about these findings..."
          className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-[#F5F8FC] px-4 py-2.5 text-[15px] text-[#102F46] placeholder-[#64748B] focus:border-[#0891B2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]/20"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#073B60] px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#0891B2] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">Ask Copilot</span>
        </button>
      </form>
    </section>
  );
}
