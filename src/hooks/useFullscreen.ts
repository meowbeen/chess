import { useCallback, useEffect, useState } from 'react'

function getFullscreenElement() {
  const doc = document as Document & {
    webkitFullscreenElement?: Element | null
  }
  return document.fullscreenElement ?? doc.webkitFullscreenElement ?? null
}

async function requestFullscreen(el: HTMLElement) {
  const target = el as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void
  }
  if (el.requestFullscreen) {
    await el.requestFullscreen()
    return
  }
  if (target.webkitRequestFullscreen) {
    await target.webkitRequestFullscreen()
  }
}

async function exitFullscreen() {
  const doc = document as Document & {
    webkitExitFullscreen?: () => Promise<void> | void
  }
  if (document.exitFullscreen) {
    await document.exitFullscreen()
    return
  }
  if (doc.webkitExitFullscreen) {
    await doc.webkitExitFullscreen()
  }
}

export function useFullscreen() {
  const [active, setActive] = useState(false)
  const [supported, setSupported] = useState(true)

  useEffect(() => {
    const doc = document as Document & {
      webkitFullscreenEnabled?: boolean
    }
    setSupported(Boolean(document.fullscreenEnabled || doc.webkitFullscreenEnabled))
    setActive(Boolean(getFullscreenElement()))

    const sync = () => setActive(Boolean(getFullscreenElement()))
    document.addEventListener('fullscreenchange', sync)
    document.addEventListener('webkitfullscreenchange', sync)
    return () => {
      document.removeEventListener('fullscreenchange', sync)
      document.removeEventListener('webkitfullscreenchange', sync)
    }
  }, [])

  const toggle = useCallback(async () => {
    if (!supported) return
    try {
      if (getFullscreenElement()) {
        await exitFullscreen()
      } else {
        await requestFullscreen(document.documentElement)
      }
    } catch {
      // User denial / unsupported browser — keep UI in sync via events.
      setActive(Boolean(getFullscreenElement()))
    }
  }, [supported])

  return { active, supported, toggle }
}
