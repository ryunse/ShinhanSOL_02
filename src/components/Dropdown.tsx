import { useState } from 'react'

interface DropdownProps {
  placeholder: string
  options: string[]
  value: string
  onChange: (v: string) => void
}

export function Dropdown({ placeholder, options, value, onChange }: DropdownProps) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className={`h-14 w-full border rounded-xl px-4 flex items-center justify-between bg-surface transition-colors ${
          open ? 'border-primary' : value ? 'border-border-strong' : 'border-border'
        }`}
      >
        <span className={value ? 'text-body-1 text-content' : 'text-body-1 text-content-subtle'}>
          {value || placeholder}
        </span>
        <svg
          className={`transition-transform duration-150 text-content-subtle ${open ? 'rotate-180' : ''}`}
          width="20" height="20" viewBox="0 0 20 20" fill="none"
        >
          <path d="M5 7.5l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
      {open && (
        <div className="absolute z-10 top-full left-0 right-0 mt-1 bg-surface border border-border rounded-xl shadow-base overflow-hidden max-h-48 overflow-y-auto">
          {options.map(opt => (
            <button
              key={opt}
              className="w-full px-4 h-12 text-left text-body-2 text-content hover:bg-surface-raised"
              onClick={() => { onChange(opt); setOpen(false) }}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
