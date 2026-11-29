import express from 'express'
import { timingSafeEqual } from 'node:crypto'
import { mountDownloadV2 } from './mount.js'

const token = String(process.env.DOWNLOAD_API_TOKEN || '')
if (token.length < 32) throw new Error('DOWNLOAD_API_TOKEN must be configured with at least 32 characters')

function safeTokenEqual(received, expected) {
  const a = Buffer.from(String(received || ''))
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '16kb' }))
app.get('/health', (_req, res) => res.status(200).json({ status: 'ok', service: 'dzagent-download-engine' }))
app.use('/api', (req, res, next) => {
  const authorization = String(req.headers.authorization || '')
  const received = authorization.startsWith('Bearer ') ? authorization.slice(7) : ''
  if (!safeTokenEqual(received, token)) return res.status(401).json({ error: 'Unauthorized' })
  next()
})
mountDownloadV2(app)

const port = Number(process.env.PORT || 8080)
app.listen(port, '0.0.0.0', () => {
  console.log('DZ Agent download engine listening on ' + port)
})
