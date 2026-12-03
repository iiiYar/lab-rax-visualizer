import { useEffect, useRef } from 'react'
import { useT } from '../i18n'
import { useFeedback } from './feedback'
import { Button } from './button'

/** Renders the active dialog and toasts. Mounted once in App. */
export function FeedbackHost() {
  const dialog = useFeedback((s) => s.dialog)
  const toasts = useFeedback((s) => s.toasts)
  const ref = useRef<HTMLDialogElement>(null)
  const t = useT()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (dialog && !el.open) el.showModal()
    if (!dialog && el.open) el.close()
  }, [dialog])

  return (
    <>
      <dialog
        ref={ref}
        onCancel={(e) => {
          e.preventDefault()
          dialog?.resolve(false)
        }}
        aria-labelledby="feedback-title"
        className="w-[min(92vw,420px)] rounded-panel border border-line/10 bg-surface-2 p-0 text-fg backdrop:bg-black/60"
      >
        {dialog && (
          <form
            method="dialog"
            className="flex flex-col gap-4 p-5"
            onSubmit={(e) => {
              e.preventDefault()
              dialog.resolve(true)
            }}
          >
            <h2 id="feedback-title" className="text-title font-medium">
              {dialog.title}
            </h2>
            {dialog.body && <p className="text-body text-fg-secondary">{dialog.body}</p>}
            {dialog.value !== undefined && (
              <input
                readOnly
                dir="ltr"
                value={dialog.value}
                onFocus={(e) => e.currentTarget.select()}
                autoFocus
                className="h-9 w-full rounded-control border border-line/10 bg-surface-3 px-3 font-mono text-meta text-fg"
              />
            )}
            <div className="flex justify-end gap-2">
              {dialog.cancelLabel !== undefined && (
                <Button type="button" variant="secondary" onClick={() => dialog.resolve(false)}>
                  {dialog.cancelLabel || t('cancel')}
                </Button>
              )}
              <Button type="submit" variant={dialog.tone === 'danger' ? 'danger' : 'primary'} autoFocus={dialog.value === undefined}>
                {dialog.confirmLabel}
              </Button>
            </div>
          </form>
        )}
      </dialog>
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex flex-col items-center gap-2 px-4 md:bottom-6"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`rounded-control border border-line/10 bg-surface-3 px-4 py-2 text-body shadow-lg ${
              toast.tone === 'negative' ? 'text-negative' : toast.tone === 'positive' ? 'text-positive' : 'text-fg'
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </>
  )
}
