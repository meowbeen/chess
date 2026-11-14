import { useEffect, useRef } from 'react'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  w: number
  h: number
  rot: number
  vr: number
  color: string
  life: number
}

const COLORS = [
  '#ffe14d',
  '#2f5bff',
  '#ff4b4b',
  '#3ddc97',
  '#fffdf8',
  '#ff8a3d',
  '#7eb6ff',
  '#141414',
]

interface Props {
  active: boolean
}

/** Lightweight canvas confetti — no external dependency. */
export function Confetti({ active }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const rafRef = useRef<number>(0)

  useEffect(() => {
    if (!active) {
      cancelAnimationFrame(rafRef.current)
      particlesRef.current = []
      const ctx = canvasRef.current?.getContext('2d')
      if (ctx && canvasRef.current) {
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
      }
      return
    }

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      canvas.width = window.innerWidth * devicePixelRatio
      canvas.height = window.innerHeight * devicePixelRatio
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const spawnBurst = (ox: number, oy: number, count: number, speed: number) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2
        const mag = speed * (0.4 + Math.random())
        particlesRef.current.push({
          x: ox + (Math.random() - 0.5) * 40,
          y: oy + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag - 4,
          w: 5 + Math.random() * 7,
          h: 7 + Math.random() * 10,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.35,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          life: 1,
        })
      }
    }

    particlesRef.current = []
    const w = window.innerWidth
    const h = window.innerHeight
    spawnBurst(w * 0.5, h * 0.35, 90, 9)
    spawnBurst(w * 0.15, h * 0.2, 55, 7)
    spawnBurst(w * 0.85, h * 0.2, 55, 7)
    spawnBurst(w * 0.3, -10, 40, 5)
    spawnBurst(w * 0.7, -10, 40, 5)

    const start = performance.now()
    const tick = (now: number) => {
      const elapsed = now - start
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)

      // Extra mid-burst for a second wave
      if (elapsed > 400 && elapsed < 420 && particlesRef.current.length < 350) {
        spawnBurst(w * 0.5, h * 0.25, 60, 8)
      }

      for (const p of particlesRef.current) {
        p.vy += 0.12
        p.vx *= 0.99
        p.x += p.vx
        p.y += p.vy
        p.rot += p.vr
        if (elapsed > 2800) p.life -= 0.012

        if (p.life <= 0) continue
        ctx.save()
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life))
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.fillStyle = p.color
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
        ctx.restore()
      }

      if (elapsed < 5500) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      }
    }
    rafRef.current = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('resize', resize)
    }
  }, [active])

  if (!active) return null

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50"
      aria-hidden
    />
  )
}
