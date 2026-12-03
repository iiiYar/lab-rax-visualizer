import { useT } from '../../i18n'
import { useWorkspace } from '../../store/use-workspace'
import { StepContent } from './step-content'
import { STEP_META } from './steps'

/** Desktop panel next to the rail: title, one-line purpose, the step's controls. */
export function StepPanel() {
  const t = useT()
  const step = useWorkspace((s) => s.step)
  const meta = STEP_META[step]

  return (
    <aside className="hidden min-h-0 w-[clamp(288px,24vw,340px)] shrink-0 flex-col border-e border-line/[0.08] bg-surface-1 md:flex">
      <div className="border-b border-line/[0.08] px-4 py-3">
        <h2 className="text-title font-medium">{t(meta.label)}</h2>
        <p className="text-caption text-fg-muted">{t(meta.hint)}</p>
      </div>
      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto p-4">
        <StepContent step={step} />
      </div>
    </aside>
  )
}
