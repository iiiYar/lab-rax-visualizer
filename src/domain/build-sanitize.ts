import type { BuildState, Palette, PartStyle, PartType, Shelf, Toggles } from './types'
import { PALETTE_SIZE } from './types'
import { MAX_U, MIN_U, PART_TYPES, PATTERNS } from './constants'
import { makeDefaultBuild } from './defaults'
import { normalizeSegments } from './segments'
import { clampShelvesToRack } from './shelves'

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

/** Field-by-field: a style saved before a field existed keeps the default. */
function sanitizeParts(base: Record<PartType, PartStyle>, incoming: unknown): Record<PartType, PartStyle> {
  const out = { ...base }
  if (!isObject(incoming)) return out
  for (const part of PART_TYPES) {
    const inc = incoming[part]
    if (!isObject(inc)) continue
    out[part] = {
      color: typeof inc.color === 'string' ? inc.color : base[part].color,
      pattern: PATTERNS.some((p) => p.id === inc.pattern) ? (inc.pattern as PartStyle['pattern']) : base[part].pattern,
      solid: typeof inc.solid === 'boolean' ? inc.solid : base[part].solid,
      material: inc.material === 'acrylic' || inc.material === 'printed' ? inc.material : base[part].material,
    }
  }
  return out
}

function sanitizeToggles(base: Toggles, incoming: unknown): Toggles {
  const out = { ...base }
  if (!isObject(incoming)) return out
  for (const k of Object.keys(out) as (keyof Toggles)[]) {
    if (typeof incoming[k] === 'boolean') out[k] = incoming[k] as boolean
  }
  return out
}

/**
 * Drops shelves without a usable `startU` (saved before the field existed):
 * `undefined + i` gives NaN mesh positions, which can blank the whole scene.
 */
function sanitizeShelves(incoming: unknown, rackU: number): Shelf[] | null {
  if (!Array.isArray(incoming)) return null
  const shelves = incoming
    .filter((s): s is Shelf => isObject(s) && typeof s.startU === 'number' && s.startU >= 0)
    .map((s, i) => (typeof s.id === 'string' ? s : { ...s, id: `s${i + 1}` }))
  return clampShelvesToRack(shelves, rackU)
}

/**
 * Turns whatever came from localStorage, the saved-racks API, a share link, or
 * an imported file into a complete BuildState. Missing or invalid fields take
 * the current defaults, so builds saved by older versions still load.
 */
export function sanitizeBuildState(raw: unknown): BuildState {
  const base = makeDefaultBuild()
  const s = isObject(raw) ? raw : {}
  const rackU = typeof s.rackU === 'number' && Number.isFinite(s.rackU)
    ? Math.max(MIN_U, Math.min(MAX_U, Math.round(s.rackU)))
    : base.rackU
  const palette: Palette =
    Array.isArray(s.palette) && s.palette.length === PALETTE_SIZE && s.palette.every((c) => typeof c === 'string')
      ? [...(s.palette as string[])]
      : base.palette
  return {
    rackU,
    segments: normalizeSegments(rackU, s.segments),
    joinerModel: s.joinerModel === 'long' ? 'long' : 'short',
    parts: sanitizeParts(base.parts, s.parts),
    toggles: sanitizeToggles(base.toggles, s.toggles),
    shelves: sanitizeShelves(s.shelves, rackU) ?? clampShelvesToRack(base.shelves, rackU),
    palette,
  }
}
