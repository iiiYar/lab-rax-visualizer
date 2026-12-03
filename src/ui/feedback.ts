import { create } from 'zustand'

export interface DialogRequest {
  id: number
  title: string
  body?: string
  confirmLabel: string
  cancelLabel?: string
  tone?: 'default' | 'danger'
  /** Shows a read-only text field (e.g. a link to copy by hand). */
  value?: string
  resolve: (ok: boolean) => void
}

export interface Toast {
  id: number
  message: string
  tone?: 'default' | 'positive' | 'negative'
}

interface FeedbackState {
  dialog: DialogRequest | null
  toasts: Toast[]
}

let nextId = 1

export const useFeedback = create<FeedbackState>()(() => ({ dialog: null, toasts: [] }))

/** Promise-based replacement for window.confirm/alert/prompt. */
export function openDialog(req: Omit<DialogRequest, 'id' | 'resolve'>): Promise<boolean> {
  return new Promise((resolve) => {
    useFeedback.setState({
      dialog: {
        ...req,
        id: nextId++,
        resolve: (ok) => {
          useFeedback.setState({ dialog: null })
          resolve(ok)
        },
      },
    })
  })
}

export function toast(message: string, tone: Toast['tone'] = 'default', ms = 2400): void {
  const id = nextId++
  useFeedback.setState((s) => ({ toasts: [...s.toasts, { id, message, tone }] }))
  setTimeout(() => useFeedback.setState((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), ms)
}
