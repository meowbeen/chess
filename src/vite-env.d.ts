/// <reference types="vite/client" />

interface ChessDesktopBridge {
  isDesktop: boolean
  platform: NodeJS.Platform
}

interface Window {
  chessDesktop?: ChessDesktopBridge
}

declare module '*.mp3' {
  const src: string
  export default src
}

declare module '*.gltf' {
  const src: string
  export default src
}

declare module '*.gltf?url' {
  const src: string
  export default src
}

declare module '*.wasm?url' {
  const url: string
  export default url
}
