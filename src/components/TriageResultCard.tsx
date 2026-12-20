import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ShieldAlert,
} from 'lucide-react';
import type { TriageResult, UrgencyLevel } from '../types';

interface TriageResultCardProps {
  result: TriageResult;
  timestamp: string;
  onDraftChange: (newDraft: string) => void;
}

const URGENCY_TEXT_CLASS: Record<UrgencyLevel, string> = {
  High: 'text-red-700',
  Medium: 'text-amber-700',
  Low: 'text-emerald-700',
};

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function TriageResultCard({
  result,
  timestamp,
  onDraftChange,
}: TriageResultCardProps) {
  const [copied, setCopied] = useState(false);
  const [copyFallbackMessage, setCopyFallbackMessage] = useState('');

  useEffect(() => {
    setCopied(false);
    setCopyFallbackMessage('');
  }, [timestamp, result.summary]);

  const needsPerson = result.needsPerson === 'Yes';
  const isPossibleTrick = /possible trick/i.test(result.needsPersonReason);
  const isSpamOrFake = result.category === 'Spam / Fake';

  async function handleCopy() {
    setCopyFallbackMessage('');
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(result.draftReply);
      } else {
        const helper = document.createElement('textarea');
        helper.value = result.draftReply;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyFallbackMessage('Select the draft text and press Ctrl+C (or Cmd+C) to copy.');
    }
  }

  return (
    <section
      aria-label="Triage result"
      className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden"
    >
      <div className="bg-[#0F172A] text-white px-5 py-4 sm:px-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold tracking-tight text-white">
            Triage result
          </h2>
          {timestamp && (
            <p className="text-xs text-slate-300 mt-0.5 tabular-nums">
              Triaged at {formatTime(timestamp)}
            </p>
          )}
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 ${
            needsPerson
              ? 'bg-red-600 text-white'
              : 'bg-emerald-600 text-white'
          }`}
        >
          {needsPerson ? (
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          Needs a person: {result.needsPerson}
        </span>
      </div>

      <div className="divide-y divide-slate-200">
        {/* Fields 1, 2, 3: Category, Urgency, Customer mood */}
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className={`px-5 py-4 sm:px-6 ${isSpamOrFake ? 'bg-amber-50/70' : ''}`}>
            <dt className="text-sm font-medium text-slate-500">Category</dt>
            <dd
              className={`text-lg font-semibold mt-1 ${
                isSpamOrFake ? 'text-rose-700' : 'text-[#0F172A]'
              }`}
            >
              {result.category}
            </dd>
          </div>

          <div className="px-5 py-4 sm:px-6">
            <dt className="text-sm font-medium text-slate-500">Urgency</dt>
            <dd className="mt-1">
              <span
                className={`text-lg font-semibold ${URGENCY_TEXT_CLASS[result.urgency]}`}
              >
                {result.urgency}
              </span>
              <p className="text-sm text-slate-600 mt-1 leading-snug">
                {result.urgencyReason}
              </p>
            </dd>
          </div>

          <div className="px-5 py-4 sm:px-6">
            <dt className="text-sm font-medium text-slate-500">Customer mood</dt>
            <dd className="text-lg font-semibold text-[#0F172A] mt-1">
              {result.customerMood}
            </dd>
          </div>
        </div>

        {/* Field 4: Summary */}
        <div className="px-5 py-5 sm:px-6">
          <h3 className="text-sm font-medium text-slate-500">Summary</h3>
          <p className="text-base sm:text-[17px] text-[#0F172A] leading-relaxed mt-1.5">
            {result.summary}
          </p>
        </div>

        {/* Field 6: Needs a person + reason */}
        <div
          className={`px-5 py-5 sm:px-6 ${
            isPossibleTrick ? 'bg-red-50/80' : ''
          }`}
        >
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-sm font-medium text-slate-500">
              Needs a person
            </h3>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                needsPerson
                  ? 'bg-red-100 text-red-800'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {result.needsPerson}
            </span>
          </div>
          <p
            className={`text-base leading-relaxed mt-2 flex items-start gap-2 ${
              isPossibleTrick ? 'text-red-900 font-medium' : 'text-[#0F172A]'
            }`}
          >
            {isPossibleTrick && (
              <ShieldAlert
                className="w-5 h-5 text-red-600 shrink-0 mt-0.5"
                aria-hidden="true"
              />
            )}
            <span>{result.needsPersonReason}</span>
          </p>
        </div>

        {/* Field 5: Editable Draft reply */}
        <div className="px-5 py-5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <label
              htmlFor="draft-reply"
              className="text-sm font-medium text-slate-500"
            >
              {isSpamOrFake
                ? 'Recommended action note (editable)'
                : 'Draft reply (editable)'}
            </label>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-slate-300 bg-white hover:bg-[#F5F3FF] hover:border-[#6D28D9] hover:text-[#5B21B6] text-sm font-semibold text-[#0F172A] transition-colors whitespace-nowrap cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <textarea
            id="draft-reply"
            rows={7}
            value={result.draftReply}
            onChange={(e) => onDraftChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-slate-50/50 focus:bg-white p-4 text-base leading-relaxed text-[#0F172A] focus:border-[#6D28D9] focus:ring-2 focus:ring-[#6D28D9]/20 focus:outline-none resize-y transition-colors"
          />

          {copyFallbackMessage && (
            <p className="text-sm text-amber-800 mt-2">{copyFallbackMessage}</p>
          )}

          <p className="text-sm font-medium text-slate-600 mt-3">
            AI draft. An agent must review before sending.
          </p>
        </div>
      </div>
    </section>
  );
}
