# Darapet AI brain — Cloudflare Worker

This is the private server-side model gateway for the Darapetbot web app. Model access happens through a Cloudflare Workers AI binding. No provider key is placed in browser code.

## What it exposes

- `GET /health` — basic service health check.
- `POST /api/chat` — accepts `{ "messages": [{ "role": "user", "content": "..." }] }` and returns `{ "reply": "..." }`.
- Only the configured browser origins are allowed by CORS.
- Validates message roles and sizes, limits each request to the latest 12 messages, and avoids returning internal provider errors.

CORS is not authentication and does not stop direct scripted requests. Before sharing the endpoint publicly, configure a Cloudflare rate-limiting rule for `POST /api/chat` and monitor Workers AI usage in the Cloudflare dashboard.

## Deploy

Requires Node.js/npm and a Cloudflare account with Workers AI enabled. Workers AI inference is account-metered; check the current plan/allocation and pricing before regular use.

From the repository root:

```powershell
npx wrangler login
npx wrangler deploy
```

The deployment prints a URL similar to:

```
https://darapet-ai-brain.<your-workers-subdomain>.workers.dev
```

Test health:

```powershell
Invoke-RestMethod https://darapet-ai-brain.<your-workers-subdomain>.workers.dev/health
```

## Connect the web app

Set the Vite build variable `VITE_DARAPET_AI_ENDPOINT` to:

```
https://darapet-ai-brain.<your-workers-subdomain>.workers.dev/api/chat
```

For local development, put the same full URL in a local `.env.local` file (do not commit that file). For GitHub Pages, add a repository Actions variable named `VITE_DARAPET_AI_ENDPOINT` and make the deploy workflow pass it into the Vite build environment. The Worker already allows the current GitHub Pages origin.

## Model and usage

The default model is `@cf/google/gemma-4-26b-a4b-it`. It can be changed with the Worker variable `MODEL`. Workers AI usage may consume an included allocation or incur charges depending on the account plan and current pricing. Do not assume requests are unlimited or free.
