import type { PromotionPiece } from '../engine/chessEngine'
import { ChessPiece } from './ChessPieces'

interface Props {
  color: 'white' | 'black'
  onSelect: (piece: PromotionPiece) => void
}

const OPTIONS: { piece: PromotionPiece; char: 'Q' | 'R' | 'B' | 'N' | 'q' | 'r' | 'b' | 'n' }[] = [
  { piece: 'q', char: 'Q' },
  { piece: 'r', char: 'R' },
  { piece: 'b', char: 'B' },
  { piece: 'n', char: 'N' },
]

export function PromotionDialog({ color, onSelect }: Props) {
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/55 backdrop-blur-[2px]">
      <div className="rounded-xl border border-[#3d3429] bg-[#1c1814] px-5 py-4 shadow-2xl">
        <p className="mb-3 text-center text-sm tracking-wide text-[#cbb89a]">Promote pawn to</p>
        <div className="flex gap-2">
          {OPTIONS.map(({ piece, char }) => (
            <button
              key={piece}
              type="button"
              onClick={() => onSelect(piece)}
              className="flex h-16 w-16 items-center justify-center rounded-lg border border-[#4a3f32] bg-[#2a231c] transition hover:border-[#c4a574] hover:bg-[#3a3127]"
              aria-label={`Promote to ${piece}`}
            >
              <ChessPiece
                piece={color === 'white' ? char : (char.toLowerCase() as 'q' | 'r' | 'b' | 'n')}
                className="h-12 w-12"
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
