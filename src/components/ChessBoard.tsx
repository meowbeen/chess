import { useCallback, useEffect, useRef, useState } from 'react'
import {
  type PieceChar,
  type PlayerColor,
  type LastMove,
  type PromotionPiece,
  getLegalMoves,
  isWhitePiece,
  isPromotionMove,
  squareToAlgebraic,
} from '../engine/chessEngine'
import { ChessPiece } from './ChessPieces'
import { PromotionDialog } from './PromotionDialog'

interface Props {
  board: PieceChar[]
  turn: PlayerColor
  status: string
  lastMove: LastMove | null
  gameOver: boolean
  onMove: (from: number, to: number, promotion?: PromotionPiece) => boolean
}

/** Display rank 8 at top → iterate ranks 7..0 */
const DISPLAY_RANKS = [7, 6, 5, 4, 3, 2, 1, 0]
const FILES = [0, 1, 2, 3, 4, 5, 6, 7]
const SLIDE_MS = 260

function findKingSquare(board: PieceChar[], turn: PlayerColor): number {
  const king = turn === 'white' ? 'K' : 'k'
  return board.findIndex((p) => p === king)
}

/** CSS percent position of a square's top-left on the displayed board. */
function squarePercent(square: number): { left: string; top: string } {
  const file = square % 8
  const rank = Math.floor(square / 8)
  return {
    left: `${(file / 8) * 100}%`,
    top: `${((7 - rank) / 8) * 100}%`,
  }
}

interface SlideAnim {
  key: number
  from: number
  to: number
  piece: PieceChar
}

export function ChessBoard({ board, turn, status, lastMove, gameOver, onMove }: Props) {
  const [selected, setSelected] = useState<number | null>(null)
  const [legalTargets, setLegalTargets] = useState<Set<number>>(new Set())
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: number
    to: number
  } | null>(null)
  const [dragFrom, setDragFrom] = useState<number | null>(null)
  const [slide, setSlide] = useState<SlideAnim | null>(null)
  const animKey = useRef(0)
  const prevLastMove = useRef<LastMove | null>(null)

  useEffect(() => {
    if (!lastMove) {
      prevLastMove.current = null
      setSlide(null)
      return
    }
    const prev = prevLastMove.current
    const changed =
      !prev || prev.from !== lastMove.from || prev.to !== lastMove.to
    prevLastMove.current = lastMove
    if (!changed) return

    const piece = board[lastMove.to]
    if (!piece || piece === '.') return

    animKey.current += 1
    setSlide({
      key: animKey.current,
      from: lastMove.from,
      to: lastMove.to,
      piece,
    })

    const t = window.setTimeout(() => setSlide(null), SLIDE_MS)
    return () => window.clearTimeout(t)
  }, [lastMove, board])

  const clearSelection = useCallback(() => {
    setSelected(null)
    setLegalTargets(new Set())
  }, [])

  const selectSquare = useCallback(
    (square: number) => {
      if (gameOver) return
      const piece = board[square]
      const ownsPiece =
        piece !== '.' &&
        ((turn === 'white' && isWhitePiece(piece)) ||
          (turn === 'black' && !isWhitePiece(piece)))

      if (selected === null) {
        if (!ownsPiece) return
        const moves = getLegalMoves(square)
        setSelected(square)
        setLegalTargets(new Set(moves.map((m) => m.to)))
        return
      }

      if (square === selected) {
        clearSelection()
        return
      }

      if (legalTargets.has(square)) {
        if (isPromotionMove(selected, square, board)) {
          setPendingPromotion({ from: selected, to: square })
          return
        }
        onMove(selected, square)
        clearSelection()
        return
      }

      if (ownsPiece) {
        const moves = getLegalMoves(square)
        setSelected(square)
        setLegalTargets(new Set(moves.map((m) => m.to)))
      } else {
        clearSelection()
      }
    },
    [board, turn, selected, legalTargets, gameOver, onMove, clearSelection],
  )

  const handlePromotion = (piece: PromotionPiece) => {
    if (!pendingPromotion) return
    onMove(pendingPromotion.from, pendingPromotion.to, piece)
    setPendingPromotion(null)
    clearSelection()
  }

  const onDragStart = (square: number, e: React.DragEvent) => {
    if (gameOver) {
      e.preventDefault()
      return
    }
    const piece = board[square]
    const owns =
      piece !== '.' &&
      ((turn === 'white' && isWhitePiece(piece)) ||
        (turn === 'black' && !isWhitePiece(piece)))
    if (!owns) {
      e.preventDefault()
      return
    }
    setDragFrom(square)
    const moves = getLegalMoves(square)
    setSelected(square)
    setLegalTargets(new Set(moves.map((m) => m.to)))
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', String(square))
  }

  const onDrop = (to: number, e: React.DragEvent) => {
    e.preventDefault()
    const from = dragFrom ?? Number(e.dataTransfer.getData('text/plain'))
    setDragFrom(null)
    if (Number.isNaN(from) || from < 0) return
    if (!legalTargets.has(to) && from !== selected) {
      const moves = getLegalMoves(from)
      if (!moves.some((m) => m.to === to)) {
        clearSelection()
        return
      }
    }
    if (isPromotionMove(from, to, board)) {
      setPendingPromotion({ from, to })
      return
    }
    onMove(from, to)
    clearSelection()
  }

  const kingInCheck =
    status === 'check' || status === 'checkmate' ? findKingSquare(board, turn) : -1

  const fromPos = slide ? squarePercent(slide.from) : null
  const toPos = slide ? squarePercent(slide.to) : null

  return (
    <div className="relative mx-auto w-full max-w-[min(92vw,640px)]">
      <div
        className="relative grid aspect-square grid-cols-8 overflow-hidden rounded-sm shadow-[0_20px_60px_rgba(0,0,0,0.55)] ring-1 ring-[#3a3026]"
        role="grid"
        aria-label="Chessboard"
      >
        {DISPLAY_RANKS.map((rank) =>
          FILES.map((file) => {
            const square = rank * 8 + file
            const isLight = (rank + file) % 2 === 1
            const piece = board[square]
            const isSelected = selected === square
            const isLast =
              lastMove !== null && (lastMove.from === square || lastMove.to === square)
            const isTarget = legalTargets.has(square)
            const isCaptureTarget = isTarget && piece !== '.'
            const isCheck = square === kingInCheck
            const showFile = rank === 0
            const showRank = file === 0
            const hideForSlide = slide !== null && slide.to === square

            return (
              <button
                key={square}
                type="button"
                role="gridcell"
                aria-label={`${squareToAlgebraic(square)}${piece !== '.' ? ` ${piece}` : ''}`}
                onClick={() => selectSquare(square)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => onDrop(square, e)}
                className={[
                  'relative aspect-square select-none',
                  isLight ? 'bg-[#e8d5b5]' : 'bg-[#b58863]',
                  isLast ? (isLight ? 'bg-[#f0d070]/85' : 'bg-[#c9a227]/70') : '',
                  isSelected ? 'brightness-110 ring-2 ring-inset ring-[#f5e6a8]' : '',
                  isCheck ? 'bg-[#e06060]! shadow-[inset_0_0_18px_rgba(160,0,0,0.55)]' : '',
                  'transition-[filter,background-color,box-shadow] duration-200 ease-out hover:brightness-[1.04]',
                ].join(' ')}
              >
                {showRank && (
                  <span
                    className={`absolute left-0.5 top-0.5 z-[1] text-[10px] font-semibold leading-none ${
                      isLight ? 'text-[#7a5a3a]' : 'text-[#f0e0c8]'
                    }`}
                  >
                    {rank + 1}
                  </span>
                )}
                {showFile && (
                  <span
                    className={`absolute bottom-0.5 right-0.5 z-[1] text-[10px] font-semibold leading-none ${
                      isLight ? 'text-[#7a5a3a]' : 'text-[#f0e0c8]'
                    }`}
                  >
                    {String.fromCharCode(97 + file)}
                  </span>
                )}

                {isTarget && !isCaptureTarget && (
                  <span className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center">
                    <span className="legal-dot h-[28%] w-[28%] rounded-full bg-[#1a1a1a]/28" />
                  </span>
                )}
                {isCaptureTarget && (
                  <span className="pointer-events-none absolute inset-[6%] z-[1] rounded-full border-[3px] border-[#1a1a1a]/28" />
                )}

                {piece !== '.' && !hideForSlide && (
                  <div
                    draggable={!gameOver}
                    onDragStart={(e) => onDragStart(square, e)}
                    onDragEnd={() => setDragFrom(null)}
                    className={[
                      'absolute inset-[4%] z-[2] cursor-grab active:cursor-grabbing',
                      'transition-transform duration-150 ease-out',
                      isSelected ? 'scale-105' : 'scale-100',
                    ].join(' ')}
                  >
                    <ChessPiece piece={piece} />
                  </div>
                )}
              </button>
            )
          }),
        )}

        {/* Board-level sliding piece (avoids square overflow clipping) */}
        {slide && fromPos && toPos && (
          <div
            key={slide.key}
            className="piece-slide-overlay pointer-events-none absolute z-[5] w-[12.5%]"
            style={
              {
                '--from-left': fromPos.left,
                '--from-top': fromPos.top,
                '--to-left': toPos.left,
                '--to-top': toPos.top,
                animationDuration: `${SLIDE_MS}ms`,
              } as React.CSSProperties
            }
          >
            <div className="m-[12%] aspect-square">
              <ChessPiece piece={slide.piece} />
            </div>
          </div>
        )}
      </div>

      {pendingPromotion && (
        <PromotionDialog color={turn} onSelect={handlePromotion} />
      )}
    </div>
  )
}
