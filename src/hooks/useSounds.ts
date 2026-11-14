import { useCallback, useRef } from 'react'
import moveUrl from '../assets/sounds/move.mp3'
import captureUrl from '../assets/sounds/capture.mp3'
import checkmateUrl from '../assets/sounds/checkmate.mp3'

export function useSounds(muted: boolean, volume: number) {
  const cache = useRef<Record<string, HTMLAudioElement>>({})

  const play = useCallback(
    (kind: 'move' | 'capture' | 'check' | 'checkmate' | 'victory') => {
      if (muted) return
      const url =
        kind === 'capture'
          ? captureUrl
          : kind === 'checkmate' || kind === 'victory' || kind === 'check'
            ? checkmateUrl
            : moveUrl
      let audio = cache.current[url]
      if (!audio) {
        audio = new Audio(url)
        cache.current[url] = audio
      }
      audio.volume = Math.max(0, Math.min(1, volume))
      audio.currentTime = 0
      void audio.play().catch(() => {})
    },
    [muted, volume],
  )

  return { play }
}
