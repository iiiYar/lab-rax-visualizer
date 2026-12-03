import { useEffect } from 'react'
import { PART_LABELS, PART_MATERIALS, hasMaterialChoice, isOptional } from '../../domain/constants'
import type { JoinerModel, OptionalPart, PartMaterial, PartType } from '../../domain/types'
import { JOINER_FILE, LONG_JOINER_FILE, joinerCount } from '../../domain/print-files'
import { useBuildStore } from '../../store/use-build-store'
import { PalettePicker } from '../../ui/palette-picker'
import { VisibilityToggle } from '../../ui/visibility-toggle'

// Pattern/solid controls are disabled for now: RackReal renders real STL
// parts with a flat color only, so there's no pattern preview to drive.
/** `frame`: include/exclude, viewport visibility and joiner model.
 * `style`: color and material. */
export function PartControl({ part, mode = 'frame' }: { part: PartType; mode?: 'frame' | 'style' }) {
  const style = useBuildStore((s) => s.parts[part])
  // Set when the part is clicked in the 3D view: the card highlights and
  // scrolls itself into view (see the effect below).
  const selected = useBuildStore((s) => s.selectedPartId === part)
  useEffect(() => {
    if (!selected) return
    document
      .querySelectorAll(`[id^="part-card-${part}-"]`)
      .forEach((el) => el
      .scrollIntoView({ block: 'nearest', behavior: 'smooth' }))
  }, [selected, part])
  const setPartStyle = useBuildStore((s) => s.setPartStyle)
  const palette = useBuildStore((s) => s.palette)
  const optional = isOptional(part)
  const enabled = useBuildStore((s) => (optional ? s.toggles[part as OptionalPart] : true))
  const toggle = useBuildStore((s) => s.toggle)
  const visible = useBuildStore((s) => s.visibility[part])
  const toggleVisibility = useBuildStore((s) => s.toggleVisibility)
  const segments = useBuildStore((s) => s.segments)
  const joinerModel = useBuildStore((s) => s.joinerModel)
  const setJoinerModel = useBuildStore((s) => s.setJoinerModel)
  const joiners = part === 'joiners' ? joinerCount(segments, joinerModel) : 0

  return (
    <div
      id={`part-card-${part}-${mode}`}
      className={`rounded-control border px-3 py-2 transition-colors ${
        selected ? 'border-accent/60 bg-surface-3' : 'border-line/[0.06] bg-surface-2'
      } ${enabled ? '' : 'opacity-50'}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {optional && mode === 'frame' && (
            <input
              type="checkbox"
              checked={enabled}
              onChange={() => toggle(part as OptionalPart)}
              className="size-4 accent-accent pointer-coarse:size-6"
              title={enabled ? 'Included' : 'Excluded'}
            />
          )}
          <span className="truncate text-body">{PART_LABELS[part]}</span>
        </div>
        <div className="flex items-center gap-1">
          {mode === 'frame' ? (
            <VisibilityToggle visible={visible} onToggle={() => toggleVisibility(part)} />
          ) : (
            <PalettePicker
              color={style.color}
              palette={palette}
              onSelect={(color) => setPartStyle(part, { color })}
            />
          )}
        </div>
      </div>

      {mode === 'style' && hasMaterialChoice(part) && (
        <div className="mt-2 flex items-center gap-2">
          <span className="text-meta text-fg-muted">Material</span>
          <select
            value={style.material}
            onChange={(e) => setPartStyle(part, { material: e.target.value as PartMaterial })}
            className="h-8 rounded-control border border-line/10 bg-surface-3 px-2 text-caption text-fg pointer-coarse:h-11"
          >
            {PART_MATERIALS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
          {style.material === 'acrylic' && (
            <span className="text-meta text-fg-muted">Clear, tinted by color</span>
          )}
        </div>
      )}

      {/* Post joiners ship as two different plates. The short one is the
          designer's extension-pack part this app also draws; the long one is
          the 217.7 mm brass-insert 3MF the owner supplied. Picking here changes
          the exported file and the print row — not the 3D view. */}
      {mode === 'frame' && part === 'joiners' && joiners > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-meta text-fg-muted">Model</span>
          <select
            value={joinerModel}
            onChange={(e) => setJoinerModel(e.target.value as JoinerModel)}
            className="h-8 min-w-0 max-w-full rounded-control border border-line/10 bg-surface-3 px-2 text-caption text-fg pointer-coarse:h-11"
          >
            <option value="short">Short plate, {JOINER_FILE} (39.7 mm)</option>
            <option value="long">Long plate, {LONG_JOINER_FILE} (217.7 mm)</option>
          </select>
          <span className="text-meta text-fg-muted">{joiners} needed</span>
        </div>
      )}
    </div>
  )
}
