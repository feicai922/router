export async function probeService(url, { fetchFn = fetch, timeoutMs = 3500 } = {}) {
  if (!url) return 'pending'

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)

  try {
    await fetchFn(url, { mode: 'no-cors', cache: 'no-store', signal: controller.signal })
    return 'online'
  } catch {
    return 'offline'
  } finally {
    clearTimeout(timeout)
  }
}
