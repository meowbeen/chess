import { useState, type ReactNode } from 'react'
import {
  ArrowClockwise,
  ArrowUUpLeft,
  CaretLeft,
  CaretRight,
  CornersIn,
  CornersOut,
  Crown,
  Handshake,
  House,
  SpeakerHigh,
  SpeakerSlash,
  Trophy,
  WarningCircle,
} from '@phosphor-icons/react'
import type { Difficulty, GameMode } from '../../hooks/useGame'
import type { GameStatus, PlayerColor } from '../../engine/chessEngine'
import { useFullscreen } from '../../hooks/useFullscreen'

interface Props {
  turn: PlayerColor
  status: GameStatus
  history: string[]
  mode: GameMode
  difficulty: Difficulty
  aiThinking: boolean
  evalCp: number
  undoAvailable: boolean
  muted: boolean
  onUndo: () => void
  onNewGame: () => void
  onMenu: () => void
  onToggleMute: () => void
}

function statusCopy(status: GameStatus, turn: PlayerColor) {
  const name = turn === 'white' ? 'White' : 'Black'
  if (status === 'checkmate') {
    return {
      title: 'Checkmate!',
      detail: `${turn === 'white' ? 'Black' : 'White'} wins`,
      tone: 'over' as const,
      icon: <Trophy weight="fill" size={28} />,
    }
  }
  if (status === 'stalemate') {
    return {
      title: 'Draw',
      detail: 'Stalemate',
      tone: 'over' as const,
      icon: <Handshake weight="fill" size={28} />,
    }
  }
  if (status === 'check') {
    return {
      title: 'Check!',
      detail: `${name} under fire`,
      tone: 'check' as const,
      icon: <WarningCircle weight="fill" size={28} />,
    }
  }
  return {
    title: name,
    detail: 'to move',
    tone: turn === 'white' ? ('white' as const) : ('black' as const),
    icon: <Crown weight="fill" size={28} />,
  }
}

function evalBar(cp: number): number {
  const clamped = Math.max(-800, Math.min(800, cp))
  return 50 + (clamped / 800) * 45
}

function IconBtn({
  active,
  label,
  title,
  onClick,
  children,
}: {
  active?: boolean
  label: string
  title: string
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`hud-icon-btn ${active ? 'is-active' : ''}`}
      aria-label={label}
      title={title}
    >
      {children}
    </button>
  )
}

export function Hud({
  turn,
  status,
  history,
  mode,
  difficulty,
  aiThinking,
  evalCp,
  undoAvailable,
  muted,
  onUndo,
  onNewGame,
  onMenu,
  onToggleMute,
}: Props) {
  const [open, setOpen] = useState(true)
  const fullscreen = useFullscreen()
  const rows: { n: number; w?: string; b?: string }[] = []
  for (let i = 0; i < history.length; i += 2) {
    rows.push({ n: i / 2 + 1, w: history[i], b: history[i + 1] })
  }

  const copy = statusCopy(status, turn)
  const turnClass =
    status === 'check' || status === 'checkmate' ? 'is-check' : turn === 'white' ? 'is-white' : 'is-black'
  const latest = rows.length > 0 ? rows[rows.length - 1] : null

  return (
    <div className={`hud-dock ${open ? 'hud-dock-open' : 'hud-dock-closed'}`}>
      <button
        type="button"
        className="hud-tab h-24"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={open ? 'Collapse sidebar' : 'Expand sidebar'}
      >
        <span className={`hud-turn ${turnClass}`} />
        {open ? (
          <CaretRight weight="bold" size={22} aria-hidden />
        ) : (
          <CaretLeft weight="bold" size={22} aria-hidden />
        )}
      </button>

      <div className="hud-clip" aria-hidden={!open} inert={open ? undefined : true}>
        <div className="hud-panel-shadow">
          <aside className="hud-panel">
            <header className="hud-hero">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="hud-mode-pill">
                    {mode === 'ai' ? `Stockfish · ${difficulty}` : 'Local 1 vs 1'}
                  </p>
                  <h2 className="logo-title logo-on-blue mt-2 text-[2.35rem]">CHESS</h2>
                </div>
                <div className="flex shrink-0 gap-2">
                  {fullscreen.supported && (
                    <IconBtn
                      active={fullscreen.active}
                      label={fullscreen.active ? 'Exit fullscreen' : 'Enter fullscreen'}
                      title={fullscreen.active ? 'Exit fullscreen' : 'Fullscreen'}
                      onClick={() => void fullscreen.toggle()}
                    >
                      {fullscreen.active ? (
                        <CornersIn weight="bold" size={18} aria-hidden />
                      ) : (
                        <CornersOut weight="bold" size={18} aria-hidden />
                      )}
                    </IconBtn>
                  )}
                  <IconBtn
                    label={muted ? 'Unmute' : 'Mute'}
                    title={muted ? 'Unmute' : 'Mute'}
                    onClick={onToggleMute}
                  >
                    {muted ? (
                      <SpeakerSlash weight="bold" size={18} aria-hidden />
                    ) : (
                      <SpeakerHigh weight="bold" size={18} aria-hidden />
                    )}
                  </IconBtn>
                </div>
              </div>
            </header>

            <div className="hud-body">
              <div className={`hud-turn-card tone-${copy.tone}`}>
                <div className="hud-turn-glyph" aria-hidden>
                  {copy.icon}
                </div>
                <div className="min-w-0">
                  <p className="hud-kicker">Now</p>
                  <p className="hud-turn-title">{copy.title}</p>
                  <p className="hud-turn-detail">{copy.detail}</p>
                  {aiThinking && <p className="hud-thinking">Stockfish is thinking…</p>}
                </div>
              </div>

              {mode === 'ai' && (
                <div className="hud-eval">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="hud-kicker">Eval</p>
                    <p className="text-xs font-bold text-ink">
                      {evalCp > 0 ? '+' : ''}
                      {(evalCp / 100).toFixed(2)}
                    </p>
                  </div>
                  <div className="eval-track">
                    <div className="eval-fill" style={{ width: `${evalBar(evalCp)}%` }} />
                  </div>
                </div>
              )}

              <div className="hud-actions">
                <button
                  type="button"
                  onClick={onUndo}
                  disabled={!undoAvailable || aiThinking}
                  className="ui-btn hud-action"
                >
                  <ArrowUUpLeft weight="bold" size={16} aria-hidden />
                  Undo
                </button>
                <button type="button" onClick={onNewGame} className="ui-btn hud-action hud-action-restart">
                  <ArrowClockwise weight="bold" size={16} aria-hidden />
                  Restart
                </button>
                <button type="button" onClick={onMenu} className="ui-btn ui-btn-primary hud-action-menu">
                  <House weight="fill" size={20} aria-hidden />
                  Main menu
                </button>
              </div>

              <div className="hud-moves">
                <div className="mb-2 flex items-end justify-between gap-2">
                  <p className="hud-kicker">Moves</p>
                  {latest && (
                    <p className="hud-latest">
                      #{latest.n} {latest.w}
                      {latest.b ? ` ${latest.b}` : ''}
                    </p>
                  )}
                </div>
                <div className="hud-moves-list">
                  {rows.length === 0 ? (
                    <p className="hud-empty">No moves yet. Make it messy.</p>
                  ) : (
                    <ol>
                      {rows.map((r) => (
                        <li key={r.n} className="hud-move-row">
                          <span className="hud-move-n">{r.n}</span>
                          <span className="hud-move-w">{r.w}</span>
                          <span className="hud-move-b">{r.b ?? '·'}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
