export function ArchitectureDiagram() {
  return (
    <figure className="rp-figure">
      <div className="rp-figure__frame">
        <svg viewBox="0 0 760 320" role="img" aria-label="System architecture diagram" width="100%">
          <defs>
            <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#2a2118" />
            </marker>
          </defs>

          <rect x="20" y="30" width="200" height="120" rx="14" fill="#fffdf8" stroke="#2a2118" strokeWidth="2" />
          <text x="120" y="68" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontSize="13" fontWeight="700" fill="#2f5bff">
            React Frontend
          </text>
          <text x="120" y="92" textAnchor="middle" fontFamily="Source Serif 4, serif" fontSize="12" fill="#5a4d40">
            App · useGame · HUD
          </text>
          <text x="120" y="112" textAnchor="middle" fontFamily="Source Serif 4, serif" fontSize="12" fill="#5a4d40">
            R3F Scene / Board
          </text>

          <rect x="280" y="30" width="200" height="120" rx="14" fill="#eef2ff" stroke="#2a2118" strokeWidth="2" />
          <text x="380" y="68" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontSize="13" fontWeight="700" fill="#2f5bff">
            WASM Bridge
          </text>
          <text x="380" y="92" textAnchor="middle" fontFamily="Source Serif 4, serif" fontSize="12" fill="#5a4d40">
            chessEngine.ts
          </text>
          <text x="380" y="112" textAnchor="middle" fontFamily="Source Serif 4, serif" fontSize="12" fill="#5a4d40">
            Embind · chess.js
          </text>

          <rect x="540" y="30" width="200" height="120" rx="14" fill="#2a2118" stroke="#141414" strokeWidth="2" />
          <text x="640" y="68" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontSize="13" fontWeight="700" fill="#ffe14d">
            C++ Engine
          </text>
          <text x="640" y="92" textAnchor="middle" fontFamily="Source Serif 4, serif" fontSize="12" fill="#f3ebe0">
            ChessEngine class
          </text>
          <text x="640" y="112" textAnchor="middle" fontFamily="Source Serif 4, serif" fontSize="12" fill="#f3ebe0">
            Rules · State · Undo
          </text>

          <line x1="220" y1="90" x2="280" y2="90" stroke="#2a2118" strokeWidth="2" markerEnd="url(#arrow)" />
          <line x1="480" y1="90" x2="540" y2="90" stroke="#2a2118" strokeWidth="2" markerEnd="url(#arrow)" />

          <rect x="120" y="200" width="520" height="88" rx="14" fill="#fffdf8" stroke="#2a2118" strokeWidth="2" />
          <text x="380" y="238" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontSize="13" fontWeight="700" fill="#6b4f35">
            Optional: Stockfish Worker
          </text>
          <text x="380" y="262" textAnchor="middle" fontFamily="Source Serif 4, serif" fontSize="12" fill="#5a4d40">
            AI move suggestions &amp; evaluation only — never the source of chess legality
          </text>

          <line x1="120" y1="150" x2="200" y2="200" stroke="#8b6344" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1="640" y1="150" x2="560" y2="200" stroke="#8b6344" strokeWidth="1.5" strokeDasharray="4 4" />
        </svg>
      </div>
      <figcaption>
        <strong>Figure 1.</strong> Layered architecture: React presents state; the TypeScript/WASM bridge
        forwards calls; the C++ <em>ChessEngine</em> owns all rules.
      </figcaption>
    </figure>
  )
}

export function WasmFlowDiagram() {
  return (
    <figure className="rp-figure">
      <div className="rp-figure__frame">
        <svg viewBox="0 0 760 200" role="img" aria-label="WASM request-response flow" width="100%">
          <defs>
            <marker id="arrow2" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#2f5bff" />
            </marker>
          </defs>

          {[
            { x: 30, label: 'UI event', sub: 'click / drag' },
            { x: 190, label: 'useGame', sub: 'tryMove / refresh' },
            { x: 350, label: 'chessEngine.ts', sub: 'JS wrapper' },
            { x: 510, label: 'WASM module', sub: 'Embind API' },
            { x: 650, label: 'C++ engine', sub: 'makeMove…' },
          ].map((n) => (
            <g key={n.x}>
              <rect x={n.x} y="70" width="100" height="70" rx="12" fill="#fffdf8" stroke="#2a2118" strokeWidth="1.8" />
              <text x={n.x + 50} y="100" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontSize="11" fontWeight="700" fill="#2a2118">
                {n.label}
              </text>
              <text x={n.x + 50} y="120" textAnchor="middle" fontFamily="Source Serif 4, serif" fontSize="10" fill="#5a4d40">
                {n.sub}
              </text>
            </g>
          ))}

          <line x1="130" y1="105" x2="190" y2="105" stroke="#2f5bff" strokeWidth="2" markerEnd="url(#arrow2)" />
          <line x1="290" y1="105" x2="350" y2="105" stroke="#2f5bff" strokeWidth="2" markerEnd="url(#arrow2)" />
          <line x1="450" y1="105" x2="510" y2="105" stroke="#2f5bff" strokeWidth="2" markerEnd="url(#arrow2)" />
          <line x1="610" y1="105" x2="650" y2="105" stroke="#2f5bff" strokeWidth="2" markerEnd="url(#arrow2)" />

          <path d="M700 145 C700 175, 80 175, 80 145" fill="none" stroke="#8b6344" strokeWidth="1.8" strokeDasharray="5 4" markerEnd="url(#arrow2)" />
          <text x="380" y="198" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontSize="11" fill="#6b4f35">
            Response: bool / JSON string / board string → React snapshot
          </text>
        </svg>
      </div>
      <figcaption>
        <strong>Figure 2.</strong> Request–response path from a player action to the C++ engine and back.
      </figcaption>
    </figure>
  )
}

export function SequenceDiagram() {
  const actors = ['Player', 'Board.tsx', 'useGame', 'WASM', 'ChessEngine']
  const xs = [70, 210, 350, 490, 630]
  const steps: { from: number; to: number; y: number; label: string; back?: boolean }[] = [
    { from: 0, to: 1, y: 70, label: 'select square / piece' },
    { from: 1, to: 2, y: 95, label: 'getLegalMoves(from)' },
    { from: 2, to: 3, y: 120, label: 'getLegalMoves(from)' },
    { from: 3, to: 4, y: 145, label: 'generateLegalMoves' },
    { from: 4, to: 3, y: 170, label: 'JSON destinations', back: true },
    { from: 3, to: 1, y: 195, label: 'targets[]', back: true },
    { from: 0, to: 1, y: 220, label: 'choose destination' },
    { from: 1, to: 2, y: 245, label: 'onMove(from, to)' },
    { from: 2, to: 3, y: 270, label: 'makeMove(from, to, promo)' },
    { from: 3, to: 4, y: 295, label: 'validate + apply' },
    { from: 4, to: 3, y: 320, label: 'true / false', back: true },
    { from: 2, to: 3, y: 345, label: 'refresh snapshot APIs' },
    { from: 2, to: 1, y: 370, label: 'updated pieces / status', back: true },
  ]

  return (
    <figure className="rp-figure">
      <div className="rp-figure__frame">
        <svg viewBox="0 0 760 410" role="img" aria-label="Move sequence diagram" width="100%">
          <defs>
            <marker id="seq-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#2f5bff" />
            </marker>
          </defs>
          {actors.map((a, i) => (
            <g key={a}>
              <rect x={xs[i] - 48} y="12" width="96" height="28" rx="8" fill="#eef2ff" stroke="#2a2118" strokeWidth="1.4" />
              <text x={xs[i]} y="31" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontSize="11" fontWeight="700" fill="#2a2118">
                {a}
              </text>
              <line x1={xs[i]} y1="40" x2={xs[i]} y2="395" stroke="#cfc4b4" strokeWidth="1.2" strokeDasharray="3 3" />
            </g>
          ))}
          {steps.map((s) => {
            const x1 = xs[s.from]
            const x2 = xs[s.to]
            const mid = (x1 + x2) / 2
            return (
              <g key={`${s.y}-${s.label}`}>
                <line
                  x1={x1}
                  y1={s.y}
                  x2={x2}
                  y2={s.y}
                  stroke={s.back ? '#8b6344' : '#2f5bff'}
                  strokeWidth="1.6"
                  markerEnd="url(#seq-arrow)"
                />
                <text x={mid} y={s.y - 5} textAnchor="middle" fontFamily="Source Serif 4, serif" fontSize="9.5" fill="#5a4d40">
                  {s.label}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
      <figcaption>
        <strong>Figure 3.</strong> Sequence for selecting a piece, querying legal moves, and committing a move.
      </figcaption>
    </figure>
  )
}

export function BoardIndexDiagram() {
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
  return (
    <figure className="rp-figure">
      <div className="rp-figure__frame" style={{ maxWidth: 260, margin: '0 auto' }}>
        <svg viewBox="0 0 280 300" role="img" aria-label="Board indexing diagram" width="100%">
          {Array.from({ length: 8 }, (_, rank) =>
            Array.from({ length: 8 }, (_, file) => {
              const sq = rank * 8 + file
              const dark = (rank + file) % 2 === 0
              const x = 30 + file * 28
              const y = 250 - rank * 28
              return (
                <g key={sq}>
                  <rect x={x} y={y} width="28" height="28" fill={dark ? '#8b6344' : '#e8dcc8'} stroke="#2a2118" strokeWidth="0.4" />
                  {(sq === 0 || sq === 4 || sq === 63 || sq === 12) && (
                    <text
                      x={x + 14}
                      y={y + 18}
                      textAnchor="middle"
                      fontFamily="IBM Plex Mono, monospace"
                      fontSize="9"
                      fill={dark ? '#fffdf8' : '#2a2118'}
                    >
                      {sq}
                    </text>
                  )}
                </g>
              )
            }),
          )}
          {files.map((f, i) => (
            <text key={f} x={44 + i * 28} y="292" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontSize="11" fill="#5a4d40">
              {f}
            </text>
          ))}
          {Array.from({ length: 8 }, (_, r) => (
            <text key={r} x="16" y={268 - r * 28} textAnchor="middle" fontFamily="Fredoka, sans-serif" fontSize="11" fill="#5a4d40">
              {r + 1}
            </text>
          ))}
        </svg>
      </div>
      <figcaption>
        <strong>Figure 4.</strong> Square indexing used by the engine: <code>square = rank × 8 + file</code>, with{' '}
        <code>a1 = 0</code> and <code>h8 = 63</code>. Highlighted indices include e2 (12) and e1 (4).
      </figcaption>
    </figure>
  )
}
