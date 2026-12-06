# Hear Me: Delivery Route

A short narrative game for IKS2053 K-Culture Through Films, built from `GAME_SPEC.md`.

## Run it

```
npm install
npm run dev      # opens on http://localhost:5173
npm run build    # type-check and build to dist/
```

## Where things live

- `GAME_SPEC.md`: the build spec. The source of truth.
- `content/locations.json`: every filming place. Fill `sceneNotes` (template in `content/SCENE_NOTES_TEMPLATE.json`) and `filmOrder` while rewatching. `coords` get filled in milestone 3.
- `content/characters.json`: the Who's who cards and the sprite descriptions.
- `content/dialogue/<id>.json`: one file per playable stop. `alley`, `bench` and `store` hold the section 9 drafts (status "draft"); the rest are "Scene notes needed" placeholders. Format: lines `{speaker, mode, text, if}` and choices `{choice, options: [{text, if, effects, effectsIf, reply, journal}]}`. `if` is a flag name or `!flag`.
- `content/dialogue/endings.json`: the three endings. `canon.beats` is a TODO for Matina's rewatch notes.
- `content/credits.json`: credits and sources.
- `public/photos/`: Matina's own photos only. Never AI-generated.

## Milestones

1. [x] Scaffold, content loading, title, Who's who, credits
2. [x] Scene engine: dialogue, modes, choices, meters, flags, journal, save and load
3. [ ] Leaflet map with real coordinates and scooter animation
4. [ ] Reveal, then/now slider, gallery and Reset
5. [ ] Endings and the epilogue card
6. [ ] Art script (dry run, then real run after the cost is approved)
7. [ ] Polish, mobile check, GitHub Pages, QR code

`.env` holds `OPENAI_API_KEY` for the art script only. It is in `.gitignore`. Never commit it.
