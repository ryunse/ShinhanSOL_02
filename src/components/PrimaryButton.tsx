interface PrimaryButtonProps {
  label: string
  onClick?: () => void
  disabled?: boolean
}

export function PrimaryButton({ label, onClick, disabled }: PrimaryButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full h-14 rounded-md text-title-2 font-semibold tracking-korean transition-colors ${
        disabled
          ? 'bg-surface-overlay text-content-disabled cursor-not-allowed'
          : 'bg-primary text-content-inverse active:bg-primary-hover'
      }`}
    >
      {label}
    </button>
  )
}
