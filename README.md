# Chess 3D — Phase 1+

Premium local 3D chess. **All chess rules run in C++** (WebAssembly). React Three Fiber renders the board; Stockfish is optional AI only.

## Features

- **C++ rules engine** — legality, check/mate, castling, en passant, promotion, undo
- **3D glass Staunton pieces** — same GLTF set as the reference `3d_chess` project
- **Modes** — Local 1 vs 1 · vs Stockfish (Easy / Medium / Hard)
- **Sound** — move, capture, checkmate
- **UI** — menu, HUD, evaluation bar (AI), promotion picker, confetti on mate
- **No online multiplayer**

## Stack

| Layer | Tech |
|-------|------|
| Rules | C++ → Emscripten / WASM |
| 3D | React Three Fiber + Drei + Three.js |
| AI | Stockfish (WASM worker) |
| UI | React + TypeScript + Tailwind |
| Desktop | Electron (same UI + WASM engine) |

## Run (browser)

```bash
source ~/emsdk/emsdk_env.sh   # if em++ not on PATH
npm install
npm run build:wasm
npm run dev
```

Open `http://127.0.0.1:5173`.

## Desktop (Electron)

Same C++ → WASM engine and React UI, wrapped as a native window.

```bash
npm run electron:dev      # Vite + Electron window
npm run electron:pack     # unpackaged app folder under release/
npm run electron:build    # installer (dmg / nsis / AppImage)
```

App icons live in `build/` (`icon.icns` / `icon.png` / `icon.ico`) and `public/assets/` (browser favicon + source art).

Icons: keep your full-bleed art as `public/assets/icon-source.png`, then pad to Apple’s ~80% safe area and rebuild `.icns`:

```bash
swift scripts/pad-icon.swift public/assets/icon-source.png build/icon.png public/assets/icon.png
# then regenerate icns (iconutil) into build/icon.icns + public/assets/icon.icns
```

Restart Electron after updating icons (`killall Dock` if macOS caches the old one).

## Project layout

```
cpp/                      C++ engine + Embind + build.sh
electron/                 Electron main + preload
src/engine/               WASM TypeScript wrapper (+ getFen for Stockfish)
src/components/three/     Scene, Board, Piece
src/components/ui/        Menu, HUD, promotion
src/hooks/useGame.ts      Game state, AI turns, sounds
src/workers/              Stockfish worker
public/stockfish/         Stockfish WASM binaries
```

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Vite browser server |
| `npm run electron:dev` | Desktop app (Vite + Electron) |
| `npm run build:wasm` | Compile C++ → WASM |
| `npm run build` | WASM + production frontend |
| `npm run electron:build` | Package desktop installer |
| `npm run test:engine` | Native C++ rule tests |
