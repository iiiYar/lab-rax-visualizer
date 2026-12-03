import { useT } from '../../i18n'
import { useCoarsePointer } from '../../ui/use-coarse-pointer'

export function ViewportHint({ className }: { className?: string }) {
  const coarse = useCoarsePointer()
  const t = useT()

  return (
    <div className={`pointer-events-none rounded-tag bg-surface-0/70 px-2 py-1 text-meta text-fg-muted ${className ?? ''}`}>
      {coarse ? t('viewHintTouch') : t('viewHintMouse')}
    </div>
  )
}
