export const STORAGE_PREFIX = 'site-nav:'

export function buildUrl(ip, item) {
  const port = String(item.port).trim()
  const path = String(item.path || '').trim()
  let url = `http://${ip}:${port}`
  if (!path || path === '/') return url + '/'
  return url + (path.startsWith('/') ? path : '/' + path)
}
