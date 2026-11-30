# DARAPET AI

A voice-first personal assistant prototype built with React, TypeScript, Vite and Capacitor.

## Current milestone

The web interface uses a full-screen holographic orb. Browser speech recognition and text-to-speech are used where supported. Conversation history is stored locally in the browser.

## AI brain (Phase 2)

A Cloudflare Worker backend is included in `worker/index.js`, configured by `wrangler.jsonc`.

- Model inference runs through a server-side Cloudflare Workers AI binding.
- The browser sends chat messages to the Worker; it never receives a model/provider secret.
- The Worker validates message roles and sizes and returns a simple `{ "reply": "..." }` response.
- Only the configured browser origins are allowed by CORS.
- The frontend sends the latest 12 conversation messages to control request size.

**The backend code is committed but is not deployed yet.** Live AI replies will remain unavailable until the Worker is deployed and the GitHub Actions variable `VITE_DARAPET_AI_ENDPOINT` is configured.

Follow [worker/DEPLOY.md](worker/DEPLOY.md) to deploy and connect it. Workers AI usage is account-metered; check the current plan/allocation and pricing before regular use. Configure Cloudflare rate limiting for `POST /api/chat` before making the endpoint public. CORS alone is not authentication.

## Requirements

- Node.js 20 or later and npm.
- Android SDK / Gradle for APK compilation.
- A Cloudflare account with Workers AI enabled to deploy the AI backend.

## Install and run the web interface

```bash
npm install
npm run dev
```

## Build web assets

```bash
npm run build
```

## Deploy the AI Worker

From the repository root, follow [worker/DEPLOY.md](worker/DEPLOY.md). Do not commit `.env.local` or provider secrets.

## Android

The project uses Capacitor. Add/sync the Android platform when ready:

```bash
npx cap add android
npx cap sync android
```

Android SDK/build tools are required to compile an APK.

## Privacy and capability status

- Chat history currently stays in browser local storage.
- The Worker receives only the conversation messages needed to answer the request.
- Background wake-word detection, native Android overlay, offline speech recognition, image understanding and document export are not implemented yet.
- Never place private provider keys in frontend code or any `VITE_*` variable.
