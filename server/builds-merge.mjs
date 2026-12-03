/**
 * Merge rules for saved racks, shared by the server and the browser.
 *
 * Each client sends its own list plus the ids it deleted (tombstones). A build
 * replaces the stored copy only when it is at least as new; a tombstone removes
 * any copy that is not newer than the delete. So two devices editing at once
 * keep both sets of changes instead of the last upload wiping the other.
 */

/** Tombstones older than this are dropped; no client stays offline that long. */
const TOMBSTONE_TTL_MS = 180 * 24 * 60 * 60 * 1000

/** When the build last changed: rename sets updatedAt, overwrite sets savedAt. */
export function buildStamp(build) {
  const updated = typeof build.updatedAt === 'number' ? build.updatedAt : 0
  const saved = typeof build.savedAt === 'number' ? build.savedAt : 0
  return Math.max(updated, saved)
}

/** Keeps only `{ id: timestamp }` entries with a short string id and a finite number. */
export function sanitizeDeleted(value) {
  const out = {}
  if (!value || typeof value !== 'object' || Array.isArray(value)) return out
  for (const [id, ts] of Object.entries(value).slice(0, 5000)) {
    if (id.length <= 128 && typeof ts === 'number' && Number.isFinite(ts)) out[id] = ts
  }
  return out
}

/**
 * @param {{ builds: object[], deleted?: Record<string, number> }} current
 * @param {object[]} incoming
 * @param {Record<string, number>} [incomingDeleted]
 * @param {number} [now]
 * @returns {{ builds: object[], deleted: Record<string, number> }}
 */
export function mergeBuilds(current, incoming, incomingDeleted = {}, now = Date.now()) {
  const deleted = { ...(current.deleted ?? {}) }
  for (const [id, ts] of Object.entries(incomingDeleted)) {
    deleted[id] = Math.max(deleted[id] ?? 0, ts)
  }
  for (const [id, ts] of Object.entries(deleted)) {
    if (now - ts > TOMBSTONE_TTL_MS) delete deleted[id]
  }

  const byId = new Map(current.builds.map((b) => [b.id, b]))
  for (const build of incoming) {
    const existing = byId.get(build.id)
    if (!existing || buildStamp(build) >= buildStamp(existing)) byId.set(build.id, build)
  }

  const builds = [...byId.values()]
    .filter((b) => !(b.id in deleted && deleted[b.id] >= buildStamp(b)))
    .sort((a, b) => (b.savedAt ?? 0) - (a.savedAt ?? 0))
  return { builds, deleted }
}
