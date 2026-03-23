/** Accept postMessage from embedded /alexbox iframe (localhost ↔ 127.0.0.1 safe). */
export function isTrustedAlexboxMessage(e: MessageEvent): boolean {
  if (e.source == null) return false
  const d = e.data as { source?: string } | null
  if (!d || typeof d !== "object" || d.source !== "alexbox") return false
  try {
    if (e.origin === window.location.origin) return true
    const o = new URL(e.origin)
    const w = new URL(window.location.href)
    if (o.protocol !== w.protocol || o.port !== w.port) return false
    if (o.hostname === w.hostname) return true
    const crossLocal =
      (o.hostname === "localhost" && w.hostname === "127.0.0.1") ||
      (o.hostname === "127.0.0.1" && w.hostname === "localhost")
    return crossLocal
  } catch {
    return false
  }
}
