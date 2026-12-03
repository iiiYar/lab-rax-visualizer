export interface MergeableBuild {
  id: string
  savedAt?: number
  updatedAt?: number
}

export function buildStamp(build: MergeableBuild): number
export function sanitizeDeleted(value: unknown): Record<string, number>
export function mergeBuilds<T extends MergeableBuild>(
  current: { builds: T[]; deleted?: Record<string, number> },
  incoming: T[],
  incomingDeleted?: Record<string, number>,
  now?: number,
): { builds: T[]; deleted: Record<string, number> }
