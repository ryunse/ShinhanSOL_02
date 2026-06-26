interface AlertModalProps {
  open: boolean
  message: string
  subMessage?: string
  confirmLabel?: string
  cancelLabel?: string
  onConfirm?: () => void
  onCancel?: () => void
}

export function AlertModal({
  open,
  message,
  subMessage,
  confirmLabel = '확인',
  cancelLabel = '취소',
  onConfirm,
  onCancel,
}: AlertModalProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-grey-900/40" onClick={onCancel} />
      <div className="relative w-full max-w-sm bg-surface rounded-t-2xl px-5 pt-8 pb-8 flex flex-col gap-6 shadow-base">
        <div className="text-center flex flex-col gap-2">
          <p className="text-title-4 font-semibold text-content tracking-korean">{message}</p>
          {subMessage && (
            <p className="text-body-2 text-content-subtle tracking-korean">{subMessage}</p>
          )}
        </div>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 h-14 rounded-xl border border-border text-body-1 font-semibold text-content tracking-korean"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 h-14 rounded-xl bg-primary text-body-1 font-semibold text-content-inverse tracking-korean"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
