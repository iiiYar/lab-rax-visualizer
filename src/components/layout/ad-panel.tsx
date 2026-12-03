import { Coffee, Heart } from 'lucide-react'
import { useT } from '../../i18n'
import { CollapsibleSection } from '../../ui/collapsible-section'
import { usePersistedBoolean } from '../../ui/use-persisted-state'

/**
 * Unobtrusive support panel. Placeholder links for now — swap the hrefs for
 * your real Patreon / Buy Me a Coffee, and add affiliate / parts-store links
 * later without touching the layout.
 */
const LINKS = [
  { label: 'Buy me a coffee', href: 'https://www.buymeacoffee.com/', icon: Coffee },
  { label: 'Patreon', href: 'https://www.patreon.com/', icon: Heart },
]

interface Props {
  /** 'overlay' floats over the canvas (desktop); 'inline' sits at the bottom
   * of the controls panel (mobile sheet). */
  variant?: 'overlay' | 'inline'
}

export function AdPanel({ variant = 'overlay' }: Props) {
  const [collapsed, setCollapsed] = usePersistedBoolean('labrax.ui.supportCollapsed', false)

  const t = useT()
  const width =
    variant === 'overlay' ? (collapsed ? 'w-fit' : 'w-[clamp(180px,18vw,260px)]') : 'w-full'

  return (
    <div className={`${width} rounded-card border border-line/[0.06] bg-surface-2 p-3`}>
      <CollapsibleSection
        title={t('support')}
        collapsible
        open={!collapsed}
        onOpenChange={(open) => setCollapsed(!open)}
      >
        <div className="flex flex-col gap-1">
          {LINKS.map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 items-center gap-2 rounded-control px-3 text-body text-fg transition-colors hover:bg-surface-3 pointer-coarse:h-11"
            >
              <Icon size={16} strokeWidth={1.5} aria-hidden className="text-fg-secondary" />
              {label}
            </a>
          ))}
        </div>
        <p className="mt-2 text-meta text-fg-muted">
          Lab Rax planner is a fan-made visualizer. Parts &amp; design credit:
          the-diy-life.com.
        </p>
      </CollapsibleSection>
    </div>
  )
}
