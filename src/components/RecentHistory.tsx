import { Trash2 } from 'lucide-react';
import type { TriagedHistoryItem } from '../types';

interface RecentHistoryProps {
  items: TriagedHistoryItem[];
  activeId: string | null;
  onSelect: (item: TriagedHistoryItem) => void;
  onClear: () => void;
}

function formatShortTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function RecentHistory({
  items,
  activeId,
  onSelect,
  onClear,
}: RecentHistoryProps) {
  return (
    <aside
      aria-label="Last five triaged emails"
      className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden lg:sticky lg:top-6"
    >
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-semibold text-[#0F172A]">
            Recent triages
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            Last {items.length} of 5 saved on this device
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 transition-colors whitespace-nowrap cursor-pointer min-h-[36px]"
            aria-label="Clear recent triages"
          >
            <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Clear
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="px-5 py-8 text-center">
          <p className="text-sm font-medium text-slate-700">
            No emails triaged yet
          </p>
          <p className="text-sm text-slate-500 mt-1 leading-relaxed">
            Your last five triaged emails will appear here so you can reopen them anytime.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {items.map((item) => {
            const isSelected = item.id === activeId;
            const needsPerson = item.result.needsPerson === 'Yes';

            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  className={`w-full text-left px-5 py-4 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#F5F3FF]'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-sm font-semibold truncate ${
                        item.result.category === 'Spam / Fake'
                          ? 'text-rose-700'
                          : 'text-[#0F172A]'
                      }`}
                    >
                      {item.result.category}
                    </span>
                    <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap shrink-0">
                      {formatShortTime(item.timestamp)}
                    </span>
                  </div>

                  <p className="text-sm text-slate-600 mt-1.5 line-clamp-2 leading-snug">
                    {item.result.summary}
                  </p>

                  <div className="flex items-center justify-between gap-2 mt-2.5 text-xs">
                    <span className="text-slate-500">
                      Urgency:{' '}
                      <span
                        className={`font-semibold ${
                          item.result.urgency === 'High'
                            ? 'text-red-700'
                            : item.result.urgency === 'Medium'
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                        }`}
                      >
                        {item.result.urgency}
                      </span>
                    </span>

                    <span
                      className={`px-2 py-0.5 rounded-full font-semibold whitespace-nowrap ${
                        needsPerson
                          ? 'bg-red-100 text-red-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      Person: {item.result.needsPerson}
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
