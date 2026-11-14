/// <reference types="vite/client" />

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
