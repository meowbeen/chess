import { useMemo, useState } from 'react'
import { RoundedBox } from '@react-three/drei'
import { Piece } from './Piece'
import type { PieceState } from '../../hooks/useGame'
import type { LastMove, LegalMove } from '../../engine/chessEngine'
import { squareToWorld } from '../../engine/chessEngine'

interface BoardProps {
  pieces: PieceState[]
  capturedAnimating: PieceState[]
  turn: 'white' | 'black'
  lastMove: LastMove | null
  checkSquare: number
  getMoves: (from: number) => LegalMove[]
  onMove: (from: number, to: number) => boolean
  interactive: boolean
  onInteractionChange: (v: boolean) => void
}

export function Board({
  pieces,
  capturedAnimating,
  turn,
  lastMove,
  checkSquare,
  getMoves,
  onMove,
  interactive,
  onInteractionChange,
}: BoardProps) {
  const [selected, setSelected] = useState<number | null>(null)
  const [targets, setTargets] = useState<number[]>([])
  const [dragFrom, setDragFrom] = useState<number | null>(null)

  const squares = useMemo(() => {
    const list = []
    for (let rank = 0; rank < 8; rank++) {
      for (let file = 0; file < 8; file++) {
        const square = rank * 8 + file
        const isDark = (rank + file) % 2 === 0
        list.push({
          square,
          x: file - 3.5,
          z: 7 - rank - 3.5,
          isDark,
        })
      }
    }
    return list
  }, [])

  const selectSquare = (sq: number) => {
    if (!interactive) return
    const piece = pieces.find((p) => p.square === sq && !p.isCaptured)
    const owns =
      piece &&
      ((turn === 'white' && piece.color === 'w') || (turn === 'black' && piece.color === 'b'))

    if (selected !== null) {
      if (selected === sq) {
        setSelected(null)
        setTargets([])
        return
      }
      if (targets.includes(sq)) {
        onMove(selected, sq)
        setSelected(null)
        setTargets([])
        return
      }
    }

    if (owns) {
      setSelected(sq)
      setTargets(getMoves(sq).map((m) => m.to))
    } else {
      setSelected(null)
      setTargets([])
    }
  }

  const allPieces = [...pieces, ...capturedAnimating.filter((c) => c.isCaptured)]

  return (
    <group>
      {/* Walnut plinth */}
      <mesh position={[0, -0.28, 0]} receiveShadow castShadow>
        <boxGeometry args={[9.4, 0.45, 9.4]} />
        <meshStandardMaterial color="#4a2e1c" roughness={0.42} metalness={0.16} />
      </mesh>
      <mesh position={[0, -0.04, 0]} receiveShadow>
        <boxGeometry args={[8.35, 0.12, 8.35]} />
        <meshStandardMaterial color="#1a120c" roughness={0.4} metalness={0.06} />
      </mesh>

      {squares.map((sq) => {
        const isSelected = selected === sq.square
        const isTarget = targets.includes(sq.square)
        const isLast =
          lastMove !== null && (lastMove.from === sq.square || lastMove.to === sq.square)
        const isCheck = checkSquare === sq.square
        const occupied = pieces.some((p) => p.square === sq.square && !p.isCaptured)

        let color = sq.isDark ? '#8d552c' : '#f3d7ae'
        let emissive = '#000000'
        let emissiveIntensity = 0
        let height = 0.1
        let radius = 0.02

        if (isCheck) {
          color = '#c23b3b'
          emissive = '#ff2020'
          emissiveIntensity = 0.55
        } else if (isTarget) {
          color = sq.isDark ? '#1e4d6b' : '#3a7ca5'
          emissive = '#4db8ff'
          emissiveIntensity = 0.45
          height = 0.13
          radius = 0.06
        } else if (isSelected) {
          color = '#c4a574'
          emissive = '#e0c090'
          emissiveIntensity = 0.35
          height = 0.12
        } else if (isLast) {
          color = sq.isDark ? '#5a3d6e' : '#9b7ab0'
          emissive = '#b48cff'
          emissiveIntensity = 0.3
          height = 0.12
          radius = 0.05
        }

        return (
          <group key={sq.square}>
            <RoundedBox
              args={[0.98, height, 0.98]}
              radius={radius}
              smoothness={4}
              position={[sq.x, (height - 0.1) / 2, sq.z]}
              onClick={(e) => {
                e.stopPropagation()
                selectSquare(sq.square)
              }}
              receiveShadow
            >
              <meshPhysicalMaterial
                color={color}
                emissive={emissive}
                emissiveIntensity={emissiveIntensity}
                roughness={0.35}
                metalness={0.08}
                clearcoat={0.55}
                clearcoatRoughness={0.25}
              />
            </RoundedBox>
            {isTarget && !occupied && (
              <mesh position={[sq.x, 0.12, sq.z]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.16, 24]} />
                <meshBasicMaterial color="#e8f6ff" transparent opacity={0.75} />
              </mesh>
            )}
            {isTarget && occupied && (
              <mesh position={[sq.x, 0.12, sq.z]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.32, 0.42, 32]} />
                <meshBasicMaterial color="#ffd0d0" transparent opacity={0.85} />
              </mesh>
            )}
          </group>
        )
      })}

      {allPieces.map((p) => {
        const [x, y, z] = squareToWorld(p.square)
        return (
          <Piece
            key={p.id}
            id={p.id}
            type={p.type}
            color={p.color}
            position={[x, y, z]}
            square={p.square}
            isCaptured={p.isCaptured}
            interactive={
              interactive &&
              ((turn === 'white' && p.color === 'w') || (turn === 'black' && p.color === 'b'))
            }
            onDragStart={() => {
              if (!interactive) return
              setDragFrom(p.square)
              setSelected(p.square)
              setTargets(getMoves(p.square).map((m) => m.to))
            }}
            onDragEnd={(end) => {
              if (dragFrom !== null && end !== null && targets.includes(end)) {
                onMove(dragFrom, end)
              }
              setDragFrom(null)
              setSelected(null)
              setTargets([])
            }}
            onSelect={() => selectSquare(p.square)}
            onInteractionStart={() => onInteractionChange(true)}
            onInteractionEnd={() => onInteractionChange(false)}
          />
        )
      })}
    </group>
  )
}
