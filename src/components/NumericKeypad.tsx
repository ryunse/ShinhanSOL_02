type KeyValue = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '00' | 'backspace'

interface NumericKeypadProps {
  onKey: (key: KeyValue) => void
}

const ROWS: KeyValue[][] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['00', '0', 'backspace'],
]

export function NumericKeypad({ onKey }: NumericKeypadProps) {
  return (
    <div className="flex flex-col gap-1">
      {ROWS.map((row, ri) => (
        <div key={ri} className="flex gap-1">
          {row.map(key => (
            <button
              key={key}
              onClick={() => onKey(key)}
              className="flex-1 h-12 rounded-xl bg-surface-raised flex items-center justify-center text-title-3 font-semibold text-content active:bg-surface-overlay transition-colors"
            >
              {key === 'backspace' ? (
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                  <path d="M20 4.5H9L3 11L9 17.5H20C20.6 17.5 21 17.1 21 16.5V5.5C21 4.9 20.6 4.5 20 4.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
                  <path d="M13 8L17 12M17 8L13 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                </svg>
              ) : key}
            </button>
          ))}
        </div>
      ))}
    </div>
  )
}
