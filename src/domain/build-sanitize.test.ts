import { describe, expect, it } from 'vitest'
import { sanitizeBuildState } from './build-sanitize'
import { DEFAULT_STYLES, DEFAULT_TOGGLES, makeDefaultBuild } from './defaults'

describe('sanitizeBuildState', () => {
  it('fills missing part style fields from the defaults', () => {
    const state = sanitizeBuildState({ rackU: 8, parts: { heroEdge: { color: '#ff0000' } } })
    expect(state.parts.heroEdge).toEqual({ ...DEFAULT_STYLES.heroEdge, color: '#ff0000' })
    expect(state.parts.widthRails).toEqual(DEFAULT_STYLES.widthRails)
  })

  it('keeps only boolean toggles', () => {
    const state = sanitizeBuildState({ toggles: { feet: false, handles: 'no' } })
    expect(state.toggles).toEqual({ ...DEFAULT_TOGGLES, feet: false })
  })

  it('drops shelves without a usable startU instead of the whole list', () => {
    const state = sanitizeBuildState({
      rackU: 6,
      shelves: [null, { id: 's1', u: 1, shelfType: 'plate-1u', startU: 2, solid: true, color: '#000', pattern: 'none' }, { id: 's2', u: 1 }],
    })
    expect(state.shelves.map((s) => s.startU)).toEqual([2])
  })

  it('returns the default build for garbage', () => {
    const def = makeDefaultBuild()
    const state = sanitizeBuildState('nope')
    expect(state.rackU).toBe(def.rackU)
    expect(state.palette).toEqual(def.palette)
    expect(state.shelves.length).toBe(def.shelves.length)
  })
})
