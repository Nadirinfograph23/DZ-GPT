// Resolve the client address at the Cloudflare Worker boundary.
// CF-Connecting-IP is injected by Cloudflare and takes precedence over forwarded headers.
export function getTrustedClientIp(headers) {
  const get = name => typeof headers?.get === 'function' ? headers.get(name) : headers?.[name]
  const candidate = String(get('cf-connecting-ip') || get('x-forwarded-for') || '').split(',')[0].trim()
  if (!candidate || candidate.length > 64 || !/^[0-9a-fA-F:.]+$/.test(candidate)) return '127.0.0.1'
  return candidate
}
