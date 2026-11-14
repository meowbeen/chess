import { Crown, Horse, Shield, CastleTurret } from '@phosphor-icons/react'
import type { ComponentType } from 'react'
import type { IconProps } from '@phosphor-icons/react'
import type { PromotionPiece } from '../../engine/chessEngine'

interface Props {
  color: 'white' | 'black'
  onSelect: (p: PromotionPiece) => void
}

const OPTIONS: { p: PromotionPiece; label: string; Icon: ComponentType<IconProps> }[] = [
  { p: 'q', label: 'Queen', Icon: Crown },
  { p: 'r', label: 'Rook', Icon: CastleTurret },
  { p: 'b', label: 'Bishop', Icon: Shield },
  { p: 'n', label: 'Knight', Icon: Horse },
]

export function PromotionPicker({ color, onSelect }: Props) {
  const fill = color === 'white' ? '#fffdf8' : '#1c1c22'
  return (
    <div className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center bg-[#2f5bff]/30 backdrop-blur-[2px]">
      <div className="ui-panel w-[min(22rem,calc(100vw-2rem))] p-6">
        <p className="text-center text-[11px] font-bold uppercase tracking-[0.18em] text-sky">
          {color === 'white' ? 'White' : 'Black'} pawn
        </p>
        <h2 className="mt-1 text-center font-[family-name:var(--font-display)] text-4xl leading-none text-ink">
          Promote!
        </h2>
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          {OPTIONS.map(({ p, label, Icon }) => (
            <button
              key={p}
              type="button"
              onClick={() => onSelect(p)}
              className="ui-btn flex flex-col items-center gap-1.5 px-4 py-3 text-sm"
            >
              <Icon weight="fill" size={28} color={fill} style={{ filter: 'drop-shadow(1.5px 1.5px 0 #141414)' }} aria-hidden />
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
