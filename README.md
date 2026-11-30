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

**The AI backend is deployed.** The live endpoint is configured through the GitHub Actions variable `VITE_DARAPET_AI_ENDPOINT`. Workers AI usage is account-metered; check the current plan/allocation and pricing before regular use. The Worker uses rate limiting for `POST /api/chat`; CORS alone is not authentication.

See [worker/DEPLOY.md](worker/DEPLOY.md) for backend deployment and maintenance.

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

The project uses Capacitor. Android app-opening actions are implemented for explicit, allowlisted commands. The native Android platform still needs to be generated and configured locally. Follow [ANDROID_DEVICE_ACTIONS.md](ANDROID_DEVICE_ACTIONS.md) for the exact setup, manifest declarations, sync and Android Studio steps.

Android SDK/build tools are required to compile and install an APK.

## Privacy and capability status

- Chat history currently stays in browser local storage.
- The Worker receives only the conversation messages needed to answer the request.
- Background wake-word detection, native Android overlay, offline speech recognition, image understanding and document export are not implemented yet.
- Never place private provider keys in frontend code or any `VITE_*` variable.
