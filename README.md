# inventory-api

Stock levels and reservations. Stock lives in memory, and a reservation holds one unit.

## Run

Requires Node 22.18 or newer, which runs the TypeScript sources directly.

```sh
npm ci
npm start          # PORT defaults to 3000
npm test
npm run typecheck
```

Set `SENTRY_DSN` to report errors to Sentry. `SENTRY_ENVIRONMENT` defaults to `production`.

## API

| Method | Path | Body |
| --- | --- | --- |
| GET | `/healthz` | |
| GET | `/stock/:sku` | |
| POST | `/reservations` | `{ sku }` |
| DELETE | `/reservations/:id` | |

A reservation takes its unit off the shelf until it is released. `POST /reservations` answers 404
for a SKU the service does not stock and 409 when the shelf is empty.
