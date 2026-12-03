import { MoreHorizontal } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'

export interface MenuItem {
  id: string
  label: string
  onSelect: () => void
  emphasis?: boolean
}

interface Props {
  items: MenuItem[]
  label?: string
  /** Replaces the default three-dot trigger content. */
  trigger?: React.ReactNode
  triggerClassName?: string
}

/** Generic overflow-menu primitive: a trigger button opening a `role="menu"` panel. */
export function Menu({ items, label = 'More actions', trigger, triggerClassName }: Props) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])
  const panelId = useId()

  useEffect(() => {
    if (open) itemRefs.current[0]?.focus()
  }, [open])

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node
      // trigger handles its own toggle via onClick — closing here too would
      // cause pointerdown-close then click-reopen
      if (triggerRef.current?.contains(target)) return
      if (panelRef.current?.contains(target)) return
      setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  const focusIndex = (i: number) => {
    const n = items.length
    itemRefs.current[((i % n) + n) % n]?.focus()
  }

  const onPanelKeyDown = (e: React.KeyboardEvent) => {
    const current = itemRefs.current.findIndex((el) => el === document.activeElement)
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      focusIndex(current + 1)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      focusIndex(current - 1)
    } else if (e.key === 'Home') {
      e.preventDefault()
      focusIndex(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      focusIndex(items.length - 1)
    } else if (e.key === 'Escape') {
      e.preventDefault()
      setOpen(false)
      triggerRef.current?.focus()
    } else if (e.key === 'Tab') {
      setOpen(false)
    }
  }

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={label}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            setOpen(true)
          }
        }}
        className={
          triggerClassName ??
          'grid size-11 place-items-center rounded-control text-fg-secondary transition-colors hover:bg-surface-3 hover:text-fg'
        }
      >
        {trigger ?? <MoreHorizontal size={18} strokeWidth={1.5} aria-hidden />}
      </button>
      {open && (
        <div
          ref={panelRef}
          id={panelId}
          role="menu"
          aria-label={label}
          onKeyDown={onPanelKeyDown}
          className="absolute end-0 top-full z-50 mt-1 min-w-48 rounded-card border border-line/10 bg-surface-2 p-1 shadow-xl"
        >
          {items.map((item, i) => (
            <button
              key={item.id}
              ref={(el) => {
                itemRefs.current[i] = el
              }}
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={() => {
                item.onSelect()
                setOpen(false)
                triggerRef.current?.focus()
              }}
              className={`block h-9 w-full rounded-control px-3 text-start text-body transition-colors hover:bg-surface-3 pointer-coarse:h-11 ${
                item.emphasis ? 'text-accent' : 'text-fg'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
