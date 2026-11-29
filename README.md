# DARAPET AI

A voice-first personal assistant prototype built with React, TypeScript, Vite and Capacitor.

## Current milestone: 0.1.0 — polished interface foundation

Included:
- Responsive dark navy / electric blue / violet interface.
- CSS holographic orb with idle, listening and speaking visual states.
- Home dashboard, conversation workspace, Music Studio, Vision workspace, Document Studio and Settings.
- Browser speech recognition where supported and browser text-to-speech.
- Local conversation history using browser storage.
- Mobile navigation and responsive layouts.

Not connected yet:
- A real AI model/provider.
- Background wake-word service.
- Native Android floating overlay.
- Native offline speech recognition and Yoruba language model.
- Live music generation/singing.
- Image understanding and document export engines.

The interface deliberately labels these capabilities honestly rather than pretending they are active.

## Requirements

- Node.js 20 or later recommended.
- npm.
- Android SDK / Gradle for APK compilation.
- Android device for physical testing.

## Install dependencies

```bash
npm install
```

## Run the web interface

```bash
npm run dev
```

## Build web assets

```bash
npm run build
```

## Add Android platform

```bash
npx cap add android
npx cap sync android
```

The Android project can be compiled with the Android SDK and Gradle without installing the full Android Studio IDE, but the SDK/build tools are still required.

## Privacy

The current prototype stores conversation history locally in the browser. No AI provider is connected and the Vision file picker does not upload selected files. Do not add API secrets to frontend code. Provider credentials must be handled through a secure backend or an appropriate on-device integration.