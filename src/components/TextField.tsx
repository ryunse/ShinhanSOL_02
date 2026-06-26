import { useState } from 'react'

interface TextFieldProps {
  label: string
  value: string
  onChange: (v: string) => void
  error?: string
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode']
  onBlur?: () => void
}

export function TextField({ label, value, onChange, error, inputMode, onBlur }: TextFieldProps) {
  const [focused, setFocused] = useState(false)
  const raised = focused || value.length > 0
  const showClear = focused && value.length > 0

  return (
    <div>
    <div
      className={`relative h-14 border rounded-xl bg-surface transition-colors ${
        error ? 'border-error' : focused ? 'border-primary' : 'border-border'
      }`}
    >
      <span
        className={`absolute left-4 pointer-events-none transition-all duration-150 ${
          raised
            ? 'top-2 text-caption-1 text-primary'
            : 'top-1/2 -translate-y-1/2 text-body-1 text-content-subtle'
        }`}
      >
        {label}
      </span>
      <input
        inputMode={inputMode}
        className="absolute bottom-2 left-4 right-12 bg-transparent outline-none text-body-1 text-content tracking-korean"
        value={value}
        onChange={e => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => { setFocused(false); onBlur?.() }}
      />
      {showClear && (
        <button
          onMouseDown={e => { e.preventDefault(); onChange('') }}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center text-content-disabled"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <circle cx="10" cy="10" r="9" fill="currentColor" fillOpacity="0.15"/>
            <path d="M13 7l-6 6M7 7l6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      )}
    </div>
    {error && (
      <p className="mt-1.5 px-1 text-caption-1 text-error tracking-korean">{error}</p>
    )}
    </div>
  )
}
