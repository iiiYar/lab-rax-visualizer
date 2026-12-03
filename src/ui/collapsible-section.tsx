import { useId, useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'

interface Props {
  title: string
  action?: React.ReactNode
  collapsible?: boolean
  children: React.ReactNode
  /** Controlled variant, e.g. for state persisted outside this component
   * (see the support panel). Omit both to keep the section's own
   * uncontrolled state, defaulting to open. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function CollapsibleSection({ title, action, collapsible, children, open: openProp, onOpenChange }: Props) {
  const [openState, setOpenState] = useState(true)
  const open = openProp ?? openState
  const setOpen = onOpenChange ?? setOpenState
  const showChildren = !collapsible || open
  const bodyId = useId()

  return (
    <section>
      <div className="mb-2 flex min-h-8 items-center justify-between gap-2">
        {collapsible ? (
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls={bodyId}
            className="flex items-center gap-1 text-caption font-medium text-fg-secondary transition-colors hover:text-fg pointer-coarse:min-h-11"
          >
            {open ? (
              <ChevronDown size={16} strokeWidth={1.5} aria-hidden />
            ) : (
              <ChevronRight size={16} strokeWidth={1.5} aria-hidden className="icon-directional" />
            )}
            {title}
          </button>
        ) : (
          <h3 className="text-caption font-medium text-fg-secondary">{title}</h3>
        )}
        {action}
      </div>
      {showChildren && <div id={bodyId}>{children}</div>}
    </section>
  )
}
