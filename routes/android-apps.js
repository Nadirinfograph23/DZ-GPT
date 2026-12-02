import { Router } from 'express'
import { Readable } from 'node:stream'
import { getOrionAppForDownload, isAllowedDownloadHost, isAllowedDownloadUrl, searchOrionApps } from '../lib/skills/orion-android-app-skill.js'

export function createAndroidAppsRouter() {
  const router = Router()

  router.get('/search', async (req, res) => {
    const query = String(req.query.q || '').trim().slice(0, 240)
    if (!query) return res.status(400).json({ ok: false, error: 'اكتب اسم التطبيق أو صف وظيفته.' })
    try {
      const result = await searchOrionApps(query, 8)
      return res.json({ ok: true, ...result })
    } catch (error) {
      console.error('[OrionAndroidApps:search]', error.message)
      return res.status(502).json({ ok: false, error: error.message || 'تعذر البحث في Orion Store.' })
    }
  })

  router.get('/download/:id', async (req, res) => {
    try {
      const result = await getOrionAppForDownload(req.params.id)
      if (!result) return res.status(404).json({ ok: false, error: 'لا يتوفر ملف APK مباشر لهذا التطبيق في Orion Store حالياً.' })
      const url = result.asset.url
      if (!isAllowedDownloadUrl(url)) return res.status(400).json({ ok: false, error: 'مصدر التحميل غير مسموح.' })

      const upstream = await fetch(url, {
        redirect: 'follow',
        headers: { 'User-Agent': 'DZ-Agent-Orion-App-Finder/1.0', Accept: 'application/octet-stream,*/*' },
        signal: AbortSignal.timeout(12 * 60 * 1000),
      })
      if (!upstream.ok || !upstream.body) {
        return res.status(502).json({ ok: false, error: 'فشل جلب ملف التطبيق من المصدر.' })
      }
      // Signed release CDN URLs may omit the APK extension after redirect; validate only the host here.
      if (!isAllowedDownloadHost(upstream.url)) {
        await upstream.body.cancel().catch(() => {})
        return res.status(502).json({ ok: false, error: 'أعاد المصدر رابطاً خارج قائمة المصادر المسموحة.' })
      }

      const rawName = result.asset.name || new URL(upstream.url).pathname.split('/').pop() || (result.app.id + '.apk')
      const filename = String(rawName).replace(/[^a-zA-Z0-9._-]/g, '_').slice(-120) || (result.app.id + '.apk')
      const contentLength = upstream.headers.get('content-length')
      const contentType = upstream.headers.get('content-type') || 'application/vnd.android.package-archive'
      res.status(200)
      res.setHeader('Content-Type', contentType)
      res.setHeader('Content-Disposition', 'attachment; filename="' + filename + '"')
      res.setHeader('Cache-Control', 'no-store')
      res.setHeader('X-Content-Type-Options', 'nosniff')
      if (contentLength && /^\d+$/.test(contentLength)) res.setHeader('Content-Length', contentLength)
      Readable.fromWeb(upstream.body).pipe(res)
    } catch (error) {
      console.error('[OrionAndroidApps:download]', error.message)
      if (!res.headersSent) res.status(502).json({ ok: false, error: 'تعذر تنزيل الملف حالياً. حاول لاحقاً.' })
      else res.destroy(error)
    }
  })

  return router
}
