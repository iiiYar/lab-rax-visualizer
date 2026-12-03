import { describe, expect, it } from 'vitest'
import { mergeBuilds, sanitizeDeleted } from './builds-merge.mjs'

const NOW = 1_800_000_000_000
const b = (id, savedAt, extra = {}) => ({ id, name: id, state: {}, savedAt: NOW - 1000 + savedAt, ...extra })

describe('mergeBuilds', () => {
  it('keeps builds added on two devices instead of letting the last upload win', () => {
    const server = { builds: [b('a', 1)], deleted: {} }
    const afterA = mergeBuilds(server, [b('a', 1), b('fromA', 2)], {}, NOW)
    const afterB = mergeBuilds(afterA, [b('a', 1), b('fromB', 3)], {}, NOW)
    expect(afterB.builds.map((x) => x.id).sort()).toEqual(['a', 'fromA', 'fromB'])
  })

  it('takes the newer copy of the same build', () => {
    const server = { builds: [b('a', 5, { name: 'new' })] }
    const merged = mergeBuilds(server, [b('a', 1, { name: 'old' })], {}, NOW)
    expect(merged.builds[0].name).toBe('new')
    const renamed = mergeBuilds(server, [b('a', 5, { name: 'renamed', updatedAt: NOW })], {}, NOW)
    expect(renamed.builds[0].name).toBe('renamed')
  })

  it('applies a delete, and a stale device cannot bring the build back', () => {
    const server = { builds: [b('a', 1), b('b', 1)] }
    const afterDelete = mergeBuilds(server, [b('b', 1)], { a: NOW - 500 }, NOW)
    expect(afterDelete.builds.map((x) => x.id)).toEqual(['b'])
    const stale = mergeBuilds(afterDelete, [b('a', 1), b('b', 1)], {}, NOW)
    expect(stale.builds.map((x) => x.id)).toEqual(['b'])
  })

  it('drops tombstones older than the TTL', () => {
    const merged = mergeBuilds({ builds: [], deleted: { old: 1, recent: NOW - 1000 } }, [], {}, NOW)
    expect(Object.keys(merged.deleted)).toEqual(['recent'])
  })
})

describe('sanitizeDeleted', () => {
  it('keeps only id -> finite number entries', () => {
    expect(sanitizeDeleted({ a: 1, b: 'x', c: Infinity })).toEqual({ a: 1 })
    expect(sanitizeDeleted([1, 2])).toEqual({})
    expect(sanitizeDeleted(null)).toEqual({})
  })
})
