import { FileSpreadsheet, FileArchive, FileText, TriangleAlert } from 'lucide-react'
import { useBuildStore } from '../../store/use-build-store'
import { totalPartCount } from '../../domain/parts-list'
import { segmentLabel } from '../../domain/segments'
import { DESIGN_LIMIT_NOTE, DESIGN_LIMIT_U } from '../../domain/sources'
import { useT } from '../../i18n'
import { CollapsibleSection } from '../../ui/collapsible-section'
import { useExports } from './use-exports'

export function ReviewStep() {
  const t = useT()
  const rackU = useBuildStore((s) => s.rackU)
  const segments = useBuildStore((s) => s.segments)
  const shelfCount = useBuildStore((s) => s.shelves.length)
  const count = useBuildStore((s) => totalPartCount(s))
  const exp = useExports()

  const rows: [string, string][] = [
    [t('size'), `${rackU}U`],
    ['Post segments', segmentLabel(segments)],
    [t('stepLayout'), String(shelfCount)],
    [t('parts'), String(count)],
  ]

  return (
    <>
      <CollapsibleSection title={t('summary')}>
        <dl className="divide-y divide-line/[0.06] rounded-control border border-line/[0.06] bg-surface-2">
          {rows.map(([k, v]) => (
            <div key={k} className="flex h-9 items-center justify-between px-3 text-body">
              <dt className="text-fg-secondary">{k}</dt>
              <dd className="font-mono text-fg">
                <bdi>{v}</bdi>
              </dd>
            </div>
          ))}
        </dl>
        {rackU > DESIGN_LIMIT_U && (
          <p className="mt-2 flex gap-2 text-caption text-warning">
            <TriangleAlert size={16} strokeWidth={1.5} aria-hidden className="mt-0.5 shrink-0" />
            <span>
              {t('pastLimit', { n: DESIGN_LIMIT_U })}. {DESIGN_LIMIT_NOTE}
            </span>
          </p>
        )}
      </CollapsibleSection>
      <CollapsibleSection title={t('downloads')}>
        <div className="space-y-1">
          <DownloadRow icon={<FileSpreadsheet size={16} strokeWidth={1.5} aria-hidden />} label={t('exportXlsx')} busy={exp.xlsxBusy} onClick={exp.xlsx} primary />
          <DownloadRow icon={<FileArchive size={16} strokeWidth={1.5} aria-hidden />} label={t('exportStl')} busy={exp.stlBusy} busyLabel={exp.busyLabel} onClick={exp.stl} />
          <DownloadRow icon={<FileText size={16} strokeWidth={1.5} aria-hidden />} label={t('exportCsv')} onClick={exp.csv} />
        </div>
      </CollapsibleSection>
    </>
  )
}

function DownloadRow(props: {
  icon: React.ReactNode
  label: string
  onClick: () => void
  busy?: boolean
  busyLabel?: string | null
  primary?: boolean
}) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      disabled={props.busy}
      className={`flex h-10 w-full items-center gap-3 rounded-control border px-3 text-start text-body transition-colors disabled:opacity-60 pointer-coarse:h-11 ${
        props.primary
          ? 'border-accent/40 bg-accent/10 text-fg hover:bg-accent/15'
          : 'border-line/[0.06] bg-surface-2 text-fg hover:bg-surface-3'
      }`}
    >
      <span className={props.primary ? 'text-accent' : 'text-fg-secondary'}>{props.icon}</span>
      <span className="flex-1">{props.busy && props.busyLabel ? props.busyLabel : props.label}</span>
    </button>
  )
}
