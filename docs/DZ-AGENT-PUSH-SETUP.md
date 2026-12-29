# DZ AGENT Android Push Setup

This setup enables the protected, single-device Firebase Cloud Messaging sender on the Cloudflare Worker named `dzagent`.

## Required Cloudflare secrets

Add both values as **Worker secrets**, not plain variables and never in GitHub, source files, or chat:

1. `FIREBASE_SERVICE_ACCOUNT_JSON`
   - In Firebase Console, open the `dz-agent` project.
   - Open Project settings → Service accounts and create/download a private-key JSON for a service account authorized to send Firebase Cloud Messaging messages.
   - Store the complete JSON file contents as this secret. The `project_id` inside it must be exactly `dz-agent`.
   - Keep the downloaded JSON private. Do not commit it or upload it to this repository.

2. `DZ_PUSH_ADMIN_SECRET`
   - Generate a unique random secret with at least 32 characters.
   - Store it as a Cloudflare Worker secret.
   - Do not embed it in the Android application or any public web page.

Cloudflare Dashboard path: Workers & Pages → `dzagent` → Settings → Variables and Secrets → Add → Secret. Save both secrets to the production Worker environment. A new Worker deployment/version is required before the sender can use newly added secrets.

## Protected send request

The endpoint sends to one registered Firebase UID only. It does not provide a broadcast operation.

```http
POST https://dzagent.app/api/dz-agent/push/send
Authorization: Bearer <DZ_PUSH_ADMIN_SECRET>
Content-Type: application/json

{
  "uid": "<Firebase anonymous UID>",
  "title": "DZ AGENT",
  "body": "Your notification message",
  "data": {
    "screen": "home"
  }
}
```

Expected outcomes:
- `200`: FCM accepted the message.
- `401`: missing or incorrect admin secret.
- `404`: that UID has no registered device token.
- `410`: FCM reports an expired token; the stale token is removed.
- `503`: required secrets or sender configuration are missing.
- `502`: Google OAuth, device lookup, or FCM delivery failed.

## Safety notes

- Never send either secret to ChatGPT or paste it into a GitHub issue/commit.
- The Firebase service account JSON grants powerful project access; protect it and rotate it if exposed.
- The admin secret is a bearer credential. Anyone who obtains it can send notifications to registered UIDs.
- Do not place the admin secret in the Android app; the endpoint is intended for a trusted server-side/admin caller.
- FCM delivery has not been verified against a real device until both secrets are configured and a real test notification is received.
