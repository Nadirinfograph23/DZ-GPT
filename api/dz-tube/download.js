import express from 'express'
import { mountDownloadV2 } from '../../services/download/mount.js'

// Dedicated Vercel function for the local yt-dlp downloader.
// Keep it isolated from the main chat and Cloudflare Worker routes.
const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '16kb' }))
mountDownloadV2(app)

export default function handler(req, res) {
  return app(req, res)
}
