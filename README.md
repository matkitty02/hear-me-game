# Hear Me: Delivery Route

A short narrative game for IKS2053 K-Culture Through Films, built from `GAME_SPEC.md`.
Works on phones and desktop with the same layout.

## Run it

```
npm install
npm run dev        # http://localhost:5173 (the debug panel shows only here)
npm run build      # type-check and build to dist/
```

## Where things live

- `GAME_SPEC.md`: the build spec.
- `research/`: scene research (cross-checked recaps, no rewatch). Source for the dialogue and scene order.
- `content/locations.json`: all 29 filming places with coordinates, `filmOrder` (research sort codes S00..S18), `sceneNotes` and `fieldwork`.
- `content/dialogue/<id>.json`: one file per playable stop. Lines `{speaker, mode, text, if}`, choices `{choice, options: [{text, if, effects, effectsIf, reply, journal}]}`. `if` is a flag or `!flag`.
- `content/dialogue/endings.json`: the three endings and the "Who heard what" epilogue.
- `content/characters.json`, `content/credits.json`.
- `content/assets.json`: generated before dev/build by `scripts/list-assets.mjs`; lists which images exist.
- `public/photos/`: Matina's own photos only. Never AI-generated.

## Adding Matina's photos

1. Put the photo in `public/photos/`, for example `public/photos/bench-1.jpg`.
2. In `content/locations.json`, for that stop, fill `fieldwork`: `"visited": "2026-12-10"`, `"photos": ["bench-1.jpg"]`, `"changedSinceFilming": "..."`, `"note": "..."`.
3. The reveal screen (then/now slider) and the gallery pick it up automatically.

## Art (OpenAI, build time only)

```
cp .env.example .env     # put OPENAI_API_KEY in .env. Never commit it.
npm run art:dry          # lists what would be made and the estimated cost; no API calls
npm run art:run          # generates; existing files are skipped
```

Sketches need a photo first: each one is made from Matina's photo with the edit endpoint.

## Publish on GitHub Pages

1. Create a GitHub repository (for example `hear-me-game`) and push this folder to `main`.
2. In the repo: Settings > Pages > Source: **GitHub Actions**. The workflow in `.github/workflows/deploy.yml` builds and publishes on every push.
3. Make the QR code for the presentation: `npm run qr -- https://<user>.github.io/<repo>/`

## Milestones

1. [x] Scaffold, content loading, title, Who's who, credits
2. [x] Scene engine: dialogue, modes, choices, meters, flags, journal, save and load
3. [x] Leaflet map with real coordinates and scooter animation
4. [x] Reveal, then/now slider, gallery and Reset
5. [x] Endings and the epilogue card
6. [x] Art script (dry run done; the real run waits for photos and a key)
7. [x] Polish, mobile check, Pages workflow, QR code (deploy waits for a repo)
