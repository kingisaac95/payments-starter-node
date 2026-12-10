# Payment provider webhooks

Our payment provider sends an HTTP `POST` to a URL we register whenever a payment's status changes.

## Request

Headers:

| Header | Value |
| --- | --- |
| `Content-Type` | `application/json` |
| `X-Signature` | Lowercase hex HMAC-SHA256 of the raw request body, keyed with the webhook secret |

Body:

```json
{
  "event_id": "evt_01JF8Z6Q3W2T9K",
  "payment_id": "6f1c0f1e-3c1a-4c55-9f0e-2b7a1d0c9e11",
  "status": "COMPLETED",
  "occurred_at": "2026-12-09T10:15:00Z"
}
```

`status` is one of `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`.

## Webhook secret

The shared secret is read from the `PROVIDER_WEBHOOK_SECRET` environment variable (see `src/config.ts`); it defaults to `whsec_demo_9f2c4a7e1b`.

## Signing a test request

```bash
BODY='{"event_id":"evt_test_1","payment_id":"<a payment id>","status":"COMPLETED","occurred_at":"2026-12-09T10:15:00Z"}'
SIG=$(printf '%s' "$BODY" | openssl dgst -sha256 -hmac 'whsec_demo_9f2c4a7e1b' -hex | sed 's/^.* //')
curl -X POST http://localhost:8080/<your webhook path> \
  -H "Content-Type: application/json" -H "X-Signature: $SIG" -d "$BODY"
```

## Response

Respond with any `2xx` status to acknowledge the event.
