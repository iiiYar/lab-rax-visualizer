import type { BuildState } from '../domain/types'
import { sanitizeBuildState } from '../domain/build-sanitize'

// --- base64url helpers (URL-safe, no padding) --------------------------------
function toBase64Url(str: string): string {
  const b64 = btoa(unescape(encodeURIComponent(str)))
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(b64url: string): string {
  const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/')
  return decodeURIComponent(escape(atob(b64)))
}

export function encodeBuild(state: BuildState): string {
  const compact = {
    u: state.rackU,
    // g = segment split ("grid"), j = joiner model. Short keys because this
    // whole object is base64'd into the URL.
    g: state.segments,
    j: state.joinerModel,
    p: state.parts,
    t: state.toggles,
    s: state.shelves,
    c: state.palette,
  }
  return toBase64Url(JSON.stringify(compact))
}

/** Parse & validate an encoded build; returns null if malformed. */
export function decodeBuild(param: string): BuildState | null {
  try {
    const raw = JSON.parse(fromBase64Url(param)) as {
      u?: unknown
      g?: unknown
      j?: unknown
      p?: unknown
      t?: unknown
      s?: unknown
      c?: unknown
    }
    return sanitizeBuildState({
      rackU: raw.u,
      segments: raw.g,
      joinerModel: raw.j,
      parts: raw.p,
      toggles: raw.t,
      shelves: raw.s,
      palette: raw.c,
    })
  } catch {
    return null
  }
}

export function readShareParam(): string | null {
  const params = new URLSearchParams(window.location.search)
  return params.get('b')
}

export function buildShareUrl(state: BuildState): string {
  const url = new URL(window.location.href)
  url.searchParams.set('b', encodeBuild(state))
  return url.toString()
}
