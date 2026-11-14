import { useCallback, useEffect, useRef, useState } from 'react'
import {
  initEngine,
  restartGame,
  getBoard,
  getFen,
  getCurrentTurn,
  getGameStatus,
  getMoveHistory,
  getLastMove,
  getLegalMoves,
  makeMove,
  undoMove,
  canUndo,
  algebraicToSquare,
  squareToAlgebraic,
  isWhitePiece,
  type PieceChar,
  type PlayerColor,
  type GameStatus,
  type LastMove,
  type PromotionPiece,
  type LegalMove,
} from '../engine/chessEngine'
import { useSounds } from './useSounds'

export type GameMode = 'local' | 'ai'
export type Difficulty = 'easy' | 'medium' | 'hard'
export type PlayerSide = 'white' | 'black'

export interface PieceState {
  id: string
  type: string
  color: 'w' | 'b'
  square: number
  isCaptured?: boolean
}

interface Snapshot {
  board: PieceChar[]
  turn: PlayerColor
  status: GameStatus
  history: string[]
  lastMove: LastMove | null
  undoAvailable: boolean
  fen: string
}

function boardToPieces(board: PieceChar[], prev: PieceState[]): PieceState[] {
  const used = new Set<string>()
  const next: PieceState[] = []

  for (let sq = 0; sq < 64; sq++) {
    const ch = board[sq]
    if (ch === '.') continue
    const type = ch.toLowerCase()
    const color: 'w' | 'b' = isWhitePiece(ch) ? 'w' : 'b'

    // Prefer stable IDs by matching previous piece of same type/color nearest to square
    let best: PieceState | undefined
    let bestDist = Infinity
    for (const p of prev) {
      if (used.has(p.id) || p.type !== type || p.color !== color || p.isCaptured) continue
      const dist = Math.abs(p.square - sq)
      if (dist < bestDist) {
        bestDist = dist
        best = p
      }
    }

    if (best) {
      used.add(best.id)
      next.push({ ...best, square: sq, isCaptured: false })
    } else {
      const id = `${type}${color}-${sq}-${Math.random().toString(36).slice(2, 7)}`
      next.push({ id, type, color, square: sq })
    }
  }

  // Mark newly missing pieces as captured (for animation)
  for (const p of prev) {
    if (!p.isCaptured && !used.has(p.id) && !next.find((n) => n.id === p.id)) {
      next.push({ ...p, isCaptured: true })
    }
  }

  return next
}

const DEPTH: Record<Difficulty, number> = {
  easy: 5,
  medium: 10,
  hard: 15,
}

export function useGame() {
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [snap, setSnap] = useState<Snapshot | null>(null)
  const [pieces, setPieces] = useState<PieceState[]>([])
  const [mode, setMode] = useState<GameMode>('local')
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [playerSide, setPlayerSide] = useState<PlayerSide>('white')
  const [aiThinking, setAiThinking] = useState(false)
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(0.85)
  const [evalCp, setEvalCp] = useState(0)
  const [screen, setScreen] = useState<'menu' | 'play'>('menu')
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: number
    to: number
  } | null>(null)

  const workerRef = useRef<Worker | null>(null)
  const piecesRef = useRef<PieceState[]>([])
  const { play } = useSounds(muted, volume)

  const refresh = useCallback((opts?: { silent?: boolean; prevBoard?: PieceChar[] }) => {
    const board = getBoard()
    const status = getGameStatus()
    const lastMove = getLastMove()
    const nextSnap: Snapshot = {
      board,
      turn: getCurrentTurn(),
      status,
      history: getMoveHistory(),
      lastMove,
      undoAvailable: canUndo(),
      fen: getFen(),
    }
    setSnap(nextSnap)

    const nextPieces = boardToPieces(board, piecesRef.current)
    piecesRef.current = nextPieces.filter((p) => !p.isCaptured)
    setPieces(nextPieces)

    // Drop capture corpses after their fly-off animation
    if (nextPieces.some((p) => p.isCaptured)) {
      window.setTimeout(() => {
        setPieces((cur) => cur.filter((p) => !p.isCaptured))
      }, 2200)
    }

    if (!opts?.silent && opts?.prevBoard && lastMove) {
      const captured =
        opts.prevBoard[lastMove.to] !== '.' ||
        // en passant: pawn moved diagonally onto empty
        (opts.prevBoard[lastMove.from].toLowerCase() === 'p' &&
          opts.prevBoard[lastMove.to] === '.' &&
          Math.abs((lastMove.from % 8) - (lastMove.to % 8)) === 1)
      if (status === 'checkmate') play('checkmate')
      else if (status === 'check') play('check')
      else if (captured) play('capture')
      else play('move')
    }

    return nextSnap
  }, [play])

  useEffect(() => {
    let cancelled = false
    initEngine()
      .then(() => {
        if (cancelled) return
        const board = getBoard()
        const initial = boardToPieces(board, [])
        piecesRef.current = initial
        setPieces(initial)
        setSnap({
          board,
          turn: getCurrentTurn(),
          status: getGameStatus(),
          history: getMoveHistory(),
          lastMove: getLastMove(),
          undoAvailable: canUndo(),
          fen: getFen(),
        })
        setReady(true)
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load C++ engine')
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Stockfish worker
  useEffect(() => {
    const worker = new Worker(new URL('../workers/stockfish.worker.ts', import.meta.url), {
      type: 'module',
    })
    worker.postMessage({ type: 'init' })
    workerRef.current = worker
    worker.onmessage = (e: MessageEvent) => {
      const msg = e.data as {
        type: string
        move?: string
        data?: { type: string; value: number }
      }
      if (msg.type === 'evaluation' && msg.data) {
        const v = msg.data.type === 'mate' ? Math.sign(msg.data.value) * 10000 : msg.data.value
        setEvalCp(v)
      }
      if (msg.type === 'bestmove' && msg.move && msg.move !== '(none)') {
        const uci = msg.move
        const from = algebraicToSquare(uci.slice(0, 2))
        const to = algebraicToSquare(uci.slice(2, 4))
        const promo = uci[4] as PromotionPiece | undefined
        const prevBoard = getBoard()
        const ok = makeMove(from, to, promo)
        setAiThinking(false)
        if (ok) refresh({ prevBoard })
      }
    }
    return () => {
      worker.postMessage({ type: 'quit' })
      worker.terminate()
      workerRef.current = null
    }
  }, [refresh])

  const requestAiMove = useCallback(() => {
    if (!workerRef.current || !snap) return
    setAiThinking(true)
    workerRef.current.postMessage({ type: 'position', data: `fen ${getFen()}` })
    workerRef.current.postMessage({
      type: 'go',
      data: `depth ${DEPTH[difficulty]}`,
    })
  }, [snap, difficulty])

  // Trigger AI when it's the computer's turn
  useEffect(() => {
    if (!ready || !snap || screen !== 'play' || mode !== 'ai') return
    if (snap.status === 'checkmate' || snap.status === 'stalemate') return
    const aiColor: PlayerColor = playerSide === 'white' ? 'black' : 'white'
    if (snap.turn !== aiColor || aiThinking) return
    const t = window.setTimeout(() => requestAiMove(), 350)
    return () => window.clearTimeout(t)
  }, [ready, snap, screen, mode, playerSide, aiThinking, requestAiMove])

  const tryMove = useCallback(
    (from: number, to: number, promotion?: PromotionPiece) => {
      if (!snap) return false
      if (mode === 'ai') {
        const human: PlayerColor = playerSide
        if (snap.turn !== human || aiThinking) return false
      }
      if (snap.status === 'checkmate' || snap.status === 'stalemate') return false

      const board = snap.board
      const piece = board[from]
      const needsPromo =
        (piece === 'P' && Math.floor(to / 8) === 7) ||
        (piece === 'p' && Math.floor(to / 8) === 0)
      if (needsPromo && !promotion) {
        setPendingPromotion({ from, to })
        return false
      }

      const prevBoard = board
      const ok = makeMove(from, to, promotion)
      if (ok) {
        setPendingPromotion(null)
        refresh({ prevBoard })
      }
      return ok
    },
    [snap, mode, playerSide, aiThinking, refresh],
  )

  const completePromotion = useCallback(
    (piece: PromotionPiece) => {
      if (!pendingPromotion) return
      tryMove(pendingPromotion.from, pendingPromotion.to, piece)
    },
    [pendingPromotion, tryMove],
  )

  const getMoves = useCallback((from: number): LegalMove[] => {
    return getLegalMoves(from)
  }, [])

  const newGame = useCallback(
    (opts?: { mode?: GameMode; side?: PlayerSide; difficulty?: Difficulty }) => {
      if (opts?.mode) setMode(opts.mode)
      if (opts?.side) setPlayerSide(opts.side)
      if (opts?.difficulty) setDifficulty(opts.difficulty)
      restartGame()
      setPendingPromotion(null)
      setAiThinking(false)
      setEvalCp(0)
      const board = getBoard()
      const initial = boardToPieces(board, [])
      piecesRef.current = initial
      setPieces(initial)
      setSnap({
        board,
        turn: getCurrentTurn(),
        status: getGameStatus(),
        history: [],
        lastMove: null,
        undoAvailable: false,
        fen: getFen(),
      })
      setScreen('play')
    },
    [],
  )

  const handleUndo = useCallback(() => {
    // In AI mode undo twice so player moves again
    const prevBoard = getBoard()
    if (!undoMove()) return
    if (mode === 'ai') undoMove()
    setPendingPromotion(null)
    setAiThinking(false)
    refresh({ prevBoard, silent: true })
    play('move')
  }, [mode, refresh, play])

  const checkSquare =
    snap && (snap.status === 'check' || snap.status === 'checkmate')
      ? snap.board.findIndex((p) =>
          snap.turn === 'white' ? p === 'K' : p === 'k',
        )
      : -1

  return {
    ready,
    error,
    snap,
    pieces: pieces.filter((p) => !p.isCaptured),
    capturedAnimating: pieces.filter((p) => p.isCaptured),
    mode,
    setMode,
    difficulty,
    setDifficulty,
    playerSide,
    setPlayerSide,
    aiThinking,
    muted,
    setMuted,
    volume,
    setVolume,
    evalCp,
    screen,
    setScreen,
    pendingPromotion,
    setPendingPromotion,
    tryMove,
    completePromotion,
    getMoves,
    newGame,
    handleUndo,
    checkSquare,
    squareToAlgebraic,
  }
}
