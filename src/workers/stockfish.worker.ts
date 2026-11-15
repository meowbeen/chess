/// <reference lib="webworker" />

let engine: Worker | null = null

self.onmessage = (e: MessageEvent) => {
  const { type, data } = e.data as { type: string; data?: string }

  switch (type) {
    case 'init':
      initializeEngine()
      break
    case 'position':
      engine?.postMessage(`position ${data}`)
      break
    case 'go':
      engine?.postMessage(`go ${data}`)
      break
    case 'stop':
      engine?.postMessage('stop')
      break
    case 'quit':
      if (engine) {
        engine.postMessage('quit')
        engine.terminate()
        engine = null
      }
      break
  }
}

function initializeEngine() {
  if (engine) return
  try {
    // BASE_URL is "/" in browser-dev and "./" for Electron / file builds.
    engine = new Worker(`${import.meta.env.BASE_URL}stockfish/stockfish.wasm.js`)
    engine.onmessage = (ev: MessageEvent) => {
      const line = ev.data
      if (typeof line !== 'string') return
      if (line.startsWith('bestmove')) {
        const move = line.split(' ')[1]
        self.postMessage({ type: 'bestmove', move })
      } else if (line.startsWith('info') && line.includes('score')) {
        const parts = line.split(' ')
        const scoreIndex = parts.indexOf('score')
        if (scoreIndex !== -1) {
          self.postMessage({
            type: 'evaluation',
            data: {
              type: parts[scoreIndex + 1],
              value: parseInt(parts[scoreIndex + 2], 10),
            },
          })
        }
      } else if (line.includes('uciok')) {
        self.postMessage({ type: 'ready' })
      }
    }
    engine.onerror = () => self.postMessage({ type: 'error', error: 'Stockfish error' })
    engine.postMessage('uci')
  } catch {
    self.postMessage({ type: 'error', error: 'Failed to start Stockfish' })
  }
}
