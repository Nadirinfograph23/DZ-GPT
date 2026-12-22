const memoryCache = new Map<string, unknown>()
const PREFIX = 'dz-hadith-cache:v1:'
const TTL = 6 * 60 * 60 * 1000

export async function cachedJson<T>(key: string, url: string): Promise<T> {
  if (memoryCache.has(key)) return memoryCache.get(key) as T
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw) {
      const saved = JSON.parse(raw) as { expires: number; value: T }
      if (saved.expires > Date.now()) {
        memoryCache.set(key, saved.value)
        return saved.value
      }
      localStorage.removeItem(PREFIX + key)
    }
  } catch { /* storage may be disabled or full */ }
  const response = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(`تعذر تحميل البيانات (HTTP ${response.status})`)
  const value = await response.json() as T
  memoryCache.set(key, value)
  try { localStorage.setItem(PREFIX + key, JSON.stringify({ expires: Date.now() + TTL, value })) } catch { /* memory cache remains available */ }
  return value
}
