# DZ Agent Live Search deployment

The live-search adapter is server-only and is routed by the Cloudflare Worker at
`POST /api/skills/live-search`. The chat integration runs only after the existing
static-answer guards and specialist-tool routes. Never put the key in frontend
variables such as `VITE_*`, commit it to `wrangler.toml`, or expose it in a client
request.

## Cloudflare Worker (production runtime for dzagent.app)

Set the secret on the `dzagent` Worker:

```sh
wrangler secret put LANGSEARCH_API_KEY
```

Paste the API key when prompted. Alternatively, in Cloudflare Dashboard open
**Workers & Pages → dzagent → Settings → Variables and Secrets → Add → Secret**,
use the name `LANGSEARCH_API_KEY`, and save.

LangSearch's free allowance is daily and resets at 00:00 UTC; all keys on the same account share that allowance. A quota/authorization/provider error automatically enters the fallback path.\n\nOptional fallback configuration (not a secret) can be set as a Worker variable:

- `SEARXNG_INSTANCES`: comma-separated HTTPS SearXNG instance base URLs.
- The built-in public SearXNG and Google/Bing News RSS fallback providers remain
  available when LangSearch is not configured, times out, or returns no results.

If using a separate preview Worker/environment, add the secret to that environment
as well; secrets are not copied from production automatically.

## Vercel (only if a separate Vercel deployment is intentionally used)

In **Vercel → Project → Settings → Environment Variables**, add
`LANGSEARCH_API_KEY` with the key as its value. Select the required environments
(Production, Preview, Development), save, then redeploy the relevant deployment.
The key must be a server-only variable: do not prefix it with `NEXT_PUBLIC_` or
`VITE_`.

CLI alternative:

```sh
vercel env add LANGSEARCH_API_KEY production
vercel env add LANGSEARCH_API_KEY preview
```

This repository's intended `dzagent.app` runtime is the Cloudflare Worker; setting
a Vercel variable alone does not configure that Worker.

## Optional environment aliases

The adapter also accepts `LANGSEARCH_API_KEY_PRIMARY` as an alias. Prefer the
canonical `LANGSEARCH_API_KEY`. No LangSearch key is required for fallback-only
operation.

## Verification

After setting the secret, deploy the Worker and send a test request to
`/api/skills/live-search` with a JSON body containing a time-sensitive `query`.
A successful response includes `grounded: true`, `provider`, `verifiedAt`,
and source URLs. A failed search returns `grounded: false` and a notice; the chat
then continues through the ordinary generation path with an explicit warning
that the response was not grounded by live search.
