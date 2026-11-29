# DZ Agent external download engines

This repository defines two separate Docker services for DZ Tube:

- **Primary:** yt-dlp + FFmpeg, using the existing download handler.
- **Fallback:** a private Cobalt API instance, protected with an API key.

Both run outside Cloudflare Workers because Workers cannot spawn yt-dlp or FFmpeg processes. Cloudflare remains the authenticated gateway and streams the results back to the browser.

## Deploy both services on Render

1. In Render, create a Blueprint from this repository and select render.yaml.
2. Deploy both web services: dzagent-download-engine and dzagent-cobalt-fallback.
3. In the dzagent-download-engine service, copy the generated DOWNLOAD_API_TOKEN.
4. In the dzagent-cobalt-fallback service, generate a UUIDv4 on your computer:
   node -e "console.log(crypto.randomUUID())"
   Set that exact value as the COBALT_API_KEY environment variable in Render.
5. In Cloudflare Workers settings for the DZ Agent Worker, configure:
   - DZ_TUBE_DOWNLOAD_SERVICE_URL = https://dzagent-download-engine.onrender.com
   - DZ_TUBE_DOWNLOAD_SERVICE_TOKEN = the DOWNLOAD_API_TOKEN value (secret)
   - DZ_TUBE_COBALT_URL = https://dzagent-cobalt-fallback.onrender.com
   - DZ_TUBE_COBALT_API_KEY = the same UUIDv4 used as COBALT_API_KEY (secret)
6. Redeploy the Worker.

Do not commit either token to the repository or put them in frontend code.

## Runtime behavior and free-tier limits

The Worker first tries the external yt-dlp engine. If it returns a transient error, an invalid file, or the connection fails, DZ Tube automatically tries the private Cobalt engine. The Cobalt API is restricted to YouTube and requires the private API key.

Render Free web services sleep after 15 minutes without inbound traffic and may take around a minute to wake. Both services share the workspace's free instance-hour allowance. The downloader streams output and does not persist user downloads. This is suitable for low-volume testing, not a production uptime guarantee. If the first download after inactivity is slow, that is the free host waking up, not the app waiting on every provider.

## Security

The downloader requires a bearer token on every /api/* request. The Cobalt service requires a UUIDv4 API key, and the key file is generated in the container's temporary directory at startup. The Worker only proxies Cobalt requests to the configured HTTPS origin; arbitrary media hosts are rejected.

Only download content you are authorized to save and comply with the source platform's terms.
