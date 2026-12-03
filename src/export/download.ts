/** Trigger a client-side file download for a Blob. */
export function download(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  // Revoking in the same tick can cancel the download in Safari and on slow
  // machines; the browser has started reading the blob by the next minute.
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
