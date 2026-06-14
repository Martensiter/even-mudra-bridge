# CLAUDE.md — Mudra Bridge

## What this is

An [Even Hub](https://hub.evenrealities.com/) plugin that bridges
[Mudra Link](https://mudra-band.com/products/mudra-link) (a Bluetooth HID neural
wristband) gestures to [Even Realities G2](https://www.evenrealities.com/) smart
glasses via the `@evenrealities/even_hub_sdk`.

Mudra Link sends WASD/Space key events over Bluetooth HID → iPhone → the Even
Realities app's WKWebView → this plugin's `document.keydown` handler → the SDK's
`textContainerUpgrade`, which renders the action on the G2 display.

## Stack

- Vite + TypeScript (ESM, `"type": "module"`)
- `@evenrealities/even_hub_sdk` (G2 bridge) + `@evenrealities/evenhub-simulator` (dev)

## Commands

```bash
npm run dev      # vite dev server (add `-- --host 0.0.0.0` for on-device LAN testing)
npm run build    # tsc (type-check) && vite build
npm run preview  # serve the production build
npm run sim      # Even Hub simulator — test WASD with a Mac keyboard, no glasses needed
```

CI (`.github/workflows/ci.yml`) runs `npm ci && npm run build` — the build runs
`tsc`, so it type-checks too.

## Key files

- `src/main.ts` — entire plugin: `KEY_TO_ACTION` mapping (w/a/s/d/Space → up/left/down/right/enter),
  bridge init (`waitForEvenAppBridge` → `createStartUpPageContainer`), and the
  keydown → `pushToGlasses` loop.
- `src/style.css` — UI styling for the in-app readout.
- `app.json` — Even Hub plugin manifest (used by `evenhub-cli pack`).
- `README.md` — full setup, gesture mapping, QR sideload, and known iOS HID constraints.
