interface AccountListItemProps {
  name: string
  bank: string
  accountLast4: string
  isFavorite?: boolean
  onSelect?: () => void
  onToggleFavorite?: () => void
}

export function AccountListItem({
  name,
  bank,
  accountLast4,
  isFavorite,
  onSelect,
  onToggleFavorite,
}: AccountListItemProps) {
  return (
    <div className="flex items-center gap-2 px-5 py-4">
      <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary text-caption-2 font-semibold shrink-0">
        {bank.slice(0, 2)}
      </div>
      <button className="flex-1 min-w-0 text-left" onClick={onSelect}>
        <p className="text-body-1 font-semibold text-content truncate leading-body">{name}</p>
        <p className="text-body-2 font-normal text-content-disabled truncate leading-caption">{bank} {accountLast4}</p>
      </button>
      <button
        onClick={onToggleFavorite}
        aria-label={isFavorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}
        className="w-6 h-6 flex items-center justify-center shrink-0"
      >
        <svg
          width="20" height="20" viewBox="0 0 24 24"
          fill={isFavorite ? 'currentColor' : 'none'}
          className={isFavorite ? 'text-warning' : 'text-border-strong'}
        >
          <path
            d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
            stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  )
}
