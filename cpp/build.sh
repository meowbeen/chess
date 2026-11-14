#!/usr/bin/env bash
# Compile the C++ chess engine to WebAssembly with Emscripten.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# Emit next to the TypeScript wrapper so Vite can resolve the ES module.
OUT_DIR="${SCRIPT_DIR}/../src/engine/wasm"
mkdir -p "${OUT_DIR}"
# Also keep a copy under public for static hosting / debugging.
PUBLIC_DIR="${SCRIPT_DIR}/../public/wasm"
mkdir -p "${PUBLIC_DIR}"

# Prefer already-activated emsdk; otherwise try common install path.
if ! command -v emcc >/dev/null 2>&1; then
  if [[ -f "${HOME}/emsdk/emsdk_env.sh" ]]; then
    # shellcheck disable=SC1091
    source "${HOME}/emsdk/emsdk_env.sh"
  else
    echo "error: emcc not found. Install Emscripten (emsdk) and activate it." >&2
    exit 1
  fi
fi

echo "Building chess.wasm with $(emcc --version | head -1)"

em++ \
  "${SCRIPT_DIR}/chess_engine.cpp" \
  "${SCRIPT_DIR}/bindings.cpp" \
  -O2 \
  -std=c++17 \
  --bind \
  -s MODULARIZE=1 \
  -s EXPORT_ES6=1 \
  -s EXPORT_NAME="createChessModule" \
  -s ENVIRONMENT=web \
  -s ALLOW_MEMORY_GROWTH=1 \
  -s FILESYSTEM=0 \
  -o "${OUT_DIR}/chess.js"

cp "${OUT_DIR}/chess.js" "${PUBLIC_DIR}/chess.js"
cp "${OUT_DIR}/chess.wasm" "${PUBLIC_DIR}/chess.wasm"
echo "Wrote ${OUT_DIR}/chess.js and ${OUT_DIR}/chess.wasm"
