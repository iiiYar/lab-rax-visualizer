import { useT } from '../../i18n'
import { STEPS, useWorkspace, type Step } from '../../store/use-workspace'
import { STEP_META } from './steps'

/** Desktop workflow rail: four numbered steps, then the saved-rack library. */
export function StepRail() {
  const t = useT()
  const step = useWorkspace((s) => s.step)
  const setStep = useWorkspace((s) => s.setStep)

  const item = (id: Step, index?: number) => {
    const { icon: Icon, label } = STEP_META[id]
    const active = step === id
    return (
      <button
        key={id}
        type="button"
        onClick={() => setStep(id)}
        aria-current={active ? 'step' : undefined}
        className={`relative flex w-full flex-col items-center gap-1 rounded-control px-1 py-2 text-meta transition-colors ${
          active ? 'bg-surface-3 text-fg' : 'text-fg-secondary hover:bg-surface-3/60 hover:text-fg'
        }`}
      >
        {active && <span aria-hidden className="absolute inset-y-2 start-0 w-0.5 rounded-full bg-accent" />}
        <Icon size={18} strokeWidth={1.5} aria-hidden />
        <span className="flex items-baseline gap-1">
          {index !== undefined && <span className="font-mono text-fg-muted">{index}</span>}
          {t(label)}
        </span>
      </button>
    )
  }

  return (
    <nav aria-label={t('steps')} className="hidden w-20 shrink-0 flex-col gap-1 border-e border-line/[0.08] bg-surface-0 p-2 md:flex">
      {STEPS.map((id, i) => item(id, i + 1))}
      <div className="my-2 border-t border-line/[0.08]" />
      {item('library')}
    </nav>
  )
}
