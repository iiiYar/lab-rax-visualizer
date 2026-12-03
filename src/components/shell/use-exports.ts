import { useState } from 'react'
import { useBuildStore } from '../../store/use-build-store'
import { exportCsv } from '../../export/export-csv'
import type { BuildState } from '../../domain/types'
import { t } from '../../i18n'
import { toast } from '../../ui/feedback'

export function currentBuild(): BuildState {
  const s = useBuildStore.getState()
  return {
    rackU: s.rackU,
    segments: s.segments,
    joinerModel: s.joinerModel,
    parts: s.parts,
    toggles: s.toggles,
    shelves: s.shelves,
    palette: s.palette,
  }
}

/** The three downloads, with busy state shared by the top bar and Review step. */
export function useExports() {
  // Non-null while the STL archive is being fetched and zipped.
  const [bundle, setBundle] = useState<{ done: number; total: number } | null>(null)
  const [xlsxBusy, setXlsxBusy] = useState(false)

  const stl = async () => {
    if (bundle) return
    setBundle({ done: 0, total: 0 })
    try {
      // Loaded on demand: the exporter drags the zip writer with it.
      const { exportStlBundle } = await import('../../export/export-stl-bundle')
      await exportStlBundle(currentBuild(), (p) => setBundle({ done: p.done, total: p.total }))
    } catch (err) {
      toast(err instanceof Error ? err.message : t('exportFailed'), 'negative', 5000)
    } finally {
      setBundle(null)
    }
  }

  const xlsx = async () => {
    if (xlsxBusy) return
    setXlsxBusy(true)
    try {
      const { exportXlsx } = await import('../../export/export-xlsx')
      await exportXlsx(currentBuild())
    } catch (err) {
      toast(err instanceof Error ? err.message : t('exportFailed'), 'negative', 5000)
    } finally {
      setXlsxBusy(false)
    }
  }

  const csv = () => exportCsv(currentBuild())

  const busyLabel = bundle
    ? bundle.total > 0
      ? t('zipping', { done: bundle.done, total: bundle.total })
      : t('zippingStart')
    : xlsxBusy
      ? t('building')
      : null

  return { stl, xlsx, csv, busyLabel, stlBusy: bundle !== null, xlsxBusy }
}
