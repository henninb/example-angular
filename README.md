# Payment App (Angular 15 + Stripe Checkout)

A minimal Angular 15 app and a tiny Node/Express server to test taking payments via Stripe Checkout (test mode only).

- App: `payment-app/` (Angular 15)
- Server: `server/` (Express + Stripe SDK)
- One‑command runner: `./run.sh`

## What It Does
- Simple page with an amount input and a “Pay with Stripe” button.
- Creates a Stripe Checkout Session on the server for the given amount (USD cents).
- Redirects to Stripe’s hosted Checkout page. Success/Cancel routes return to the app.

## Prerequisites
- Node.js 16+ (or 18+ recommended)
- An internet connection to install npm packages
- Stripe test API keys (Dashboard → Developers → API Keys)
  - Publishable key (pk_test_...)
  - Secret key (sk_test_...)

## Setup
1. Server secret key:
   - Copy `server/.env.example` to `server/.env`.
   - Set `STRIPE_SECRET_KEY` to your Stripe test secret key (starts with `sk_test_`).
2. Frontend publishable key:
   - Edit `payment-app/src/environments/environment.ts` and set `stripePublishableKey` to your test publishable key (starts with `pk_test_`).

## Run
- Quick start (will install dependencies if missing):
  - `chmod +x ./run.sh` (first time only, or run `sh run.sh`)
  - `./run.sh`
- This starts:
  - API server on `http://localhost:4242`
  - Angular dev server on `http://localhost:4200`
- The script prints warnings if your keys are not set yet.

## Manual Commands
If you prefer running manually in two terminals:
- Terminal 1 (server):
  - `cd server && npm install && npm start`
- Terminal 2 (app):
  - `cd payment-app && npm install && npm start`

## Testing a Payment
- Go to `http://localhost:4200`.
- Enter an amount in cents (e.g., `500` for $5.00) and click “Pay with Stripe”.
- Use Stripe’s test card: `4242 4242 4242 4242`, any future expiry, any CVC, any ZIP.
- On success you’ll be redirected to `/success`; cancel goes to `/cancel`.

## Project Structure
- `payment-app/`: Angular app (routes: `/`, `/success`, `/cancel`).
- `server/`: Express server with `POST /create-checkout-session`.

## Notes
- This is intentionally minimal for testing. It uses Stripe Checkout so the app never handles raw card details.
- CORS: The server allows `http://localhost:4200` by default; adjust in `server/index.js` if needed.
- Ports: Change API port via `PORT` in `server/.env` or environment; update app `environment.ts` if you change it.
- Security: Do not commit real secret keys. The sample uses test mode only.

### PX Script Ordering + Timeout
- The app loads a PX security script before Angular and will not start until it loads.
- Configure the fail-fast timeout (milliseconds) via any of the following (priority high→low):
  1. `data-timeout` on the PX script tag in `payment-app/src/index.html` (default `8000`).
  2. Global `window.PX_TIMEOUT_MS` (set in the browser console or via another script).
  3. `environment.pxTimeoutMs` in `payment-app/src/environments/environment.ts`.
- Check the browser console for logs like `[PX] script onload fired`, `[NG] bootstrapping Angular`, etc., to verify order.
