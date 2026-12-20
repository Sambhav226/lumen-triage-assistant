interface HeaderProps {
  onNewEmail: () => void;
  canReset: boolean;
}

export function Header({ onNewEmail, canReset }: HeaderProps) {
  return (
    <header className="bg-[#0F172A] text-white border-b border-white/10">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <svg
            aria-hidden="true"
            viewBox="0 0 32 32"
            className="w-8 h-8 shrink-0"
            fill="none"
          >
            <rect width="32" height="32" rx="8" fill="#6D28D9" />
            <path
              d="M9 10h4.2v9.8H23V23H9V10Z"
              fill="#FFFFFF"
            />
            <path
              d="M17.5 10H23v5.5L17.5 10Z"
              fill="#DDD6FE"
            />
          </svg>
          <span className="font-display text-lg font-semibold tracking-tight text-white whitespace-nowrap truncate">
            Lumen Triage Assistant
          </span>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <span className="hidden sm:inline text-sm text-slate-300 whitespace-nowrap">
            Lumen Logistics
          </span>
          {canReset && (
            <button
              type="button"
              onClick={onNewEmail}
              className="px-3.5 py-2 text-sm font-medium text-white bg-white/10 hover:bg-white/20 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              New email
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
