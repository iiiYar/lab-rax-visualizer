import { useState } from 'react'
import { Download, Languages, Link2, Redo2, TriangleAlert, Undo2 } from 'lucide-react'
import { useBuildStore } from '../../store/use-build-store'
import { useHistory } from '../../store/use-history'
import { totalPartCount } from '../../domain/parts-list'
import { DESIGN_LIMIT_NOTE, DESIGN_LIMIT_U } from '../../domain/sources'
import { buildShareUrl } from '../../share/url-state'
import { useLocale, useT } from '../../i18n'
import { Button, IconButton } from '../../ui/button'
import { Menu } from '../../ui/menu'
import { openDialog, toast } from '../../ui/feedback'
import { useMediaQuery } from '../../ui/use-media-query'
import { currentBuild, useExports } from './use-exports'

export function TopBar() {
  const t = useT()
  const locale = useLocale((s) => s.locale)
  const setLocale = useLocale((s) => s.setLocale)
  const canUndo = useHistory((s) => s.past.length > 0)
  const canRedo = useHistory((s) => s.future.length > 0)
  const undo = useHistory((s) => s.undo)
  const redo = useHistory((s) => s.redo)
  const rackU = useBuildStore((s) => s.rackU)
  const count = useBuildStore((s) => totalPartCount(s))
  const exp = useExports()
  const [shared, setShared] = useState(false)
  const narrow = useMediaQuery('(max-width: 639px)')

  const onShare = async () => {
    const url = buildShareUrl(currentBuild())
    try {
      await navigator.clipboard.writeText(url)
      setShared(true)
      toast(t('linkCopied'), 'positive')
      setTimeout(() => setShared(false), 1800)
    } catch {
      void openDialog({ title: t('copyLinkPrompt'), value: url, confirmLabel: t('close') })
    }
  }

  return (
    <header className="relative z-20 flex h-14 items-center gap-3 border-b border-line/[0.08] bg-surface-0 px-3 md:px-4">
      <div className="flex min-w-0 items-center gap-3">
        <RackMark />
        <div className="min-w-0">
          <h1 className="truncate text-body font-medium">{t('appName')}</h1>
          <p className="hidden truncate text-meta text-fg-muted sm:block">{t('appTagline')}</p>
        </div>
      </div>

      <div className="ms-2 hidden items-center gap-4 border-s border-line/[0.08] ps-4 text-caption text-fg-secondary lg:flex">
        <span className="font-mono text-fg">
          <bdi>{t('rackSize', { n: rackU })}</bdi>
        </span>
        <span>
          <bdi>{t('partCount', { n: count })}</bdi>
        </span>
        {rackU > DESIGN_LIMIT_U && (
          <span title={DESIGN_LIMIT_NOTE} className="flex items-center gap-1 text-warning">
            <TriangleAlert size={16} strokeWidth={1.5} aria-hidden />
            {t('pastLimit', { n: DESIGN_LIMIT_U })}
          </span>
        )}
      </div>

      <div className="ms-auto flex items-center gap-1">
        <IconButton label={t('undo')} onClick={undo} disabled={!canUndo} className="hidden sm:inline-grid">
          <Undo2 size={16} strokeWidth={1.5} aria-hidden className="icon-directional" />
        </IconButton>
        <IconButton label={t('redo')} onClick={redo} disabled={!canRedo} className="hidden sm:inline-grid">
          <Redo2 size={16} strokeWidth={1.5} aria-hidden className="icon-directional" />
        </IconButton>
        <Button
          variant="ghost"
          size="sm"
          lang={locale === 'ar' ? 'en' : 'ar'}
          onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}
          icon={<Languages size={16} strokeWidth={1.5} aria-hidden />}
          className="hidden sm:inline-flex"
        >
          {t('switchLanguage')}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={onShare}
          icon={<Link2 size={16} strokeWidth={1.5} aria-hidden />}
          className="hidden sm:inline-flex"
        >
          {shared ? t('linkCopied') : t('share')}
        </Button>
        <Menu
          label={t('export')}
          trigger={
            <>
              <Download size={16} strokeWidth={1.5} aria-hidden />
              <span className="hidden sm:inline">{exp.busyLabel ?? t('export')}</span>
            </>
          }
          triggerClassName="inline-flex h-8 items-center gap-2 rounded-control bg-accent px-3 text-caption font-medium text-accent-fg transition-colors hover:bg-accent/90 pointer-coarse:h-11"
          items={[
            { id: 'xlsx', label: t('exportXlsx'), onSelect: exp.xlsx, emphasis: true },
            { id: 'stl', label: t('exportStl'), onSelect: exp.stl },
            { id: 'csv', label: t('exportCsv'), onSelect: exp.csv },
            { id: 'share', label: t('share'), onSelect: onShare },
            { id: 'undo', label: t('undo'), onSelect: undo },
            { id: 'lang', label: t('switchLanguage'), onSelect: () => setLocale(locale === 'ar' ? 'en' : 'ar') },
          ].filter((i) => narrow || !['share', 'undo', 'lang'].includes(i.id))}
        />
      </div>
    </header>
  )
}

/** Brand mark: a rack front with U rails. */
function RackMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden className="shrink-0 text-accent">
      <rect x="5" y="3" width="18" height="22" rx="3" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M9 9h10M9 14h10M9 19h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}
