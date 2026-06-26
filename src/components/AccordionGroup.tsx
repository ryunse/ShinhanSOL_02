export interface AccountItem {
  name: string
  bank: string
  accountLast4: string
  nickname?: string
}

interface AccordionGroupProps {
  title: string
  items: AccountItem[]
  expanded: boolean
  onToggle: () => void
  onSelectItem?: (item: AccountItem) => void
}

export function AccordionGroup({ title, items, expanded, onToggle, onSelectItem }: AccordionGroupProps) {
  return (
    <div>
      {/* 아코디언 헤더 */}
      <div className="relative">
        <button
          onClick={onToggle}
          aria-expanded={expanded}
          className="w-full flex items-center gap-2 px-5 py-4 text-left"
        >
          <span className="flex-1 text-body-1 font-semibold text-content tracking-korean">
            {title}{' '}
            <span className="text-primary">{items.length}</span>
          </span>
          <svg
            className={`transition-transform duration-150 text-content shrink-0 ${expanded ? 'rotate-180' : ''}`}
            width="12" height="12" viewBox="0 0 12 12" fill="none"
          >
            <path d="M2 4.5l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <div className="absolute bottom-0 left-5 right-5 h-px bg-border" />
      </div>

      {/* 확장 항목 - 카드 스타일 */}
      {expanded && (
        <div className="flex flex-col gap-3 px-5 py-3">
          {items.map((item, i) => (
            <button
              key={i}
              onClick={() => onSelectItem?.(item)}
              className="border border-border rounded-xl p-4 flex gap-2 items-start w-full text-left"
            >
              <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary text-caption-2 font-semibold shrink-0 mt-1">
                {item.bank.slice(0, 2)}
              </div>
              <div className="flex flex-col gap-2 flex-1 min-w-0">
                <div>
                  <p className="text-body-1 font-semibold text-content tracking-korean">{item.name}</p>
                  <p className="text-body-2 font-normal text-content-disabled tracking-korean">
                    {item.bank} {item.accountLast4}
                  </p>
                </div>
                {item.nickname && (
                  <p className="text-caption-1 text-content-subtle tracking-korean">{item.nickname}</p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
