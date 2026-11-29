# DZ Agent external download engine

This service runs the existing yt-dlp handler outside Cloudflare Workers,
where Node child processes and FFmpeg are available.

## Deploy on Render (free tier)

1. In Render, create a Blueprint from this repository and select render.yaml.
2. Deploy the dzagent-download-engine web service.
3. Copy the generated DOWNLOAD_API_TOKEN from the Render service environment.
4. In Cloudflare Workers settings for the DZ Agent Worker, add:
   - DZ_TUBE_DOWNLOAD_SERVICE_URL: the Render service origin, for example https://dzagent-download-engine.onrender.com (no trailing path).
   - DZ_TUBE_DOWNLOAD_SERVICE_TOKEN: the exact DOWNLOAD_API_TOKEN value from Render. Store this as a secret.
5. Redeploy the Worker and test /api/dz-tube/remote-download with a YouTube URL.

The Render Free web service sleeps after 15 minutes without inbound traffic and can
take around a minute to wake. It has ephemeral storage; this engine streams output
directly and does not persist user downloads. Free hosting is suitable for a
low-volume trial, not a production uptime guarantee.

## Security

The download service requires a bearer token on every /api/* request. Keep the
token only in Render environment variables and a Cloudflare Worker secret. Never
put it in frontend code or commit it to this repository.

Only YouTube URLs are accepted by the existing download handler. Use the service
only for content you are authorized to download and in accordance with the source
platform's terms.
