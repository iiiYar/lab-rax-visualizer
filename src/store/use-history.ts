import { create } from 'zustand'
import type { BuildState } from '../domain/types'
import { useBuildStore } from './use-build-store'

const LIMIT = 100

function snapshot(): BuildState {
  const { rackU, segments, joinerModel, parts, toggles, shelves, palette } = useBuildStore.getState()
  return { rackU, segments, joinerModel, parts, toggles, shelves, palette }
}

interface HistoryState {
  past: BuildState[]
  future: BuildState[]
  undo: () => void
  redo: () => void
}

let applying = false
let last = snapshot()

/** Undo/redo over the build only; viewing state (selection, visibility) is not recorded. */
export const useHistory = create<HistoryState>()((set, get) => ({
  past: [],
  future: [],
  undo: () => {
    const { past, future } = get()
    const prev = past[past.length - 1]
    if (!prev) return
    applying = true
    const current = snapshot()
    useBuildStore.getState().loadBuild(prev)
    last = snapshot()
    applying = false
    set({ past: past.slice(0, -1), future: [current, ...future].slice(0, LIMIT) })
  },
  redo: () => {
    const { past, future } = get()
    const next = future[0]
    if (!next) return
    applying = true
    const current = snapshot()
    useBuildStore.getState().loadBuild(next)
    last = snapshot()
    applying = false
    set({ past: [...past, current].slice(-LIMIT), future: future.slice(1) })
  },
}))

useBuildStore.subscribe((s) => {
  if (applying) return
  const changed =
    s.rackU !== last.rackU ||
    s.segments !== last.segments ||
    s.joinerModel !== last.joinerModel ||
    s.parts !== last.parts ||
    s.toggles !== last.toggles ||
    s.shelves !== last.shelves ||
    s.palette !== last.palette
  if (!changed) return
  const prev = last
  last = snapshot()
  useHistory.setState((h) => ({ past: [...h.past, prev].slice(-LIMIT), future: [] }))
})
