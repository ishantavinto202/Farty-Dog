# Farty Dog

A portrait arcade flapper: tap to fart-propelled dunk through scrolling hoops, collect treats and power-ups, and chase streak swishes. Built as a self-contained HTML5 canvas game with no build step, no npm dependencies, and no external frameworks.

**Entry point:** [`index.html`](index.html)

---

## Quick Start

The game must be served over HTTP (audio assets load via `fetch`).

```bash
cd "Dog"
python3 -m http.server 8080
```

Open [http://localhost:8080/index.html](http://localhost:8080/index.html)

Select a level via URL query:

```
index.html?level=graveyard
index.html?level=suburb
```

**Legacy URL:** [`farty_dog.html`](farty_dog.html) redirects to `index.html` and preserves the query string (used by the Trio WKWebView app).

---

## Controls

| Input | Action |
|-------|--------|
| Tap / click (game area) | Flap (fart boost) during play; start or restart run on title/game-over screens; resume when paused |
| `Space` | Same as tap |
| SFX button (top-left) | Toggle sound effects |
| Music button (below SFX) | Toggle background music |
| Pause button (top-right, in-run) | Pause / open pause menu |
| **LEVEL** button | Cycle theme: `graveyard` ↔ `suburb` |
| **FARTS** button (title screen) | Cycle fart SFX bundle: `folder1` ↔ `folder2` |
| **SKIP TRACK** (pause menu) | Next music track |
| **RETURN TO HOME** (pause menu) | Exit run to title screen |

---

## Folder Structure

```
Dog/
├── index.html                  # Main entry point
├── farty_dog.html              # Legacy redirect → index.html
├── Farty Dog.html              # Original monolith (archived reference)
├── README.md                   # This file — single source of truth
├── css/
│   └── style.css               # All styles (viewport, overlays, HUD buttons)
├── assets/
│   ├── images/
│   │   ├── logo.webp
│   │   ├── graveyard/          # Full level art set
│   │   └── suburb/             # Partial override (inherits graveyard defaults)
│   ├── audio/
│   │   ├── farts/
│   │   │   ├── cheese.mp3
│   │   │   ├── folder1/        # 6 tap-fart clips
│   │   │   └── folder2/        # 6 tap-fart clips
│   │   └── sfx/                # munch, swish, boost, pup, lose
│   └── music/                  # Optional streaming tracks (see Known Issues)
├── js/
│   ├── core/
│   │   ├── config.js           # URL level selection
│   │   ├── canvas.js           # Canvas, fixed viewport, letterbox scaling
│   │   ├── state.js            # Game state vars, parallax decor
│   │   └── loop.js             # requestAnimationFrame bootstrap
│   ├── entities/
│   │   └── world.js            # Ball, hoops, treats, power-ups, flap
│   ├── systems/
│   │   ├── update.js           # Physics, collision, scoring
│   │   └── render.js           # Canvas drawing
│   ├── managers/
│   │   ├── themes.js           # Level color/art definitions (THEMES)
│   │   ├── level.js            # applyLevel, image loading
│   │   ├── audio-assets.js     # SFX/fart file path constants
│   │   ├── audio.js            # Web Audio engine
│   │   ├── music.js            # Background music playlist
│   │   └── trio.js             # Trio event bridge (WKWebView)
│   └── ui/
│       ├── game-flow.js        # startRun, endRun, popups
│       ├── input.js            # Tap / keyboard handlers
│       └── controls.js         # HUD buttons, pause, level picker
└── tools/
    └── extract_project.py      # One-time monolith → modular extraction script
```

---

## Architecture

### Technology constraints

- Plain HTML, CSS, and JavaScript only
- No npm packages, bundlers, frameworks, or build tools
- Scripts loaded in dependency order via `<script src>` tags
- Shared state via top-level `let` / `const` globals (same pattern as the original monolith)

### Viewport & layout

Mobile portrait is the source of truth. Desktop renders identically via uniform scaling:

- **Logical resolution:** 390 × 844 px (`GAME_W` / `GAME_H` in `js/core/canvas.js`)
- **Scaling:** `transform: scale(...)` on `#gameViewport`, centered in `#stage` with letterboxing
- **Canvas:** Internal buffer at `390 × 844 × DPR` (DPR capped at 3)
- **UI sizing:** CSS custom properties `--gw` / `--gh` on `#gameViewport` (not browser `vw`/`vh`)

### Script load order

Defined in `index.html` — order matters for initialization:

1. `themes.js` → `config.js` → `trio.js`
2. `canvas.js` → `level.js` → `state.js` → `world.js`
3. `audio-assets.js` → `audio.js` → `music.js`
4. `game-flow.js` → `input.js` → `controls.js`
5. `update.js` → `render.js` → `loop.js`

### Game loop

`js/core/loop.js` runs `update(dt)` then `draw()` each frame. Ambient parallax drift runs on title/pause screens when `state !== "playing"`.

### Theming & levels

All visual configuration lives in `js/managers/themes.js` under `THEMES`. Each level entry is a full or partial reskin. `applyLevel()` in `js/managers/level.js` merges with the `graveyard` base via `Object.assign`.

To add a level: create a new `THEMES` entry, add art under `assets/images/<level>/`, and pass `?level=<name>` in the URL.

### Audio

- **SFX / farts:** Web Audio API; clips decoded from files in `assets/audio/` on first user gesture
- **Music:** HTML5 `Audio` element streaming from `assets/music/` (optional — game runs silently if files are missing)
- **Synth fallback:** Procedural fart oscillator if decoded buffers are not yet ready

### Trio integration

`js/managers/trio.js` emits analytics events to `window.webkit.messageHandlers.trio` when embedded in the Trio iOS app. In browser prototyping, events log to the console as `[TRIO_EVENT]`.

Do not rename `trioEmit`, `objective_id`, or the event schema without coordinating with the app team.

---

## Gameplay Summary

- Tap to flap; gravity pulls the dog down between hoops
- Score by passing through hoop openings; clean swishes build streak multipliers
- Rim contact assists entry but breaks the swish bonus
- Collect treats (+2), cheese (5 s autopilot rush), and pup cups (one miss save)
- Miss a hoop or fall off-screen to end the run

---

## Completed Phases

### Phase 1 — Desktop viewport parity

- [x] Fixed 390 × 844 portrait logical viewport
- [x] Uniform scale-to-fit with letterboxing on desktop / landscape
- [x] Mobile layout remains source of truth; no separate desktop layout
- [x] UI `vw`/`vh` replaced with game-relative `--gw` / `--gh` CSS variables

### Phase 2 — Modular project restructure

- [x] Split monolithic `Farty Dog.html` into `index.html`, `css/style.css`, and 16 JS modules
- [x] Extracted embedded base64 images and audio into `assets/`
- [x] Preserved identical gameplay, visuals, UI, rendering, and behavior
- [x] Added `farty_dog.html` redirect for legacy app URLs
- [x] Added `tools/extract_project.py` for reproducible extraction from the monolith

---

## Known Issues

| Issue | Notes |
|-------|-------|
| Requires HTTP server | Opening `index.html` via `file://` breaks audio `fetch()` |
| Music tracks optional | Place `track1.mp3` and `track2.mp3` in `assets/music/`; game continues silently if absent |
| `Farty Dog.html` retained | Original 1 MB monolith kept as archive; not the active entry point |
| No automated tests | Manual browser verification only |

---

## Future Roadmap

- [ ] Remove archived `Farty Dog.html` once modular build is fully validated in production
- [ ] Add remaining suburb level art (ball, hoop, power-ups) for a complete distinct reskin
- [ ] Ship music tracks in `assets/music/` or document external CDN deployment
- [ ] Additional levels via new `THEMES` entries
- [ ] Lightweight smoke-test page or checklist for regression after refactors

---

## Development Rules

See [`.cursor/rules/HTML-RULE.mdc`](.cursor/rules/HTML-RULE.mdc):

- Do **not** add npm packages, external libraries, build tools, or frameworks
- Do **not** change gameplay during refactors
- Refactor incrementally; complete one phase before the next
- Preserve identical behavior after every change
- **Update this README** after every task, refactor, or structural change before marking work complete

---

## Regenerating from the monolith

If you need to re-extract modules from `Farty Dog.html`:

```bash
python3 tools/extract_project.py
```

This overwrites `index.html`, `css/style.css`, `js/`, and `assets/` from the monolith source. Review diffs before committing.
