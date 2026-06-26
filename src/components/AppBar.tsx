interface AppBarProps {
  title: string
  onBack?: () => void
  onHelp?: () => void
  onHome?: () => void
}

export function AppBar({ title, onBack, onHelp, onHome }: AppBarProps) {
  return (
    <div className="flex items-center h-12 px-2 bg-surface border-b border-border shrink-0">
      <button
        onClick={onBack}
        aria-label="뒤로"
        className="w-10 h-10 flex items-center justify-center text-content"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
      <span className="flex-1 text-appbar font-medium font-brand text-content tracking-korean">
        {title}
      </span>
      <div className="flex">
        <button
          onClick={onHelp}
          aria-label="도움말"
          className="w-10 h-10 flex items-center justify-center text-content"
        >
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <circle cx="11" cy="11" r="9.5" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M11 16v-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="11" cy="7.5" r="0.75" fill="currentColor"/>
          </svg>
        </button>
        <button
          onClick={onHome}
          aria-label="홈"
          className="w-10 h-10 flex items-center justify-center text-content"
        >
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <path d="M3 9.5L11 3l8 6.5V19a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
            <path d="M8 20v-8h6v8" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
    </div>
  )
}
