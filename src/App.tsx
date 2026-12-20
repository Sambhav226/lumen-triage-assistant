import { useEffect, useState, type KeyboardEvent } from 'react';
import { AlertCircle, Loader2, X } from 'lucide-react';
import { Header } from './components/Header';
import { RecentHistory } from './components/RecentHistory';
import { TriageResultCard } from './components/TriageResultCard';
import { SAMPLE_EMAILS } from './data/samples';
import type { TriageResult, TriagedHistoryItem } from './types';

const STORAGE_KEY = 'lumen_triage_recent_v1';
const MAX_HISTORY = 5;

function loadHistory(): TriagedHistoryItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, MAX_HISTORY).filter(
      (item): item is TriagedHistoryItem =>
        Boolean(item?.id && item?.rawEmail && item?.result?.category && item?.result?.draftReply)
    );
  } catch {
    return [];
  }
}

function saveHistory(items: TriagedHistoryItem[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_HISTORY)));
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully
  }
}

function buildSnippet(email: string): string {
  return email.replace(/\s+/g, ' ').trim().slice(0, 80);
}

export default function App() {
  const [emailText, setEmailText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeItem, setActiveItem] = useState<TriagedHistoryItem | null>(null);
  const [history, setHistory] = useState<TriagedHistoryItem[]>(() => loadHistory());

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  async function handleTriage() {
    const trimmed = emailText.trim();
    if (!trimmed) {
      setErrorMessage('Please paste a customer email or pick a sample above before clicking Triage.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed }),
      });

      let payload: unknown = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (!response.ok) {
        const friendly =
          payload && typeof payload === 'object' && 'error' in payload && typeof (payload as { error: unknown }).error === 'string'
            ? (payload as { error: string }).error
            : 'We could not finish triaging this email right now. Please try again in a moment.';
        setErrorMessage(friendly);
        return;
      }

      const result = payload as TriageResult;
      if (
        !result ||
        typeof result.category !== 'string' ||
        typeof result.summary !== 'string' ||
        typeof result.draftReply !== 'string'
      ) {
        setErrorMessage('We received an incomplete response. Please try triaging this email again.');
        return;
      }

      const entry: TriagedHistoryItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        timestamp: new Date().toISOString(),
        emailSnippet: buildSnippet(trimmed),
        rawEmail: trimmed,
        result,
      };

      setActiveItem(entry);
      setHistory((prev) => [entry, ...prev].slice(0, MAX_HISTORY));
    } catch {
      setErrorMessage(
        'We had trouble reaching the triage service. Please check your connection and try again.'
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleSelectSample(body: string) {
    setEmailText(body);
    setErrorMessage(null);
  }

  function handleSelectHistory(item: TriagedHistoryItem) {
    setEmailText(item.rawEmail);
    setActiveItem(item);
    setErrorMessage(null);
  }

  function handleDraftChange(newDraft: string) {
    if (!activeItem) return;
    const updated: TriagedHistoryItem = {
      ...activeItem,
      result: {
        ...activeItem.result,
        draftReply: newDraft,
      },
    };
    setActiveItem(updated);
    setHistory((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
  }

  function handleNewEmail() {
    setEmailText('');
    setActiveItem(null);
    setErrorMessage(null);
  }

  function handleClearHistory() {
    setHistory([]);
    setActiveItem(null);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !isLoading) {
      e.preventDefault();
      void handleTriage();
    }
  }

  const canReset = Boolean(emailText.trim() || activeItem);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FB] text-[#0F172A]">
      <Header onNewEmail={handleNewEmail} canReset={canReset} />

      <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Primary workspace */}
          <div className="lg:col-span-8 space-y-6">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] text-balance">
                Triage incoming freight emails
              </h1>
              <p className="text-base text-slate-600 mt-1.5 leading-relaxed">
                Paste one customer email to get a clear summary, priority check, human review flag, and editable draft reply.
              </p>
            </div>

            <section
              aria-label="Customer email input"
              className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 sm:p-6"
            >
              <div>
                <p className="text-sm font-medium text-slate-700">
                  Sample emails
                </p>
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 mt-2.5">
                  {SAMPLE_EMAILS.map((sample) => {
                    const isSelected = emailText.trim() === sample.body.trim();
                    return (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => handleSelectSample(sample.body)}
                        disabled={isLoading}
                        className={`px-3.5 py-2 min-h-[42px] rounded-lg border text-sm font-medium transition-colors whitespace-nowrap truncate cursor-pointer disabled:opacity-60 ${
                          isSelected
                            ? 'bg-[#F5F3FF] border-[#6D28D9] text-[#5B21B6]'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-[#F5F3FF] hover:border-[#C4B5FD] hover:text-[#5B21B6]'
                        }`}
                      >
                        {sample.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="customer-email"
                  className="block text-sm font-semibold text-[#0F172A] mb-2"
                >
                  Customer email
                </label>
                <textarea
                  id="customer-email"
                  rows={8}
                  value={emailText}
                  onChange={(e) => {
                    setEmailText(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Paste the customer's email here..."
                  className="w-full rounded-lg border border-slate-300 bg-white p-4 text-base leading-relaxed text-[#0F172A] placeholder:text-slate-400 focus:border-[#6D28D9] focus:ring-2 focus:ring-[#6D28D9]/20 focus:outline-none resize-y transition-colors"
                />
              </div>

              <div className="mt-4 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
                <p className="text-xs text-slate-500 tabular-nums">
                  {emailText.length.toLocaleString()} / 15,000 characters
                  <span className="hidden sm:inline"> · Press Ctrl+Enter to triage</span>
                </p>

                <button
                  type="button"
                  onClick={() => void handleTriage()}
                  disabled={isLoading}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 min-h-[48px] rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-65 text-white font-semibold text-base transition-colors whitespace-nowrap cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin shrink-0" aria-hidden="true" />
                      <span>Triaging...</span>
                    </>
                  ) : (
                    <span>Triage</span>
                  )}
                </button>
              </div>
            </section>

            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-red-900"
              >
                <AlertCircle
                  className="w-5 h-5 text-red-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="flex-1 text-base leading-snug">{errorMessage}</p>
                <button
                  type="button"
                  onClick={() => setErrorMessage(null)}
                  aria-label="Dismiss message"
                  className="p-1 rounded-md text-red-700 hover:bg-red-100 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {isLoading && (
              <section
                aria-label="Loading triage result"
                aria-busy="true"
                className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden"
              >
                <div className="bg-[#0F172A] px-5 py-4 sm:px-6 flex items-center justify-between">
                  <div className="h-5 w-32 bg-white/20 rounded animate-pulse" />
                  <div className="h-8 w-40 bg-white/20 rounded-full animate-pulse" />
                </div>
                <div className="p-5 sm:p-6 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="h-12 bg-slate-100 rounded-lg animate-pulse" />
                    <div className="h-12 bg-slate-100 rounded-lg animate-pulse" />
                    <div className="h-12 bg-slate-100 rounded-lg animate-pulse" />
                  </div>
                  <div className="h-14 bg-slate-100 rounded-lg animate-pulse" />
                  <div className="h-36 bg-slate-100 rounded-lg animate-pulse" />
                </div>
              </section>
            )}

            {!isLoading && activeItem && (
              <TriageResultCard
                result={activeItem.result}
                timestamp={activeItem.timestamp}
                onDraftChange={handleDraftChange}
              />
            )}
          </div>

          {/* Side rail: last 5 triaged emails */}
          <div className="lg:col-span-4">
            <RecentHistory
              items={history}
              activeId={activeItem?.id ?? null}
              onSelect={handleSelectHistory}
              onClear={handleClearHistory}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
