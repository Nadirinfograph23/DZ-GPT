# DZTube self-hosted downloader

This service moves the actual YouTube extraction, download and FFmpeg work off Cloudflare Workers. The Worker remains the same-origin authenticated streaming gateway used by the existing DZTube UI.

## Components

- yt-dlp + FFmpeg in the downloader container.
- bgutil PO Token provider sidecar, bound only to the private Docker network.
- Caddy for automatic HTTPS.
- Bearer-token authentication between the Cloudflare Worker and this service.
- Temporary per-request directories; files are deleted after streaming completes.

## Oracle Cloud deployment

1. Create an Ubuntu 24.04 VM in an Always Free eligible shape in the tenancy's home region. The current published A1 allowance is up to 2 OCPUs and 12 GB RAM total. Availability is not guaranteed and idle instances may be reclaimed; this is a free-tier limitation, not an uptime promise.
2. Allow inbound TCP 80 and 443 in the OCI security list/network security group. Keep port 8080 and 4416 private; do not expose them publicly.
3. Install Docker Engine and the Docker Compose plugin.
4. Create a DNS-only A record for a dedicated hostname such as `downloads.dzagent.app`, pointing to the VM public IPv4. Do not proxy this hostname through Cloudflare because Caddy obtains its certificate directly from Let's Encrypt.
5. Copy this directory to the VM. Create `.env` from `.env.example`, set the real hostname, and generate a random token:
   ```sh
   cp .env.example .env
   openssl rand -hex 32
   nano .env
   docker compose -f compose.yml up -d --build
   docker compose -f compose.yml logs -f downloader
   ```
6. Verify `https://downloads.dzagent.app/health` returns `{"ok":true,...}`. The health route intentionally does not expose secrets.
7. In the Cloudflare Worker `dzagent` settings, add:
   - The Worker URL variable is already declared in `wrangler.toml` as `https://downloads.dzagent.app/download`; verify it matches the DNS hostname.
   - Add secret `DZTUBE_BACKEND_TOKEN` = exactly the same value as `DOWNLOAD_API_TOKEN`
8. Only after the health check passes and the Worker variables are set, enable the backend route. Until then, the existing DZTube code path remains available.

## Local test

```sh
cp .env.example .env
# edit .env and set a random DOWNLOAD_API_TOKEN
set -a; . ./.env; set +a
docker compose -f compose.yml up -d --build
docker compose -f compose.yml ps
docker compose -f compose.yml logs --tail=50 downloader bgutil caddy

# After DNS and HTTPS are active, test a real file through the public hostname:
curl -fS -H "Authorization: Bearer $DOWNLOAD_API_TOKEN" \
  "https://$DOWNLOAD_DOMAIN/download?url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3DjNQXAC9IVRw&format=mp4&quality=144" \
  -o test.mp4
test -s test.mp4
ffprobe -v error -show_entries format=duration -of default=nw=1 test.mp4
```

## Operational limits and truthful guarantees

YouTube extraction is not a permanently stable public API. YouTube can change its player, PO Token requirements, or rate limits, and datacenter IPs can be challenged. The PO Token provider handles one important class of current restrictions but cannot guarantee that every video is downloadable. Keep yt-dlp and the provider updated, monitor logs, and do not add YouTube account cookies to this server.

The service rejects non-YouTube URLs, playlists, unauthenticated requests and concurrent overload. It caps concurrent jobs and timeouts, checks that a non-empty file exists before returning HTTP 200, and deletes temporary files when the response ends. Do not expose the downloader container or PO Token provider directly to the public internet.
