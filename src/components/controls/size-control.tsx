import { MAX_U, MIN_U } from '../../domain/constants'
import { segmentLabel, segmentOptions } from '../../domain/segments'
import { useBuildStore } from '../../store/use-build-store'

export function SizeControl() {
  const rackU = useBuildStore((s) => s.rackU)
  const segments = useBuildStore((s) => s.segments)
  const setRackU = useBuildStore((s) => s.setRackU)
  const setSegments = useBuildStore((s) => s.setSegments)

  // Rails come in 1–5U lengths, so a rack can be stacked more than one way.
  // Only splits with the fewest segments are offered (see segmentOptions):
  // anything with an extra segment means extra rails and extra joiners.
  const options = segmentOptions(rackU)
  const current = segmentLabel(segments)
  const joints = segments.length - 1

  return (
    <div className="rounded-card border border-line/10 bg-surface-2 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-body font-medium">Rack size</span>
        <span className="rounded bg-accent/20 px-2 py-0.5 text-body font-medium text-accent">
          {rackU}U
        </span>
      </div>
      <input
        type="range"
        min={MIN_U}
        max={MAX_U}
        step={1}
        value={rackU}
        onChange={(e) => setRackU(Number(e.target.value))}
        className="w-full accent-accent pointer-coarse:py-2"
      />
      <div className="mt-1 flex justify-between text-meta text-fg-muted">
        <span>{MIN_U}U</span>
        <span>{MAX_U}U</span>
      </div>

      {options.length > 1 && (
        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-meta text-fg-secondary">Post segments</span>
            <span className="text-meta text-fg-muted">
              {joints} {joints === 1 ? 'joint' : 'joints'}
            </span>
          </div>
          <div className="flex flex-wrap gap-1">
            {options.map((option) => {
              const label = segmentLabel(option)
              const active = label === current
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setSegments(option)}
                  aria-pressed={active}
                  title={`Stack the posts ${label} — ${option.length} segments`}
                  className={`rounded px-2 py-1 text-caption tabular-nums ring-1 transition-colors ${
                    active
                      ? 'bg-accent/25 text-accent ring-accent/40'
                      : 'bg-surface-3 text-fg-secondary ring-line/10 hover:text-fg'
                  }`}
                >
                  {label}
                </button>
              )
            })}
          </div>
          <p className="mt-1 text-meta leading-snug text-fg-muted">
            Each split prints different rail lengths — pick one, then export.
          </p>
        </div>
      )}
    </div>
  )
}
