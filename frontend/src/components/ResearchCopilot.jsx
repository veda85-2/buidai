import { useState } from 'react';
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

export default function ResearchCopilot({ query, report }) {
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
      const response = await fetch('/api/research/followup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          report: { query, ...report },
          history: messages,
          useLiveTinyFish,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to generate follow-up response.');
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
      className="rounded-2xl border border-[#073B60]/15 bg-white p-6 shadow-card"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#073B60]/10 pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#073B60] text-white">
            <Sparkles className="h-5 w-5 text-cyan-300" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-[#073B60]">
              9. Contextual Research Copilot
            </h3>
            <p className="mt-0.5 text-xs text-[#4B677D]">
              Ask follow-up questions grounded strictly in the retrieved evidence. Optionally
              enable live TinyFish follow-up lookup to verify additional details online.
            </p>
          </div>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#073B60]/15 bg-[#F5F8FC] px-3 py-2 text-xs font-medium text-[#073B60]">
          <input
            type="checkbox"
            checked={useLiveTinyFish}
            onChange={(e) => setUseLiveTinyFish(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-slate-300 text-[#0891B2] focus:ring-[#0891B2]"
          />
          <Globe className="h-3.5 w-3.5 text-[#0891B2]" />
          <span>Live TinyFish follow-up lookup</span>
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
            className="rounded-lg border border-[#073B60]/10 bg-[#F5F8FC] px-3 py-1.5 text-left text-xs font-medium text-[#073B60] transition-colors hover:border-[#0891B2]/50 hover:bg-white disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Conversation Feed */}
      <div className="mt-4 max-h-96 space-y-3 overflow-y-auto pr-1">
        {messages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#073B60]/15 bg-[#F5F8FC]/60 p-4 text-xs text-[#4B677D]">
            Select a prompt above or ask a question about sample sizes, populations, reported
            outcomes, conflicting evidence, or methodological gaps.
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-3 rounded-xl p-4 text-sm ${
                msg.role === 'user'
                  ? 'ml-6 border border-[#0891B2]/20 bg-[#0891B2]/5'
                  : 'mr-2 border border-[#073B60]/10 bg-[#F5F8FC]'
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
                <div className="whitespace-pre-wrap text-xs leading-relaxed text-[#102F46] sm:text-sm">
                  {msg.content}
                </div>
                {msg.citations && msg.citations.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#073B60]/10 pt-2">
                    {msg.citations.map((cit, cIdx) =>
                      cit.url && cit.url !== 'Not reported' ? (
                        <a
                          key={cIdx}
                          href={cit.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 text-[11px] font-medium text-[#0891B2] shadow-sm hover:underline"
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
          <div className="flex items-center gap-2 rounded-xl border border-[#073B60]/10 bg-[#F5F8FC] p-3 text-xs font-medium text-[#073B60]">
            <Loader2 className="h-4 w-4 animate-spin text-[#0891B2]" />
            <span>
              {useLiveTinyFish
                ? 'Querying retrieved evidence & running live TinyFish lookup...'
                : 'Synthesizing answer from retrieved scientific evidence...'}
            </span>
          </div>
        )}
      </div>

      {error && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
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
          className="flex-1 rounded-xl border border-[#073B60]/20 bg-[#F5F8FC] px-4 py-2.5 text-sm text-[#102F46] placeholder-[#4B677D] focus:border-[#0891B2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]/20"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#073B60] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0891B2] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">Ask Copilot</span>
        </button>
      </form>
    </section>
  );
}
