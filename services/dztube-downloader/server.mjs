import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { pipeline } from 'node:stream/promises'
import { randomUUID } from 'node:crypto'

const PORT = Number(process.env.PORT || 8080)
const TOKEN = process.env.DOWNLOAD_API_TOKEN || ''
const YTDLP = process.env.YTDLP_BIN || 'yt-dlp'
const MAX_ACTIVE = Math.max(1, Math.min(4, Number(process.env.MAX_CONCURRENT_DOWNLOADS || 2)))
const JOB_TIMEOUT_MS = Math.max(60_000, Number(process.env.JOB_TIMEOUT_MS || 20 * 60_000))
const BGUTIL_URL = process.env.BGUTIL_URL || 'http://bgutil:4416'
let active = 0

const json = (res, status, payload) => {
  const body = JSON.stringify(payload)
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'content-length': Buffer.byteLength(body), 'cache-control': 'no-store' })
  res.end(body)
}

function safeYouTubeUrl(raw) {
  let url
  try { url = new URL(raw) } catch { return null }
  const host = url.hostname.toLowerCase().replace(/\\.$/, '')
  if (url.protocol !== 'https:' || url.username || url.password || url.port) return null
  if (!['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be', 'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(host)) return null
  const id = host === 'youtu.be'
    ? url.pathname.split('/').filter(Boolean)[0]
    : (url.searchParams.get('v') || url.pathname.match(/\\/(?:shorts|embed|live)\\/([A-Za-z0-9_-]{11})/)?.[1])
  if (!/^[A-Za-z0-9_-]{11}$/.test(id || '')) return null
  return url.toString()
}

function mediaType(file) {
  const ext = path.extname(file).toLowerCase()
  if (ext === '.mp3') return 'audio/mpeg'
  if (ext === '.m4a') return 'audio/mp4'
  if (ext === '.webm') return 'video/webm'
  if (ext === '.mp4') return 'video/mp4'
  return 'application/octet-stream'
}

function disposition(filename) {
  const ascii = filename.replace(/[^\\x20-\\x7E]/g, '_').replace(/["\\\\]/g, '_')
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(filename)}`
}

function runYtDlp(url, format, quality, jobDir, res) {
  return new Promise((resolve, reject) => {
    const outputTemplate = path.join(jobDir, '%(title).100B-%(id)s.%(ext)s')
    const args = [
      '--no-playlist', '--no-warnings', '--newline',
      '--socket-timeout', '25', '--retries', '3',
      '--fragment-retries', '3', '--extractor-retries', '3',
      '--no-part', '--restrict-filenames',
      '--paths', jobDir, '--output', outputTemplate,
      '--print', 'after_move:filepath',
      '--extractor-args', 'youtube:player_client=mweb',
      '--extractor-args', `youtubepot-bgutilhttp:base_url=${BGUTIL_URL}`,
    ]

    if (format === 'mp3' || format === 'audio') {
      args.push('-f', 'bestaudio/best', '-x', '--audio-format', format === 'mp3' ? 'mp3' : 'm4a', '--audio-quality', '128K')
    } else {
      const h = Math.max(144, Math.min(1080, Number(quality) || 360))
      args.push(
        '-f',
        `bestvideo[height<=${h}][vcodec^=avc1][ext=mp4]+bestaudio[ext=m4a]/best[height<=${h}][ext=mp4]/best[height<=${h}]/best`,
        '--merge-output-format', 'mp4',
      )
    }

    args.push(url)
    const child = spawn(YTDLP, args, { stdio: ['ignore', 'pipe', 'pipe'] })
    let stdout = ''
    let stderr = ''
    let settled = false
    const finish = (error, file) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      res.off('close', onClose)
      if (error) reject(error)
      else resolve(file)
    }
    const timer = setTimeout(() => {
      child.kill('SIGTERM')
      setTimeout(() => child.kill('SIGKILL'), 5000).unref()
      finish(new Error('download_timeout'))
    }, JOB_TIMEOUT_MS)
    const onClose = () => {
      if (!res.writableEnded) {
        child.kill('SIGTERM')
        finish(new Error('client_disconnected'))
      }
    }
    res.on('close', onClose)
    child.stdout.setEncoding('utf8')
    child.stdout.on('data', chunk => { stdout = (stdout + chunk).slice(-16_000) })
    child.stderr.setEncoding('utf8')
    child.stderr.on('data', chunk => { stderr = (stderr + chunk).slice(-24_000) })
    child.on('error', error => finish(error))
    child.on('close', code => {
      if (code !== 0) return finish(new Error(`yt_dlp_exit_${code}: ${stderr.slice(-1200)}`))
      const printed = stdout.split(/\\r?\\n/).map(v => v.trim()).filter(Boolean).at(-1)
      const candidate = printed && path.isAbsolute(printed) ? printed : null
      finish(null, candidate)
    })
  })
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)
  if (url.pathname === '/health' && req.method === 'GET') {
    return json(res, 200, { ok: true, service: 'dz-tube-downloader', active, capacity: MAX_ACTIVE })
  }
  if (url.pathname !== '/download' || !['GET', 'HEAD'].includes(req.method || '')) {
    return json(res, 404, { error: 'not_found' })
  }
  if (!TOKEN || req.headers.authorization !== `Bearer ${TOKEN}`) {
    return json(res, 401, { error: 'unauthorized' })
  }
  const videoUrl = safeYouTubeUrl(url.searchParams.get('url') || '')
  if (!videoUrl) return json(res, 400, { error: 'invalid_youtube_url' })
  const format = (url.searchParams.get('format') || 'mp4').toLowerCase()
  if (!['mp4', 'mp3', 'audio'].includes(format)) return json(res, 400, { error: 'unsupported_format' })
  const quality = Math.max(144, Math.min(1080, Number(url.searchParams.get('quality') || 360)))
  if (active >= MAX_ACTIVE) return json(res, 429, { error: 'download_queue_full', retryAfter: 20 })
  if (req.method === 'HEAD') return json(res, 405, { error: 'head_not_supported' })

  active += 1
  let jobDir = ''
  try {
    jobDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'dztube-'))
    const file = await runYtDlp(videoUrl, format, quality, jobDir, res)
    let actual = file
    if (!actual || !path.isAbsolute(actual)) {
      const entries = await fsp.readdir(jobDir)
      const candidates = await Promise.all(entries.map(async name => {
        const full = path.join(jobDir, name)
        const stat = await fsp.stat(full).catch(() => null)
        return stat?.isFile() && stat.size > 0 ? { full, size: stat.size } : null
      }))
      actual = candidates.filter(Boolean).sort((a, b) => b.size - a.size)[0]?.full
    }
    const stat = actual ? await fsp.stat(actual).catch(() => null) : null
    if (!actual || !stat?.isFile() || stat.size < 1) throw new Error('yt_dlp_created_no_media_file')

    const filename = path.basename(actual)
    res.writeHead(200, {
      'content-type': mediaType(actual),
      'content-length': String(stat.size),
      'content-disposition': disposition(filename),
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      'accept-ranges': 'none',
    })
    await pipeline(fs.createReadStream(actual), res)
  } catch (error) {
    if (!res.headersSent) {
      const message = String(error?.message || 'download_failed')
      const status = message.includes('queue_full') ? 429 : 502
      json(res, status, { error: 'download_failed', detail: message.slice(0, 1400) })
    } else {
      res.destroy(error)
    }
  } finally {
    active = Math.max(0, active - 1)
    if (jobDir) await fsp.rm(jobDir, { recursive: true, force: true }).catch(() => {})
  }
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`DZTube downloader listening on :${PORT}; host=${os.hostname()}; concurrency=${MAX_ACTIVE}`)
})
