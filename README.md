# 🌊 Wave Lab

[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178c6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.2-61dafb?style=flat-square&logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.1-646cff?style=flat-square&logo=vite)](https://vitejs.dev/)
[![Tailwind](https://img.shields.io/badge/Tailwind-3.4-06b6d4?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![Tests](https://img.shields.io/badge/Tests-32%20passing-22c55e?style=flat-square)](./tests/)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ed?style=flat-square&logo=docker)](./Dockerfile)
[![License](https://img.shields.io/badge/License-MIT-a78bfa?style=flat-square)](./LICENSE)

**Interactive 2D wave interference physics simulator — place wave sources and watch interference patterns emerge in real-time.**

---

## The Problem

Wave interference is one of the most elegant phenomena in physics — constructive peaks building towering crests, destructive nodes carving silent trenches — yet it remains abstract in textbooks. Animations help, but they're pre-rendered and static: you can't move the sources, change the frequencies, or discover the patterns yourself.

Wave Lab puts you in control. Place wave sources anywhere on a canvas. Tune their frequency, amplitude, and phase with live sliders. Watch the interference field recalculate in real time at 60 fps, rendered as a stunning heatmap with six color themes. Drag sources across the field and feel how every millimeter of movement reshapes the pattern.

Whether you're a physics student discovering superposition for the first time, a developer exploring canvas rendering, or just someone who loves beautiful interactive simulations, Wave Lab turns an abstract equation into a living, breathing experience.

---

## Features

- **Real-time 2D wave field** — Every pixel is computed from the superposition wave equation `ψ = Σ A·e^{-αr}·cos(ωt − kr + φ)` at 60 fps
- **Click-to-place sources** — Click anywhere on the canvas to drop a new circular wave source; drag to reposition
- **Per-source controls** — Independent sliders for frequency (0.5–8 Hz), amplitude (0–2), and phase (0–360°)
- **6 color themes** — Ocean, Fire, Plasma, Matrix, Grayscale, Aurora — each with distinct gradient mapping
- **6 preset experiments** — Single source, double-slit, triple grating, anti-phase, chorus ring, and beat frequencies
- **Phase rings overlay** — Visual wavelength rings around each source to see constructive/destructive zones
- **Speed control** — Run at 0.25×, 0.5×, 1×, 2×, or 4× real time
- **Glassmorphism UI** — Frosted-glass sidebar with backdrop blur, gradient borders, and soft shadows
- **Framer Motion animations** — Staggered source list entries, smooth editor panel transitions
- **Micro-interactions** — Active scale effects on all buttons, hover color shifts, smooth slider gradients
- **Source mute/unmute** — Toggle individual sources without removing them
- **Drag-to-move sources** — Click and drag any source marker to reshape the pattern live
- **Fully keyboard accessible** — All controls have ARIA labels and semantic roles

---

## Tech Stack

| Technology | Purpose | Why chosen |
|---|---|---|
| **TypeScript 5.3 (strict)** | Language | Full type safety; strict mode catches all edge cases |
| **React 18.2** | UI framework | Declarative state management; concurrent features |
| **Vite 5.1** | Build tool | Sub-second HMR, fast production builds |
| **Tailwind CSS 3.4** | Styling | Utility-first; zero unused CSS in production |
| **Framer Motion 11** | Animations | Declarative motion API; smooth enter/exit transitions |
| **Canvas 2D API** | Wave rendering | Direct pixel manipulation for ImageData rendering |
| **Vitest 1.3** | Testing | Vite-native, zero-config, fast |
| **Lucide React** | Icons | Tree-shakeable, consistent design |
| **uuid v9** | ID generation | Collision-free source IDs |
| **Nginx** | Production server | Static file serving with gzip and caching headers |
| **Docker + Docker Compose** | Deployment | Single-command production deploy |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                          Wave Lab                               │
│                                                                 │
│  ┌──────────────────────────────────┐  ┌─────────────────────┐ │
│  │         ControlBar               │  │    Right Sidebar    │ │
│  │  Play/Pause │ Speed │ Theme      │  │                     │ │
│  │  Grid │ PhaseRings │ Clear       │  │  ┌───────────────┐  │ │
│  └──────────────────────────────────┘  │  │  SourcePanel  │  │ │
│                                        │  │  • Source list│  │ │
│  ┌──────────────────────────────────┐  │  │  • Edit panel │  │ │
│  │         WaveCanvas               │  │  └───────────────┘  │ │
│  │                                  │  │                     │ │
│  │  requestAnimationFrame loop:     │  │  ┌───────────────┐  │ │
│  │  1. Advance time ref             │  │  │PresetSelector │  │ │
│  │  2. Compute ImageData (320×220)  │  │  │  6 presets    │  │ │
│  │  3. Scale to full canvas         │  │  └───────────────┘  │ │
│  │  4. Draw source markers + rings  │  │                     │ │
│  │                                  │  └─────────────────────┘ │
│  │  Click → addSource               │                          │
│  │  MouseDown+Move → moveSource     │                          │
│  └──────────────────────────────────┘                          │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              Physics Layer (pure functions)             │   │
│  │  computeAmplitude(px, py, W, H, sources, t)             │   │
│  │  amplitudeToColor(amplitude, theme) → [r, g, b]         │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

**Data flow:**
```
useWaveSimulation (state + actions)
    ↓              ↓
ControlBar     WaveCanvas + SourcePanel + PresetSelector
               (reads from refs, never triggers re-render on tick)
```

The animation loop reads from React refs (not state) to avoid triggering re-renders every frame — only UI interactions cause React reconciliation.

---

## Project Structure

```
wave-lab/
├── src/
│   ├── main.tsx                  # React entry point
│   ├── App.tsx                   # Root layout: ControlBar + Canvas + Sidebar
│   ├── index.css                 # Tailwind base + custom range/scrollbar styles
│   │
│   ├── types/
│   │   └── wave.ts               # WaveSource, ColorTheme, Preset, SimulationState
│   │
│   ├── engine/
│   │   └── WaveEngine.ts         # Physics: computeAmplitude, advanceTime, wavelengthPixels
│   │
│   ├── utils/
│   │   ├── colormap.ts           # 6 color themes: amplitude → [r,g,b]
│   │   └── presets.ts            # 6 built-in experiment presets
│   │
│   ├── hooks/
│   │   └── useWaveSimulation.ts  # All simulation state + action creators
│   │
│   └── components/
│       ├── WaveCanvas.tsx         # Canvas rendering + mouse interaction
│       ├── SourcePanel.tsx        # Source list + per-source slider editor
│       ├── ControlBar.tsx         # Top toolbar (play, speed, theme, toggles)
│       └── PresetSelector.tsx     # Preset buttons with descriptions
│
├── tests/
│   ├── WaveEngine.test.ts         # 16 physics engine tests
│   └── colormap.test.ts           # 16 colormap + utility tests
│
├── public/
│   └── favicon.svg                # SVG wave logo
│
├── Dockerfile                     # Multi-stage: deps → builder → nginx
├── docker-compose.yml             # Production: port 3000
├── docker-compose.dev.yml         # Dev: port 5173 with hot reload
├── nginx.conf                     # Gzip, cache headers, SPA routing
├── index.html                     # HTML entry with SEO meta
├── package.json                   # Dependencies + scripts
├── tsconfig.json                  # Strict TypeScript config
├── vite.config.ts                 # Vite + Vitest config
├── tailwind.config.ts             # Dark theme + custom animations
├── postcss.config.js              # Tailwind + Autoprefixer
├── .eslintrc.js                   # ESLint with TypeScript + React rules
├── .prettierrc                    # Prettier formatting config
└── .env.example                   # Documented environment variables
```

---

## Quick Start (Docker)

```bash
# 1. Clone the repo
git clone https://github.com/AgastyaTeja1/project-2026-05-09-wave-lab.git
cd project-2026-05-09-wave-lab

# 2. Copy environment file (no changes needed — fully client-side)
cp .env.example .env

# 3. Start production container
docker-compose up -d

# 4. Open browser
open http://localhost:3000
```

---

## Local Development Setup

### Prerequisites

- Node.js 18+ (recommended: 20 LTS)
- npm 9+

### Install

```bash
git clone https://github.com/AgastyaTeja1/project-2026-05-09-wave-lab.git
cd project-2026-05-09-wave-lab
npm install
```

### Configure

```bash
cp .env.example .env
# No required env vars — the app runs fully in the browser
```

### Run

```bash
npm run dev
# → http://localhost:5173
```

### Test

```bash
npm test              # Run all tests once
npm run test:watch    # Watch mode
```

### Build

```bash
npm run build         # TypeScript check + Vite production build
npm run preview       # Preview production build locally
```

### Lint & Format

```bash
npm run lint          # ESLint
npm run format        # Prettier
```

---

## Environment Variables

| Variable | Required | Default | Description | Example |
|---|---|---|---|---|
| `VITE_GRID_WIDTH` | No | `320` | Compute grid width in pixels | `400` |
| `VITE_GRID_HEIGHT` | No | `220` | Compute grid height in pixels | `280` |
| `VITE_DEFAULT_THEME` | No | `ocean` | Default color theme on startup | `plasma` |

> All variables are prefixed with `VITE_` to be exposed to the browser bundle. No server-side secrets are used — Wave Lab is a fully static client-side application.

---

## Physics

### Wave Equation

Each wave source emits circular waves described by:

```
ψᵢ(r, t) = Aᵢ · D(r) · cos(2π·fᵢ·t − kᵢ·r + φᵢ)
```

Where:
- `Aᵢ` — amplitude (user-controlled, 0–2)
- `fᵢ` — frequency in Hz (user-controlled, 0.5–8)
- `t` — simulation time in seconds
- `kᵢ` — wave number = `2π·fᵢ / λᵢ` where `λᵢ = canvasWidth × 0.15 / fᵢ`
- `r` — distance in pixels from source to point
- `φᵢ` — initial phase (user-controlled, 0–2π)
- `D(r)` — amplitude decay = `1 / sqrt(r × 0.018 + 1)` (inverse-square-root law)

### Superposition

The total field amplitude at any point is the sum of all source contributions, soft-clipped:

```
ψ(x, y, t) = tanh(0.8 · Σᵢ ψᵢ)
```

`tanh` provides smooth soft-clipping to `[-1, 1]` while preserving relative amplitudes.

### Rendering

The wave field is computed at a 320×220 grid (≈70,000 pixels) and upscaled to the full canvas via `imageSmoothingQuality = 'medium'`. At 60 fps with 4 sources, this requires ~17M floating-point evaluations per second — handled efficiently by the V8 JIT compiler without WebGL.

---

## Preset Experiments

| Preset | Sources | Description |
|---|---|---|
| **Single Source** | 1 | Circular wave expanding outward — observe the circular wavefront |
| **Double Slit** | 2 | Two in-phase sources — classic Young's interference pattern with bright and dark fringes |
| **Triple Sources** | 3 | Three equidistant sources forming a diffraction grating |
| **Anti-Phase** | 2 | Two sources 180° out of phase — permanent destructive node between them |
| **Chorus** | 5 | Five sources in a ring — radially symmetric kaleidoscopic pattern |
| **Beat Frequencies** | 2 | Two sources at f=2.0 and f=2.5 Hz — watch the beat pattern pulse |

---

## Design System

### Color Palette

| Token | Value | Usage |
|---|---|---|
| Background | `#080a12` | App background |
| Surface glass | `rgba(255,255,255,0.05)` | Glassmorphism panels |
| Border | `rgba(255,255,255,0.08)` | Panel borders |
| Ocean accent | `#38bdf8` | Ocean theme UI |
| Fire accent | `#f97316` | Fire theme UI |
| Plasma accent | `#a855f7` | Plasma theme UI |
| Matrix accent | `#22c55e` | Matrix theme UI |
| Aurora accent | `#34d399` | Aurora theme UI |

### Typography

- **UI Font:** Inter, system-ui, sans-serif
- **Monospace:** system monospace (values, coordinates, formula)
- **Sizes:** 10px (micro-labels), 12px (captions), 13px (body), 14px (headings)

### Design Trends Implemented

1. **Glassmorphism** — Source panel, editor card, and info badge use `backdrop-blur-md`, `bg-white/[0.04]`, and `border border-white/10`
2. **Motion UI** — Framer Motion `AnimatePresence` for source list enter/exit; panel slide-in animations; `initial/animate/exit` on all transient elements
3. **Micro-interactions** — `active:scale-95` on all buttons; `hover:scale-110` on theme dots; slider thumb scale on hover; source glow pulses
4. **Gradient accents** — Speed buttons use `${accent}22` background + `${accent}60` border; canvas border glow animates with theme changes; source glow radial gradients
5. **Dark mode** — Dark-first design throughout; `bg-[#080a12]` base; all text/border at low-opacity white
6. **Neubrutalism elements** — Monospace value readouts with high-contrast backgrounds; bold uppercase tracking-wider labels; clear functional hierarchy

---

## Performance

| Metric | Value |
|---|---|
| Compute grid | 320 × 220 = 70,400 pixels |
| Target frame rate | 60 fps |
| Math ops / frame (4 sources) | ~282K cos evaluations |
| Bundle size (gzip) | 91.85 kB |
| First load JS | ~285 kB raw |
| Canvas upscaling | bilinear via `imageSmoothingQuality: 'medium'` |

**Optimization techniques:**
- Animation loop reads from React refs, not state — zero re-renders per frame
- ImageData written directly as raw Uint8ClampedArray — no intermediate color objects
- Offscreen rendering at 1/4 resolution + GPU upscaling
- Source markers drawn last so they always appear on top without clearing canvas

---

## Security

- **No server** — purely static SPA; no backend, no database, no user data
- **No third-party requests** — all computation runs locally in the browser
- **Content Security** — Nginx headers: `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `X-XSS-Protection: 1; mode=block`
- **Immutable assets** — Static assets served with `Cache-Control: public, immutable, max-age=31536000`
- **Input sanitization** — All slider values are clamped in the UI and validated in the physics engine with `Math.max/min` guards

---

## Known Limitations

- **No WebGL acceleration** — large grids (>600×400) may drop below 60 fps on older hardware; reducing grid size via `VITE_GRID_WIDTH/HEIGHT` helps
- **No touch drag** — source dragging works via mouse only; touch add works (touch events for placement) but drag-to-move requires mouse
- **Simplified decay model** — uses `1/sqrt(r)` decay rather than accurate far-field attenuation; boundary reflections are not simulated
- **Frequency coupling** — wave number `k` is coupled to canvas size; changing canvas size while the simulation runs may produce a visual jump until the next tick
- **No export** — PNG/GIF export not yet implemented; browser screenshot is the workaround

---

## API Documentation

Wave Lab is a fully client-side application with no HTTP API. The public interfaces are the TypeScript module exports:

### `src/engine/WaveEngine.ts`

| Export | Signature | Description |
|---|---|---|
| `computeAmplitude` | `(px, py, canvasWidth, canvasHeight, sources, time) → number` | Superposition amplitude at pixel (px,py), result in [-1,1] |
| `advanceTime` | `(currentTime, dtSeconds, speed) → number` | Returns new simulation time |
| `wavelengthPixels` | `(frequency, canvasWidth) → number` | Wavelength in pixels for given frequency |
| `constructiveDistance` | `(frequency, canvasWidth, n) → number` | Distance to n-th constructive interference ring |

### `src/utils/colormap.ts`

| Export | Signature | Description |
|---|---|---|
| `amplitudeToColor` | `(amplitude, theme) → [r, g, b]` | Map [-1,1] amplitude to RGB tuple |
| `rgbToHex` | `(r, g, b) → string` | Convert RGB 0-255 to CSS hex |
| `THEME_LABELS` | `Record<ColorTheme, string>` | Human-readable theme names |
| `THEME_ACCENT` | `Record<ColorTheme, string>` | Hex accent color per theme |

---

## Deployment Guide

### Railway

```bash
# Install Railway CLI
npm install -g @railway/cli
railway login
railway init
railway up
```

### Fly.io

```bash
flyctl launch --dockerfile Dockerfile
flyctl deploy
```

### DigitalOcean App Platform

1. Push to GitHub
2. Create new App → Select repo
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Select Static Site type

### VPS (any Linux server)

```bash
git clone https://github.com/AgastyaTeja1/project-2026-05-09-wave-lab.git
cd project-2026-05-09-wave-lab
docker-compose up -d
# App runs on port 3000
```

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Follow the existing code style (Prettier + ESLint enforced)
4. Add tests for new physics functions in `tests/`
5. Ensure `npm run build && npm test` both pass
6. Submit a PR with a description of what you changed and why

### Coding Standards

- TypeScript strict mode — no `any`, no non-null assertions without comment
- Pure functions for physics — no side effects in `engine/` or `utils/`
- React state only for UI state — animation loop state lives in refs
- Comments only for non-obvious physics derivations

---

## License

MIT — see [LICENSE](./LICENSE)
