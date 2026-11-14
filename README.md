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

## Run

```bash
source ~/emsdk/emsdk_env.sh   # if em++ not on PATH
npm install
npm run build:wasm
npm run dev
```

Open `http://localhost:5173`.

## Project layout

```
cpp/                      C++ engine + Embind + build.sh
src/engine/               WASM TypeScript wrapper (+ getFen for Stockfish)
src/components/three/     Scene, Board, Piece
src/components/ui/        Menu, HUD, promotion
src/hooks/useGame.ts      Game state, AI turns, sounds
src/workers/              Stockfish worker
public/stockfish/         Stockfish WASM binaries
3d_chess/                 Reference codebase (sounds / ideas source)
```

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Vite dev server |
| `npm run build:wasm` | Compile C++ → WASM |
| `npm run build` | WASM + production frontend |
| `npm run test:engine` | Native C++ rule tests |
