import { CornersIn, CornersOut, Crown } from '@phosphor-icons/react'
import type { Difficulty, GameMode, PlayerSide } from '../../hooks/useGame'
import { useFullscreen } from '../../hooks/useFullscreen'

interface Props {
  mode: GameMode
  difficulty: Difficulty
  playerSide: PlayerSide
  onMode: (m: GameMode) => void
  onDifficulty: (d: Difficulty) => void
  onSide: (s: PlayerSide) => void
  onStart: () => void
}

const DECO = [
  { glyph: '♞', color: '#ff4b4b', style: { top: '7%', left: '3%', transform: 'rotate(-18deg)' } },
  { glyph: '♜', color: '#2f5bff', style: { top: '14%', right: '4%', transform: 'rotate(14deg)' } },
  { glyph: '♝', color: '#3ddc97', style: { bottom: '12%', left: '6%', transform: 'rotate(12deg)' } },
  { glyph: '♟', color: '#ffe14d', style: { bottom: '8%', right: '7%', transform: 'rotate(-12deg)' } },
  { glyph: '♛', color: '#ff8a3d', style: { top: '46%', left: '-1%', transform: 'rotate(-8deg)' } },
]

export function MenuScreen({
  mode,
  difficulty,
  playerSide,
  onMode,
  onDifficulty,
  onSide,
  onStart,
}: Props) {
  const fullscreen = useFullscreen()

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {DECO.map((piece) => (
        <span
          key={piece.glyph + piece.color}
          className="deco-piece"
          style={{ color: piece.color, ...piece.style }}
        >
          {piece.glyph}
        </span>
      ))}

      {fullscreen.supported && (
        <button
          type="button"
          onClick={() => void fullscreen.toggle()}
          className={`ui-btn pointer-events-auto absolute right-4 top-4 z-30 inline-flex items-center gap-2 px-4 py-2.5 text-sm sm:right-6 sm:top-5 ${
            fullscreen.active ? 'ui-btn-primary' : ''
          }`}
          aria-label={fullscreen.active ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          {fullscreen.active ? (
            <CornersIn weight="bold" size={18} aria-hidden />
          ) : (
            <CornersOut weight="bold" size={18} aria-hidden />
          )}
          {fullscreen.active ? 'Exit fullscreen' : 'Fullscreen'}
        </button>
      )}

      <div className="flex h-full items-center justify-center px-4 py-6">
        <div className="menu-card pointer-events-auto">
          <div className="menu-hero">
            <span className="floaty mb-2 text-sun" aria-hidden>
              <Crown weight="fill" size={52} />
            </span>
            <h1>
              <span className="logo-title logo-on-blue block text-6xl sm:text-7xl">CHESS</span>
              <span className="logo-title logo-sun mt-1 block text-5xl sm:text-6xl">3D</span>
            </h1>
            <p className="mt-3 font-bold tracking-[0.16em] text-white">SAME RULES. MORE SKY.</p>
          </div>

          <div className="space-y-5 p-5 sm:p-6">
            <div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-sky">Mode</p>
              <div className="grid grid-cols-2 gap-2.5">
                {(
                  [
                    ['local', '1 vs 1'],
                    ['ai', 'vs Stockfish'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onMode(id)}
                    className={`ui-btn px-3 py-3.5 text-sm ${mode === id ? 'ui-btn-active' : ''}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {mode === 'ai' && (
              <>
                <div>
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-sky">
                    Play as
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(
                      [
                        ['white', 'White'],
                        ['black', 'Black'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onSide(id)}
                        className={`ui-btn px-3 py-3 text-sm ${
                          playerSide === id ? (id === 'white' ? 'side-white' : 'side-black') : ''
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-sky">
                    Difficulty
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        ['easy', 'Easy'],
                        ['medium', 'Med'],
                        ['hard', 'Hard'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onDifficulty(id)}
                        className={`ui-btn px-2 py-2.5 text-sm ${difficulty === id ? `diff-${id}` : ''}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <button
              type="button"
              onClick={onStart}
              className="ui-btn ui-btn-primary mt-1 w-full px-4 py-4 text-2xl"
            >
              Play
            </button>

            <a
              href="#/report"
              className="mt-1 block text-center text-xs font-bold uppercase tracking-[0.16em] text-sky underline-offset-4 hover:underline"
            >
              Project report
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
