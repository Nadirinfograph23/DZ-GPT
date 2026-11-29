#!/bin/sh
set -eu

node --input-type=module <<'NODE'
import { writeFile } from 'node:fs/promises'

const key = String(process.env.COBALT_API_KEY || '')
const uuidV4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
if (!uuidV4.test(key)) {
  throw new Error('COBALT_API_KEY must be a UUIDv4 generated for this DZ Agent instance')
}
const keys = {
  [key]: {
    name: 'DZ Agent',
    limit: 15,
    allowedServices: ['youtube']
  }
}
await writeFile('/tmp/cobalt-keys.json', JSON.stringify(keys), { mode: 0o600 })
NODE

export API_KEY_URL="file:///tmp/cobalt-keys.json"
export API_AUTH_REQUIRED="1"
export API_LISTEN_ADDRESS="0.0.0.0"
export API_PORT="${PORT:-9000}"

exec node src/cobalt
