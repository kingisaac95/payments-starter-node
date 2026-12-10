# Payments starter (Node.js + TypeScript)

A small payments API used as the starting point for a live exercise. It already runs, has seed data and has passing tests. Your interviewer will give you the task.

You are welcome to use any tools you normally use, including AI coding agents.

## Requirements

- Node.js 22 or later

## Run it

```bash
npm install
npm run dev
```

The API starts on http://localhost:8080 and reloads on change. Data lives in memory: on startup it seeds two customers and 5,000 payments. Set `PORT` to use another port.

## Test it

```bash
npm test          # Vitest + Supertest
npm run typecheck
```

## Authentication

Every `/payments` request needs an `X-Api-Key` header. Each key belongs to one customer:

| Customer | Customer ID | API key |
| --- | --- | --- |
| Acme Trading LLC | `cus_acme` | `test_key_acme` |
| Globex Retail | `cus_globex` | `test_key_globex` |

## API

### `GET /payments`

Lists the caller's payments, newest first.

| Query parameter | Default | Notes |
| --- | --- | --- |
| `page` | `0` | Zero-based |
| `size` | `20` | 1 to 100 |

```bash
curl -H "X-Api-Key: test_key_acme" "http://localhost:8080/payments?page=0&size=1"
```

```json
{
  "items": [
    {
      "id": "65234732-4d71-4fab-a03d-8d7326ec8ec7",
      "reference": "INV-101261",
      "amount": "7252.93",
      "currency": "AED",
      "status": "COMPLETED",
      "createdAt": "2026-12-10T07:21:06.212Z",
      "updatedAt": "2026-12-10T07:21:06.212Z"
    }
  ],
  "page": 0,
  "size": 1,
  "totalItems": 3489,
  "totalPages": 3489
}
```

### `GET /payments/:id`

Returns one of the caller's payments, or `404` if it does not exist or belongs to another customer.

### `GET /health`

Returns `{"status":"ok"}`.

## Payment statuses

`PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`.

## Project layout

```
src/
  app.ts                       Express app wiring
  auth.ts                      API key middleware
  config.ts                    Environment configuration
  customers/customer.ts        Customer model and repository
  payments/payment.ts          Payment model
  payments/paymentRepository.ts  In-memory payment store
  payments/paymentRoutes.ts    /payments routes
  seed.ts                      Startup seed data
  server.ts                    Entry point
test/
  payments.test.ts
```

The repositories keep data in memory but expose async methods, so code reads the same as it would against a real database.

CORS allows any `http://localhost` port, so a local frontend can call the API directly.

The payment provider's webhook format is described in [docs/provider-webhooks.md](docs/provider-webhooks.md).
