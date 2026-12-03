import type { BuildState } from './types'
import { sanitizeBuildState } from './build-sanitize'
import { mergeBuilds } from '../../server/builds-merge.mjs'

const STORAGE_KEY = 'lab-rax-saved-builds'
const DIRTY_KEY = 'lab-rax-saved-builds-dirty'
const SYNCED_KEY = 'lab-rax-saved-builds-synced'
/** `{ id: deletedAt }` for deletes the server has not confirmed yet. */
const DELETED_KEY = 'lab-rax-saved-builds-deleted'

/**
 * Relative to the page, so it works both at the site root and under a
 * sub-path. The Docker image serves this endpoint from a JSON file in the
 * /data volume; static hosting simply 404s and we stay local-only.
 */
const API_URL = 'api/builds'

export interface SavedBuild {
  id: string
  name: string
  state: BuildState
  savedAt: number
  /** Last rename; the merge keeps whichever copy changed last. */
  updatedAt?: number
}

export type SyncMode = 'server' | 'local'

function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

/** Validate and normalise whatever came from localStorage or the API. */
function parseBuildList(parsed: unknown): SavedBuild[] {
  const list = Array.isArray(parsed)
    ? parsed
    : Array.isArray((parsed as { builds?: unknown })?.builds)
      ? ((parsed as { builds: unknown[] }).builds)
      : null
  if (!list) return []
  const out: SavedBuild[] = []
  for (const item of list) {
    if (!item || typeof item !== 'object') continue
    const b = item as Partial<SavedBuild>
    if (typeof b.id !== 'string' || typeof b.name !== 'string') continue
    if (!b.state || typeof b.state !== 'object') continue
    out.push({
      id: b.id,
      name: b.name,
      state: sanitizeBuildState(b.state),
      savedAt: typeof b.savedAt === 'number' ? b.savedAt : Date.now(),
      ...(typeof b.updatedAt === 'number' ? { updatedAt: b.updatedAt } : {}),
    })
  }
  return out
}

function readAll(): SavedBuild[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return parseBuildList(JSON.parse(raw) as unknown)
  } catch {
    return []
  }
}

function writeAll(list: SavedBuild[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch {
    /* quota / private mode — ignore */
  }
}

/* ------------------------------------------------------- server sync ---- */

function readDeleted(): Record<string, number> {
  try {
    const parsed = JSON.parse(localStorage.getItem(DELETED_KEY) ?? '{}') as unknown
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, number>) : {}
  } catch {
    return {}
  }
}

function writeDeleted(map: Record<string, number>): void {
  try {
    if (Object.keys(map).length === 0) localStorage.removeItem(DELETED_KEY)
    else localStorage.setItem(DELETED_KEY, JSON.stringify(map))
  } catch {
    /* ignore */
  }
}

function markDirty(): void {
  try {
    localStorage.setItem(DIRTY_KEY, '1')
  } catch {
    /* ignore */
  }
}

function clearDirty(): void {
  try {
    localStorage.removeItem(DIRTY_KEY)
  } catch {
    /* ignore */
  }
}

function isDirty(): boolean {
  try {
    return localStorage.getItem(DIRTY_KEY) === '1'
  } catch {
    return false
  }
}

function markSynced(): void {
  try {
    localStorage.setItem(SYNCED_KEY, '1')
  } catch {
    /* ignore */
  }
}

function hasSynced(): boolean {
  try {
    return localStorage.getItem(SYNCED_KEY) === '1'
  } catch {
    return false
  }
}

/**
 * Sends the local list and pending deletes; the server merges them with what
 * other devices sent and answers the merged list. False when offline/static.
 */
async function pushAll(): Promise<boolean> {
  try {
    const sentDeleted = readDeleted()
    const res = await fetch(API_URL, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ builds: readAll(), deleted: sentDeleted }),
    })
    if (!res.ok) return false
    const remote = parseBuildList(await res.json())
    // Deletes the server now knows about need not be sent again.
    const pending = readDeleted()
    for (const [id, ts] of Object.entries(sentDeleted)) if (pending[id] === ts) delete pending[id]
    writeDeleted(pending)
    // Keep anything changed locally while the request was in flight.
    writeAll(mergeBuilds({ builds: remote }, readAll(), pending).builds)
    if (!pushTimer) clearDirty()
    markSynced()
    return true
  } catch {
    return false
  }
}

let pushTimer: ReturnType<typeof setTimeout> | undefined

/** Persist locally right away, then sync to the server (debounced). */
function commit(list: SavedBuild[]): void {
  writeAll(list)
  markDirty()
  if (pushTimer) clearTimeout(pushTimer)
  pushTimer = setTimeout(() => {
    pushTimer = undefined
    void pushAll()
  }, 400)
}

/**
 * Reconcile local storage with the server:
 * - unsynced local edits are pushed first and merged with the server's list;
 * - otherwise the server list wins, so deletes made on another device stick;
 * - on the very first run the local list is uploaded.
 * Returns 'local' when no API is reachable (static hosting or offline), in
 * which case the browser's localStorage remains the source of truth.
 */
export async function syncSavedBuilds(): Promise<SyncMode> {
  try {
    if (isDirty()) return (await pushAll()) ? 'server' : 'local'

    const res = await fetch(API_URL, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    })
    if (!res.ok) return 'local'
    const remote = parseBuildList(await res.json())
    const local = readAll()

    // First run against this server: seed it with what this browser has.
    if (remote.length === 0 && !hasSynced() && local.length > 0) {
      return (await pushAll()) ? 'server' : 'local'
    }

    writeAll(remote)
    markSynced()
    return 'server'
  } catch {
    return 'local'
  }
}

export function listSavedBuilds(): SavedBuild[] {
  return readAll().sort((a, b) => b.savedAt - a.savedAt)
}

export function saveCurrentBuild(name: string, state: BuildState): SavedBuild {
  const list = readAll()
  const entry: SavedBuild = { id: newId(), name: name.trim() || 'Untitled rack', state, savedAt: Date.now() }
  list.unshift(entry)
  commit(list)
  return entry
}

export function overwriteSavedBuild(id: string, state: BuildState): void {
  const list = readAll()
  const idx = list.findIndex((b) => b.id === id)
  if (idx < 0) return
  list[idx] = { ...list[idx], state, savedAt: Date.now() }
  commit(list)
}

export function renameSavedBuild(id: string, name: string): void {
  const list = readAll()
  const idx = list.findIndex((b) => b.id === id)
  if (idx < 0) return
  list[idx] = { ...list[idx], name: name.trim() || list[idx].name, updatedAt: Date.now() }
  commit(list)
}

export function deleteSavedBuild(id: string): void {
  writeDeleted({ ...readDeleted(), [id]: Date.now() })
  commit(readAll().filter((b) => b.id !== id))
}

export function exportAllSaved(): string {
  return JSON.stringify(readAll(), null, 2)
}

export function importSavedBuilds(jsonText: string): number {
  let parsed: unknown
  try {
    parsed = JSON.parse(jsonText)
  } catch {
    return 0
  }
  if (!Array.isArray(parsed)) return 0
  const existing = readAll()
  const ids = new Set(existing.map((b) => b.id))
  let added = 0
  for (const item of parsed) {
    if (!item || typeof item !== 'object') continue
    const b = item as Partial<SavedBuild>
    if (typeof b.name !== 'string' || !b.state) continue
    const id = typeof b.id === 'string' && !ids.has(b.id) ? b.id : newId()
    ids.add(id)
    existing.unshift({
      id,
      name: b.name,
      state: (b.state as BuildState),
      savedAt: typeof b.savedAt === 'number' ? b.savedAt : Date.now(),
    })
    added++
  }
  // normalize states on import
  const normalized = parseBuildList(existing)
  commit(normalized)
  return added
}
