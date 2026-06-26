interface SegmentControlProps {
  tabs: string[]
  activeIndex: number
  onChange: (i: number) => void
}

export function SegmentControl({ tabs, activeIndex, onChange }: SegmentControlProps) {
  return (
    <div className="mx-5 flex gap-1 bg-surface-raised rounded-md p-1">
      {tabs.map((tab, i) => {
        const active = i === activeIndex
        return (
          <button
            key={tab}
            onClick={() => onChange(i)}
            className={`flex-1 py-2 px-2.5 rounded-md text-body-1 tracking-korean transition-all ${
              active
                ? 'bg-surface text-content font-semibold shadow-sm'
                : 'bg-surface-raised text-content-subtle font-normal'
            }`}
          >
            {tab}
          </button>
        )
      })}
    </div>
  )
}
