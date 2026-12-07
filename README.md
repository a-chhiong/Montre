# 📽️ Montre
> **Modern Marp-Superset Presentation Engine & Slide Viewer**  
> *100% Client-Side Pure Web Architecture • Zero-Backend Offline Sharing (#data/blah) • Zero-Crop Responsive Stage • Dual Vector Engines (Mermaid + Pure In-Browser PlantUML)*

[![CI/CD & Deploy to GitHub Pages](https://github.com/a-chhiong/Montre/actions/workflows/deploy.yml/badge.svg)](https://github.com/a-chhiong/Montre/actions/workflows/deploy.yml)
[![Version: v1.0.0](https://img.shields.io/badge/version-v1.0.0-emerald.svg)](./package.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

---

## 🌟 What is Montre?

**Montre** (French for *to show / exhibit / watch*) is a modern, high-performance, client-side presentation engine designed to decouple Markdown slide **Authoring (DX)** from **Presentation Runtime (UX)**.

While standard Marp Markdown slides are written in familiar tools (such as VS Code), Montre replaces the rigid SVG runtime with a **Cinema-Grade interactive Web experience**:

* 🔗 **Zero-Backend Offline Slide Sharing (`#data/<payload>`)**: Instantly exchange and present slide decks without hosting Markdown files or running a backend server. Uses browser-native W3C `CompressionStream('deflate-raw')` and URL-safe Base64URL encoding (achieving **30%–70% compression**).
* 📱 **Full Mobile RWD & Touch Gestures**: Complete Responsive Web Design (RWD) with horizontal touch-swipe slide flipping, two-finger diagram pinch-to-zoom, fluid typography, and compact bottom pagination pill.
* 🧭 **Slide-Over Right Drawer Navigation**: A unified, spacious header bar across all viewports (desktop, laptop, tablet, mobile) with a sleek slide-over drawer from the right edge for theme switching, file loading, zoom presets, and keyboard shortcuts.
* 🚀 **Zero-Crop Responsive Viewport**: Automatically centers dense tables, multi-column cards, and diagrams without truncation.
* 📊 **Dual In-Browser Vector Engines**: On-demand rendering for **Mermaid.js** and **PlantUML** (via `@plantuml/core`, 100% in-browser with zero server or Java dependencies).
* 🖐️ **Frosted-Glass Vector Lightbox Inspector**: Click any diagram to inspect it with trackpad 1:1 two-finger pan, mobile touch gestures, and pinch-to-zoom (`0.4x` to `6.0x`).
* 🔍 **3-Level Projector Scaling (<kbd>Z</kbd> Toggle)**: Instantly cycle scale (`100%` $\rightarrow$ `115%` $\rightarrow$ `130%`) to adapt to meeting rooms, projectors, or 4K auditorium screens.
* 📂 **5-Tier Zero-Friction Ingestion**:
  1. Offline shared URL hash (`#data/<payload>`)
  2. Remote URL query parameter (`?url=...`)
  3. Native File Picker (`📂 開啟檔案`)
  4. Drag & drop `.md` overlay
  5. LocalStorage cached deck / Bundled default showcase deck

---

## 🏛️ Frontend 3-Layer Clean Architecture

Montre strictly adheres to **Clean Architecture** principles with inward dependency rules:

```mermaid
flowchart TB
    subgraph UI_Layer ["1. UI & Viewport Layer (Lit 3.x Web Components + Nanostores)"]
        App["<b>montre-app</b> + router.ts<br/>Shell Root & Hash Sync"]
        TopNav["<b>montre-top-nav</b><br/>Header Bar & Right Drawer"]
        Viewport["<b>montre-viewport</b><br/>Zero-Crop Stage"]
        Pill["<b>montre-floating-pill</b><br/>Bottom Progress Pill"]
        ShareModal["<b>montre-share-modal</b><br/>Offline #data/ Share"]
        Slide["<b>montre-slide</b><br/>Mermaid & PlantUML"]
        Lightbox["<b>montre-svg-lightbox</b><br/>Frosted Vector Inspector"]
        Stores["<b>Nanostores Reactive State</b><br/>$activeDeck • $currentSlideIndex<br/>$themeMode • $projectorZoom • $lightboxState"]
        Controllers["<b>Lit ReactiveControllers</b><br/>Keyboard • TouchSwipe • Share<br/>DiagramRender • Gestures • Scale"]
    end

    subgraph Data_Layer ["2. Data Layer (Repositories & Multi-Source Adapters)"]
        Repo["<b>ISlideRepository & SlideRepository</b><br/>Unified Facade & Session Persistence"]
        InputSources["<b>Deck Sources</b><br/>HashDataSource (#data/) • RemoteUrlSource (?url=)<br/>FileDropSource (Picker / Drop) • EmbeddedSlideSource"]
        LocalCache["<b>Session Cache</b><br/>LocalStorageSource<br/>Theme • Zoom • Slide • Cached Deck"]
    end

    subgraph Domain_Layer ["3. Pure Domain Layer (Zero DOM & Zero I/O)"]
        DeckUC["<b>Deck Use-Cases</b><br/>parseDeck() • compressDeck()<br/>decompressDeck()"]
        PresenterUC["<b>Presenter Use-Cases</b><br/>navigateSlide() • switchTheme()<br/>cycleZoom() • transformLightbox()"]
        Models["<b>Domain Models & Value Objects</b><br/>SlideDeck • SlideNode • SlideDirective<br/>ThemeConfig • ZoomLevel • LightboxTransform"]
    end

    App --> TopNav & Viewport & Pill & Controllers
    TopNav --> ShareModal
    Viewport --> Slide --> Lightbox
    TopNav & Pill & ShareModal & Lightbox --> Stores
    Controllers --> Stores

    Stores -->|"Load & Persist"| Repo
    Repo --> InputSources & LocalCache
    InputSources -->|"Parse & Decompress"| DeckUC
    LocalCache -->|"Theme & Zoom Types"| Models
    Controllers -->|"Dispatch Use-Cases"| PresenterUC
    Controllers -.->|"compressDeck()"| DeckUC
    DeckUC & PresenterUC --> Models
```

---

## ⌨️ Presenter Keyboard & Gesture Shortcuts

| Key / Gesture | Action | Note |
| :--- | :--- | :--- |
| <kbd>→</kbd> / <kbd>Space</kbd> / <kbd>PageDown</kbd> / <kbd>Enter</kbd> | **Next Slide** | Fully compatible with wireless presenter clickers |
| <kbd>←</kbd> / <kbd>PageUp</kbd> / <kbd>Backspace</kbd> | **Previous Slide** | Reverse slide navigation |
| <kbd>Swipe Left</kbd> / <kbd>Swipe Right</kbd> | **Next / Prev Slide** | Touch gesture on mobile phones and tablets |
| <kbd>Home</kbd> / <kbd>End</kbd> | **First / Last Slide** | Jump directly to boundaries |
| <kbd>F</kbd> | **Toggle Fullscreen** | Immersive theater presentation mode |
| <kbd>T</kbd> | **Toggle Theme** | ☀️ Radiant Light $\leftrightarrow$ 🌙 Sleek Dark |
| <kbd>Z</kbd> | **Cycle Projector Scale** | 100% $\rightarrow$ 115% $\rightarrow$ 130% |
| <kbd>Esc</kbd> | **Close Lightbox / Drawer / Modal** | Dismiss any active inspector, drawer, or share dialog |
| <kbd>Pinch</kbd> / <kbd>Drag</kbd> | **Pan & Zoom Diagram** | 1:1 trackpad or touch inspection in Lightbox mode |

---

## 📂 Repository Structure

```text
Montre/
├── .github/workflows/
│   └── deploy.yml                             # Automated GitHub Pages CI/CD pipeline
├── public/
│   ├── favicon.svg                            # Montre brand SVG icon
│   └── template.md                            # Bundled default showcase presentation deck
├── src/
│   ├── index.ts                               # App entry, stylesheet imports & component bootstrap
│   ├── router.ts                              # Hash routing (#slide-N / #data/<payload>) & query sync
│   ├── types.d.ts                             # TypeScript ambient module declarations (@plantuml/core)
│   ├── data/
│   │   ├── slide-repository.ts                # Multi-source ISlideRepository facade
│   │   ├── contracts/                         # Repository & session state interfaces
│   │   └── sources/                           # Hash, URL, file drop, localStorage & embedded loaders
│   ├── domain/
│   │   ├── models/                            # SlideDeck, SlideNode, ThemeConfig, ZoomLevel & Lightbox types
│   │   └── use-cases/                         # Pure TS parse, DEFLATE compress/decompress, nav & zoom logic
│   └── ui/
│       ├── components/                        # Lit 3 Web Components (app, top-nav, viewport, slide, pill, lightbox, share)
│       ├── controllers/                       # Lit ReactiveControllers (keyboard, gestures, swipe, diagrams, share)
│       ├── stores/                            # Nanostores reactive state atoms
│       └── styles/                            # Design tokens, typography, layout & GitHub alert callout CSS
├── tests/
│   ├── router.test.ts                         # Hash & #data/ routing unit tests
│   └── domain/                                # Pure domain unit tests (parse, compress, use-cases)
├── index.html                                 # HTML entry & iOS standalone web-app metadata
├── package.json                               # Dependencies, engines & Vite/Vitest scripts
├── tsconfig.json                              # TypeScript compiler configuration
├── vite.config.ts                             # Relative base (./), Terser minification & build output
└── LICENSE                                    # MIT License
```

---

## 🛠️ Quick Start & Local Development

### Prerequisites
* Node.js $\ge 20.0.0$ (Node.js 24 LTS recommended)
* npm $\ge 10.0.0$

### Setup & Run
```bash
# Install dependencies
npm install

# Run pure TypeScript domain and router unit tests (27 tests)
npm run test

# Start local development server (with HMR at http://localhost:3000)
npm run dev

# Build production static bundle into dist/
npm run build

# Preview the production build locally
npm run preview
```

---

## 🚀 Automated CI/CD & Deployment

This repository includes a GitHub Actions workflow ([`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml)) that automatically:
1. Checks out the repository and sets up **Node.js 24** with npm caching on pushes and pull requests to `main` (or manual `workflow_dispatch`).
2. Installs dependencies and runs the **Vitest** unit test suite (`npm run test`).
3. Compiles TypeScript (`tsc`) and builds the optimized production static bundle (`npm run build`).
4. Uploads `./dist` and deploys directly to **GitHub Pages** on pushes to `main`.

---

## 📄 License

MIT License © 2026 [T.C. Lee (a-chhiong)](https://github.com/a-chhiong)
