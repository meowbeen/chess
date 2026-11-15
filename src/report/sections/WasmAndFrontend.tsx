import { CodeBlock } from '../CodeBlock'
import { ReportPage } from '../ReportPage'
import { WasmFlowDiagram } from '../Diagrams'

export function WasmSection() {
  return (
    <>
      <ReportPage id="wasm" notation="O-O">
        <p className="rp-chapter-mark">
          <span className="rp-chapter-mark__piece">♝</span> Chapter 03
        </p>
        <h1 className="rp-h1">WebAssembly — Connecting C++ to the Web</h1>

        <p className="rp-lead">
          WebAssembly (WASM) is not a second chess engine. It is the compilation target and
          runtime that lets our existing C++ <code>ChessEngine</code> execute inside the
          browser at near-native speed, with a JavaScript-callable API.
        </p>

        <h2 className="rp-h2">Why WebAssembly?</h2>
        <p className="rp-p">
          Re-writing chess rules in TypeScript would duplicate logic and risk divergence.
          Keeping rules in C++ preserves the Programming Fundamentals core of the course
          project while still shipping a modern web UI. Emscripten’s Embind layer exposes
          selected functions without hand-written glue for every call.
        </p>

        <h2 className="rp-h2">Compilation pipeline</h2>
        <p className="rp-p">
          <code>cpp/build.sh</code> invokes <code>em++</code> on{' '}
          <code>chess_engine.cpp</code> and <code>bindings.cpp</code> with C++17,{' '}
          <code>--bind</code>, modularised ES output named <code>createChessModule</code>,
          web environment only, and allow-memory-growth. Artefacts land in{' '}
          <code>src/engine/wasm/</code> (and a copy under <code>public/wasm/</code>).
        </p>

        <CodeBlock file="cpp/build.sh" language="text">{`
em++ \\
  chess_engine.cpp bindings.cpp \\
  -O2 -std=c++17 --bind \\
  -s MODULARIZE=1 \\
  -s EXPORT_ES6=1 \\
  -s EXPORT_NAME="createChessModule" \\
  -s ENVIRONMENT=web \\
  -s ALLOW_MEMORY_GROWTH=1 \\
  -s FILESYSTEM=0 \\
  -o ../src/engine/wasm/chess.js
`}</CodeBlock>

        <h2 className="rp-h2">Bindings &amp; exposed API</h2>
        <p className="rp-p">
          <code>bindings.cpp</code> keeps a single static <code>ChessEngine</code> instance
          and wraps methods for Embind. Promotion arrives from JavaScript as an ASCII code
          (<code>'q'</code>, <code>'r'</code>, <code>'b'</code>, <code>'n'</code>) or{' '}
          <code>0</code> for default/none.
        </p>

        <CodeBlock file="cpp/bindings.cpp" language="cpp">{`
EMSCRIPTEN_BINDINGS(chess_module) {
    function("initializeGame", &initializeGame);
    function("getBoard", &getBoard);
    function("getFen", &getFen);
    function("getCurrentTurn", &getCurrentTurn);
    function("getGameStatus", &getGameStatus);
    function("getMoveHistory", &getMoveHistory);
    function("getLastMove", &getLastMove);
    function("getLegalMoves", &getLegalMoves);
    function("getAllLegalMoves", &getAllLegalMoves);
    function("makeMove", &makeMove);
    function("undoMove", &undoMove);
    function("canUndo", &canUndo);
    function("getEnPassantSquare", &getEnPassantSquare);
}
`}</CodeBlock>
      </ReportPage>

      <ReportPage id="wasm-bridge" notation="O-O">
        <p className="rp-chapter-mark">
          <span className="rp-chapter-mark__piece">♝</span> Chapter 03 · continued
        </p>
        <h1 className="rp-h1">JS Bridge &amp; Request Flow</h1>

        <div className="rp-table-wrap">
          <table className="rp-table">
            <thead>
              <tr>
                <th>JS name</th>
                <th>Returns</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>getBoard</code></td>
                <td>64-char string</td>
                <td>Piece placement for rendering</td>
              </tr>
              <tr>
                <td><code>getLegalMoves(from)</code></td>
                <td>JSON array</td>
                <td>Destinations (+ optional promotion)</td>
              </tr>
              <tr>
                <td><code>makeMove(from,to,promo)</code></td>
                <td>boolean</td>
                <td>Validate &amp; apply</td>
              </tr>
              <tr>
                <td><code>getGameStatus</code></td>
                <td>status string</td>
                <td>playing / check / checkmate / stalemate</td>
              </tr>
              <tr>
                <td><code>getFen</code></td>
                <td>FEN string</td>
                <td>AI / analysis bridge</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 className="rp-h2">TypeScript bridge</h2>
        <p className="rp-p">
          <code>src/engine/chessEngine.ts</code> loads the modular factory, resolves the{' '}
          <code>.wasm</code> URL through Vite, and forwards typed helpers. JSON strings from
          C++ are parsed once at the boundary so React components never touch raw Embind
          types.
        </p>

        <CodeBlock file="src/engine/chessEngine.ts" language="ts">{`
export async function initEngine(): Promise<void> {
  const m = await loadModule();
  m.initializeGame();
}

export function makeMove(from: number, to: number, promotion?: PromotionPiece): boolean {
  const code = promotion ? promotion.charCodeAt(0) : 0;
  return requireModule().makeMove(from, to, code);
}
`}</CodeBlock>

        <h2 className="rp-h2">Initialisation &amp; errors</h2>
        <p className="rp-p">
          <code>useGame</code> calls <code>initEngine()</code> on mount. Failures surface in
          the UI; <code>requireModule()</code> throws if the engine never initialised.
        </p>

        <WasmFlowDiagram />
      </ReportPage>
    </>
  )
}

export function ReactSection() {
  return (
    <ReportPage id="react" notation="exd6 e.p.">
      <p className="rp-chapter-mark">
        <span className="rp-chapter-mark__piece">♛</span> Chapter 04
      </p>
      <h1 className="rp-h1">React Frontend — User Interface &amp; Interaction</h1>

      <p className="rp-lead">
        The frontend presents engine state; it does not decide legality. Screen flow is a
        simple state machine (<code>menu</code> ↔ <code>play</code>) inside{' '}
        <code>useGame</code>, not a router-driven multi-page app.
      </p>

      <h2 className="rp-h2">Application structure</h2>
      <p className="rp-p">
        <code>main.tsx</code> mounts the root. <code>App.tsx</code> always hosts the R3F{' '}
        <code>Canvas</code> once the engine is ready, then overlays{' '}
        <code>MenuScreen</code> or the play HUD. Supporting UI lives under{' '}
        <code>src/components/ui/</code> (menu, HUD, promotion picker). Legacy 2D components
        (<code>ChessBoard.tsx</code>, <code>MoveHistory.tsx</code>,{' '}
        <code>PromotionDialog.tsx</code>) remain in the tree but are not wired into{' '}
        <code>App</code>.
      </p>

      <h2 className="rp-h2">State management</h2>
      <p className="rp-p">
        All game state is local React state inside <code>useGame</code>: readiness/error,
        a <code>Snapshot</code> (board, turn, status, history, last move, undo flag, FEN),
        animated <code>pieces</code>, mode (<code>local</code> | <code>ai</code>),
        difficulty, player side, AI thinking flag, pending promotion, evaluation, and
        audio preferences. There is no Redux or global store.
      </p>

      <h2 className="rp-h2">Selection, legal moves, execution</h2>
      <ul className="rp-list">
        <li>
          <code>Board.tsx</code> tracks <code>selected</code> and <code>targets</code>.
        </li>
        <li>
          Selecting an owned piece calls <code>getLegalMoves(sq)</code> via the parent and
          highlights destinations (dots for empty squares, rings for captures).
        </li>
        <li>
          Clicking or dragging onto a target invokes <code>onMove</code> →{' '}
          <code>tryMove</code> → WASM <code>makeMove</code>.
        </li>
        <li>
          Promotion to the last rank without a chosen piece sets{' '}
          <code>pendingPromotion</code>; <code>PromotionPicker</code> completes the move.
        </li>
      </ul>

      <h2 className="rp-h2">History, status, undo, restart</h2>
      <p className="rp-p">
        After every successful mutation, <code>refresh()</code> re-reads board, turn,
        status, SAN history, last move, undo availability, and FEN from the engine.
        Checkmate triggers confetti and a banner. Undo calls <code>undoMove()</code> once
        in local mode, or twice in AI mode so the human recovers their previous turn.
        Restart re-initialises the engine and returns to play with the same settings.
      </p>

      <h2 className="rp-h2">AI mode (secondary)</h2>
      <p className="rp-p">
        When it is the engine’s colour to move, a Stockfish web worker receives the FEN
        and a depth mapped from difficulty (5 / 10 / 15). The best move is converted from
        algebraic notation to square indices and submitted through the same{' '}
        <code>makeMove</code> path — so AI moves are still validated by C++.
      </p>
    </ReportPage>
  )
}
