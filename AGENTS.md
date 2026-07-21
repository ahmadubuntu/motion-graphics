# Agent guide — Motion Graphics (Remotion)

This file is for **another coding/design agent** that needs to understand the repo and ship new motion graphics without rediscovering conventions.

Human-facing production steps (render, TTS, mux): see [`docs/PRODUCTION.md`](docs/PRODUCTION.md).  
Persian voiceover copy lives under `voiceover/` — **never burn Persian narration into the video frames** unless the user explicitly asks.

---

## 1. What this project is

- **Stack:** Remotion 4 + React 19 + TypeScript
- **Purpose:** Programmatic motion graphics (explainers, overlays, map pieces) → export MP4 / ProRes / PNG for editors
- **Canvas default:** `1920×1080 @ 30fps` in [`src/lib/video.ts`](src/lib/video.ts) — change once for 4K/60
- **Entry:** [`src/index.ts`](src/index.ts) → [`src/Root.tsx`](src/Root.tsx) registers every `<Composition />`

### Feature composition (reference implementation)

| Id | Path | Role |
| --- | --- | --- |
| `FlinkCDC` | `src/compositions/FlinkCDC/` | Multi-scene explainer (~116s): CDC → pipeline → operators → sinks → fraud use case → Flink vs Debezium → summary |

### Starter compositions (minimal templates)

| Id | File | Notes |
| --- | --- | --- |
| `TitleCard` | `TitleCard.tsx` | Enter/exit + optional SFX |
| `LowerThird` | `LowerThird.tsx` | Lower-third pattern |
| `KineticText` | `KineticText.tsx` | Word springs |
| `TransparentOverlay` | `TransparentOverlay.tsx` | Real alpha background |

### Archived (not in Root)

`archive/iran-travel-map/` — previous Iran map / Tehran→Isfahan bicycle piece. Restore steps in that folder’s README. **Do not typecheck archive** (`tsconfig` excludes `archive/**`).

---

## 2. Repo map

```
src/
  Root.tsx                 # Register compositions (id, duration, schema, defaultProps)
  index.ts
  lib/
    video.ts               # VIDEO.width/height/fps + seconds()
    fonts.ts               # @remotion/google-fonts (Inter, Outfit)
    animation.ts           # Shared enter/exit helpers
  compositions/
    FlinkCDC/              # Multi-scene feature (best template for long explainers)
      FlinkCDC.tsx         # Orchestrator: scene opacities + layers
      scenes.ts            # Timeline (start/end frames) — SOURCE OF VISUAL TIMING
      theme.ts             # Colors for this piece
      *.tsx                # Scene visuals
    TitleCard.tsx …        # Small single-scene starters
voiceover/
  flink-cdc/
    script.json            # SOURCE OF NARRATION TEXT + startSec/endSec for TTS
    script.txt             # Same copy, plain text for paste into TTS tools
public/
  audio/                   # SFX (e.g. whoosh.wav)
  voiceover/flink-cdc/     # Generated/placed MP3s: <sceneId>.mp3
  fonts/ images/
docs/
  PRODUCTION.md            # Human/agent ops: silent render, TTS, final mux
scripts/
  generate-voiceover.mjs   # ElevenLabs TTS (needs ELEVENLABS_API_KEY)
  build-voiceover-track.mjs
  mux-final.mjs
out/                       # Renders (gitignored)
```

---

## 3. Hard rules (do not violate)

1. **No on-screen Persian captions** for VO — text goes in `voiceover/<comp>/script.json` (+ `script.txt`). User records/TTS separately.
2. **Keep visual UI language English** (or neutral Latin) for technical explainers unless asked otherwise.
3. **Full enter AND exit** on every animated element — no hard cuts mid-motion.
4. **Title-safe:** keep important text ~5–10% inset from edges.
5. **Remotion:** no CSS `background-image` (eslint `@remotion/no-background-image`). Prefer SVG / gradients / AbsoluteFill.
6. **Fonts:** load via `@remotion/google-fonts`; only weights/subsets you use (avoid render timeouts).
7. **Zod + `defaultProps`** on every composition so Studio can live-edit.
8. **Transparent overlays:** no opaque `AbsoluteFill` fill; export ProRes 4444 / PNG sequence (see PRODUCTION.md).
9. **Match timing:** if you change scene lengths in `scenes.ts`, update `voiceover/.../script.json` `startSec`/`endSec` and labels in the same change.
10. **Design bias to avoid** (unless user asks): purple-on-white gradients, cream+#terracotta newspaper look, emoji clutter, pill-stat dashboards in the hero of a piece.

---

## 4. How to add a NEW motion graphic

### A) Short single-scene graphic (like starters)

1. Create `src/compositions/MyGraphic.tsx`:
   - Zod schema (`zod` + optional `zColor` from `@remotion/zod-types`)
   - `defaultProps`
   - Component using `useCurrentFrame`, `useVideoConfig`, `interpolate` / `spring` / `Easing`
2. Register in `Root.tsx`:

```tsx
<Composition
  id="MyGraphic"
  component={MyGraphic}
  durationInFrames={seconds(8)}
  fps={VIDEO.fps}
  width={VIDEO.width}
  height={VIDEO.height}
  schema={myGraphicSchema}
  defaultProps={myGraphicDefaultProps}
/>
```

3. Preview: `npm run studio` → select `MyGraphic`
4. Render: `npx remotion render MyGraphic out/MyGraphic.mp4 --codec=h264 --crf=18`

### B) Long multi-scene explainer (copy FlinkCDC pattern)

1. Folder: `src/compositions/MyExplainer/`
2. Files to create:
   - `scenes.ts` — `SCENES[]` with `id`, `label`, `start`, `end`, `SCENE_FADE`, `TOTAL_FRAMES`, `sceneOpacity()`, `activeScene()`
   - `theme.ts` — piece-specific palette (CSS hex / rgba)
   - One visual module per scene (or shared panels)
   - `MyExplainer.tsx` — orchestrator: compute opacities, pass `localFrame = frame - scene.start`
   - `index.ts` — re-exports
3. Register with `durationInFrames={TOTAL_FRAMES}` from `scenes.ts`
4. Voiceover pack (required if narration is planned):
   - `voiceover/my-explainer/script.json` — same scene ids, `startSec`/`endSec` aligned with `scenes.ts`, Persian `text`
   - `voiceover/my-explainer/script.txt` — plain mirror
   - `public/voiceover/my-explainer/` for MP3 outputs
5. Extend or clone npm/scripts if the piece should use the same TTS→track→silent→final pipeline (today scripts are FlinkCDC-specific — either generalize or copy scripts with new paths).
6. Update `docs/PRODUCTION.md` + this file’s composition table when adding a major feature piece.

### Scene opacity pattern (required for crossfades)

```ts
// scenes.ts
export const SCENE_FADE = 24; // frames @ 30fps ≈ 0.8s
// scene N.end overlaps scene N+1.start by SCENE_FADE

// orchestrator
const op = sceneOpacity(frame, scene.start, scene.end);
const local = frame - scene.start; // drive springs relative to scene
```

### Continuous motion (avoid “freeze” at end of a scene)

Do **not** clamp a 0→1 progress early and leave packets/highlights stuck.  
Either keep the driver increasing and `% 1` for loops, or animate from `localFrame` / `frame` continuously until fade-out (see `Pipeline.tsx` + `pipelineFlow` in `FlinkCDC.tsx`).

---

## 5. Animation / Remotion toolkit used here

| API | Use |
| --- | --- |
| `useCurrentFrame` / `useVideoConfig` | Time + fps/duration |
| `interpolate` + `Easing` | Linear mapping, fades, positions |
| `spring` | Enters, chips, cards |
| `Sequence` + `Audio` + `staticFile` | Timed SFX |
| `AbsoluteFill` | Full-frame layers |
| `pathLength={1}` + dashoffset | Draw-on strokes |
| Zod schema on `<Composition>` | Studio controls |

Shared helpers: `src/lib/animation.ts` (`enterExitOpacity`, `enterExitProgress`).

---

## 6. Visual language (FlinkCDC as default “premium dark tech”)

From `src/compositions/FlinkCDC/theme.ts`:

- Background: deep graphite (`#0A0C10`)
- Brand accent: Flink coral (`#E6526F`)
- Stream accent: cyan (`#3ECFCF`)
- Semantic: insert green / update amber / delete red
- Type: Outfit (display) + Inter available in `fonts.ts`
- Atmosphere: soft radial washes + SVG `feTurbulence` grain (not CSS background-image)

For a new brand piece: new `theme.ts`, keep the same layering (atmosphere → content → vignette → optional chrome labels).

---

## 7. Voiceover / TTS contract

**Source of narration text:** `voiceover/<piece>/script.json`

```json
{
  "compositionId": "FlinkCDC",
  "language": "fa",
  "scenes": [
    {
      "id": "fraud",
      "label": "06 Use Case · Fraud Detection",
      "startSec": 67,
      "endSec": 85,
      "text": "…Persian VO…"
    }
  ]
}
```

**Audio file naming:** `public/voiceover/<piece>/<id>.mp3` — `id` must match `script.json` and (for FlinkCDC) `scenes.ts` ids.

**Commands (FlinkCDC today):**

```bash
npm run voiceover:generate   # ElevenLabs if ELEVENLABS_API_KEY set
npm run voiceover:track      # timed mix → out/audio/FlinkCDC-voiceover.m4a
npm run render:silent        # muted picture
npm run render:final         # mux silent + VO
```

When adding scenes: append to `script.json` / `script.txt`, list new MP3 names in `voiceover/.../README.md` and `docs/PRODUCTION.md`.

---

## 8. FlinkCDC content map (so you don’t invent wrong tech)

| Scene id | Visual | Accurate talking points |
| --- | --- | --- |
| `intro` | Title | CDC = changes as a stream from txn log |
| `capture` | DB + WAL + RowKind chips | Postgres WAL; `+I` / `−U +U` / `−D` |
| `pipeline` | 4 nodes + packets | Source → Flink CDC (Debezium-based) → Job → Sinks |
| `operators` | Operator chain | Parallelism, keyed state; E2E EOS if sink supports 2PC |
| `sinks` | Fan-out cards | Kafka / Iceberg / OpenSearch / OLAP |
| `fraud` | Payments → rules → score | CDC insert stream + windowed velocity/amount → alert |
| `compare` | Two-column pros/cons | Debezium ≠ full processor; Flink CDC often embeds Debezium; complementary |
| `summary` | End card | Capture → Process → Deliver |

Do not claim “Flink replaces Debezium” as absolute fact.

---

## 9. Quality checklist before finishing a piece

- [ ] Registered in `Root.tsx` with correct duration
- [ ] `npm run lint` passes
- [ ] `npx remotion compositions` shows the new id + expected length
- [ ] Enter/exit on major elements; no freeze in long scenes
- [ ] If VO planned: `script.json` + `script.txt` updated with Persian text and timings
- [ ] PRODUCTION / voiceover README updated for new MP3 ids
- [ ] Still frames optional: `npx remotion still <id> out/preview.png --frame=N`

---

## 10. Useful commands

```bash
npm run studio
npm run lint
npx remotion compositions
npx remotion still FlinkCDC out/preview.png --frame=400
npx remotion render FlinkCDC out/FlinkCDC.mp4 --codec=h264 --crf=18
npm run render:silent
npm run render:final
```

Transparent / editor export patterns: [`docs/PRODUCTION.md`](docs/PRODUCTION.md).

---

## 11. When the user asks in Persian

- Prefer updating **Persian VO scripts** in `voiceover/`, not burning Farsi into frames
- Keep UI chrome/labels in English for technical pieces unless requested
- Production ops answers → point to `docs/PRODUCTION.md`
- New feature motion graphics → follow section 4B and extend this table in section 1

---

## 12. Minimal “new explainer” scaffold checklist

```
src/compositions/FooBar/
  index.ts
  FooBar.tsx
  scenes.ts
  theme.ts
  SceneOne.tsx …
voiceover/foo-bar/
  script.json
  script.txt
  README.md
public/voiceover/foo-bar/.gitkeep
Root.tsx registration
docs/PRODUCTION.md note (if ops scripts stay Flink-specific, document manual render + TTS paths)
```

Prefer **cloning FlinkCDC structure** over inventing a new architecture.
