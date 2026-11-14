import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BufferGeometry,
  Color,
  Material,
  Mesh,
  Plane,
  Vector2,
  Vector3,
} from 'three'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import type { GLTF } from 'three-stdlib'
import { worldToSquare } from '../../engine/chessEngine'

/** Same Staunton set used by the reference 3D chess project (embedded buffers). */
const CHESS_MODEL =
  'https://raw.githubusercontent.com/jpbruyere/VkChess.net/master/data/models/chess.gltf'

interface PieceProps {
  id: string
  type: string
  color: 'w' | 'b'
  position: [number, number, number]
  square: number
  isCaptured?: boolean
  interactive: boolean
  onDragStart: () => void
  onDragEnd: (endSquare: number | null) => void
  onSelect: () => void
  onInteractionStart: () => void
  onInteractionEnd: () => void
}

type GLTFResult = GLTF & {
  nodes: Record<string, Mesh>
  materials: Record<string, Material>
}

export function Piece({
  type,
  color,
  position,
  isCaptured,
  interactive,
  onDragStart,
  onDragEnd,
  onSelect,
  onInteractionStart,
  onInteractionEnd,
}: PieceProps) {
  const isWhite = color === 'w'
  const materialColor = isWhite ? '#f4f0e6' : '#2a2a2e'
  const { camera, raycaster, gl } = useThree()
  const [isDragging, setIsDragging] = useState(false)
  const groundPlane = useRef(new Plane(new Vector3(0, 1, 0), 0))

  const { nodes } = useGLTF(CHESS_MODEL) as unknown as GLTFResult

  const geometry = useMemo(() => {
    const getGeo = (name: string) => nodes[name]?.geometry as BufferGeometry | undefined
    switch (type) {
      case 'p':
        return getGeo('pawn') || getGeo('Pawn')
      case 'r':
        return getGeo('rook') || getGeo('Rook')
      case 'n':
        return getGeo('knight') || getGeo('Knight')
      case 'b':
        return getGeo('bishop') || getGeo('Bishop')
      case 'q':
        return getGeo('queen') || getGeo('Queen')
      case 'k':
        return getGeo('king') || getGeo('King')
      default:
        return getGeo('pawn')
    }
  }, [type, nodes])

  // Model units are large; 0.38 seats pieces cleanly on our 1×1 squares
  const scale = 0.38
  const rotationY = isWhite ? -Math.PI / 2 : Math.PI / 2

  const meshRef = useRef<Mesh>(null)
  const trailRef = useRef<Mesh>(null)
  const startPos = useRef(new Vector3(...position))
  const targetPos = useRef(new Vector3(...position))
  const dragPos = useRef(new Vector3(...position))
  const progress = useRef(0)
  const animating = useRef(false)
  const timeSinceCaptured = useRef(0)
  const velocity = useRef(new Vector3())
  const rotationAxis = useRef(new Vector3(Math.random(), 1, Math.random()).normalize())
  const pointerDownPos = useRef({ x: 0, y: 0 })
  const hasMoved = useRef(false)
  const dragStarted = useRef(false)

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (isCaptured || !interactive) return
    e.stopPropagation()
    onInteractionStart()
    pointerDownPos.current = { x: e.clientX, y: e.clientY }
    hasMoved.current = false
    dragStarted.current = false
    setIsDragging(true)
    document.body.style.cursor = 'grabbing'
  }

  useEffect(() => {
    if (!isDragging) return
    const canvas = gl.domElement

    const handleMove = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.current.x
      const dy = e.clientY - pointerDownPos.current.y
      if (Math.hypot(dx, dy) > 5) {
        hasMoved.current = true
        if (!dragStarted.current) {
          dragStarted.current = true
          onDragStart()
        }
      }
      const rect = canvas.getBoundingClientRect()
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(new Vector2(x, y), camera)
      const hit = new Vector3()
      if (raycaster.ray.intersectPlane(groundPlane.current, hit) && hasMoved.current) {
        dragPos.current.set(hit.x, 0.55, hit.z)
      }
    }

    const handleUp = () => {
      setIsDragging(false)
      onInteractionEnd()
      document.body.style.cursor = 'auto'
      if (!hasMoved.current) {
        onSelect()
        dragPos.current.copy(targetPos.current)
        return
      }
      onDragEnd(worldToSquare(dragPos.current.x, dragPos.current.z))
      dragPos.current.copy(targetPos.current)
    }

    document.addEventListener('pointermove', handleMove)
    document.addEventListener('pointerup', handleUp)
    return () => {
      document.removeEventListener('pointermove', handleMove)
      document.removeEventListener('pointerup', handleUp)
    }
  }, [isDragging, raycaster, camera, gl, onDragEnd, onDragStart, onInteractionEnd, onSelect])

  const posX = position[0]
  const posY = position[1]
  const posZ = position[2]

  // Only animate when the piece actually changes square — not on every parent re-render
  useEffect(() => {
    if (isDragging || !meshRef.current) return

    const next = new Vector3(posX, posY, posZ)
    const dist = meshRef.current.position.distanceTo(next)

    // Same square (selection / orbit / sibling updates): snap, never hop
    if (dist < 0.02) {
      meshRef.current.position.copy(next)
      startPos.current.copy(next)
      targetPos.current.copy(next)
      dragPos.current.copy(next)
      animating.current = false
      progress.current = 1
      if (trailRef.current) trailRef.current.visible = false
      return
    }

    startPos.current.copy(meshRef.current.position)
    targetPos.current.copy(next)
    dragPos.current.copy(next)
    progress.current = 0
    animating.current = true

    if (trailRef.current) {
      const dir = next.clone().sub(startPos.current)
      const length = dir.length()
      const mid = startPos.current.clone().add(dir.multiplyScalar(0.5))
      trailRef.current.position.copy(mid)
      trailRef.current.scale.set(length, 0.06, 1)
      trailRef.current.lookAt(next)
      const mat = trailRef.current.material as { opacity: number; transparent: boolean }
      mat.opacity = 0.45
      mat.transparent = true
      trailRef.current.visible = true
    }
  }, [posX, posY, posZ, isDragging])

  useEffect(() => {
    if (isCaptured) {
      timeSinceCaptured.current = 0
      velocity.current.set((Math.random() - 0.5) * 2.5, 5.5, (Math.random() - 0.5) * 2.5)
    }
  }, [isCaptured])

  useFrame((_s, delta) => {
    if (isCaptured && meshRef.current) {
      timeSinceCaptured.current += delta
      const t = timeSinceCaptured.current
      const mat = meshRef.current.material as unknown as {
        color: Color
        emissive: Color
        emissiveIntensity: number
        transparent: boolean
        opacity: number
      }
      if (t < 0.7) {
        mat.color.lerp(new Color('#ff3333'), delta * 5)
        mat.emissive = new Color('#ff2200')
        mat.emissiveIntensity = Math.min(2, t * 4)
      }
      if (t > 0.08) {
        velocity.current.y -= delta * 9
        meshRef.current.position.x += velocity.current.x * delta
        meshRef.current.position.y += velocity.current.y * delta
        meshRef.current.position.z += velocity.current.z * delta
        meshRef.current.rotateOnAxis(rotationAxis.current, delta * 6)
      }
      if (t > 1.4) {
        mat.transparent = true
        const fade = (t - 1.4) * 1.4
        mat.opacity = Math.max(0, 1 - fade)
        const s = Math.max(0.01, 1 - fade)
        meshRef.current.scale.setScalar(s * scale)
      }
      return
    }

    if (isDragging && meshRef.current && hasMoved.current) {
      meshRef.current.position.lerp(dragPos.current, 0.35)
      return
    }

    if (!animating.current || !meshRef.current) return
    progress.current = Math.min(1, progress.current + delta * 3.2)
    const ease = 1 - Math.pow(1 - progress.current, 3)
    meshRef.current.position.lerpVectors(startPos.current, targetPos.current, ease)
    // Subtle lift only during real moves
    meshRef.current.position.y =
      startPos.current.y +
      (targetPos.current.y - startPos.current.y) * ease +
      Math.sin(ease * Math.PI) * 0.12

    if (trailRef.current?.visible) {
      const mat = trailRef.current.material as { opacity: number }
      mat.opacity = Math.max(0, mat.opacity - delta * 1.8)
      if (mat.opacity <= 0) trailRef.current.visible = false
    }
    if (progress.current >= 1) {
      animating.current = false
      meshRef.current.position.copy(targetPos.current)
    }
  })

  return (
    <group>
      <mesh ref={trailRef} visible={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial color="#c4a574" transparent opacity={0.5} depthWrite={false} />
      </mesh>
      <mesh
        ref={meshRef}
        castShadow
        receiveShadow
        onPointerDown={handlePointerDown}
        onPointerEnter={() => {
          if (!isCaptured && interactive) document.body.style.cursor = 'grab'
        }}
        onPointerLeave={() => {
          if (!isDragging) document.body.style.cursor = 'auto'
        }}
        geometry={geometry}
        scale={[scale, scale, scale]}
        rotation={[0, rotationY, 0]}
        position={position}
      >
        {!geometry && <cylinderGeometry args={[0.35, 0.4, 1.1, 32]} />}
        <meshPhysicalMaterial
          color={materialColor}
          roughness={isWhite ? 0.34 : 0.3}
          metalness={isWhite ? 0.02 : 0.48}
          clearcoat={0.75}
          clearcoatRoughness={isWhite ? 0.22 : 0.16}
          reflectivity={0.35}
        />
      </mesh>
    </group>
  )
}

useGLTF.preload(CHESS_MODEL)
