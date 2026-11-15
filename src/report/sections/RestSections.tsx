import { SequenceDiagram } from '../Diagrams'
import { ReportPage } from '../ReportPage'

export function RenderingSection() {
  return (
    <>
      <ReportPage id="rendering" notation="bxa8=Q">
        <p className="rp-chapter-mark">
          <span className="rp-chapter-mark__piece">♟</span> Chapter 05
        </p>
        <h1 className="rp-h1">3D Rendering &amp; Assets</h1>

        <p className="rp-lead">
          Visuals are implemented with Three.js through React Three Fiber and Drei. The
          scene visualises engine state; it does not invent chess rules.
        </p>

        <h2 className="rp-h2">Board construction</h2>
        <p className="rp-p">
          <code>Board.tsx</code> builds an 8×8 grid of <code>RoundedBox</code> squares.
          World coordinates map file/rank to <code>x = file − 3.5</code> and{' '}
          <code>z = 7 − rank − 3.5</code>, matching <code>squareToWorld</code> in the
          TypeScript bridge. A two-layer plinth (walnut and dark rim) sits beneath the
          squares. Legal targets, last-move highlights, and check emphasis are material
          overlays driven by React state.
        </p>

        <h2 className="rp-h2">Piece models</h2>
        <p className="rp-p">
          <code>Piece.tsx</code> loads a remote Staunton GLTF set from the open-source
          VkChess.net project:
        </p>
        <div className="rp-callout">
          <strong>Sourced asset.</strong>{' '}
          <code>https://raw.githubusercontent.com/jpbruyere/VkChess.net/master/data/models/chess.gltf</code>
          — geometries for pawn, rook, knight, bishop, queen, and king. Materials are
          replaced in code with unified <code>meshPhysicalMaterial</code> colours; the repo
          does not vendor a local <code>.gltf</code>/<code>.glb</code>.
        </div>

        <h2 className="rp-h2">Materials, lighting, camera</h2>
        <ul className="rp-list">
          <li>
            <code>Scene.tsx</code>: gradient sky, cloud sprites, fog, Drei{' '}
            <code>Environment</code> preset <code>"dawn"</code>.
          </li>
          <li>
            Hemisphere + ambient + warm directional shadows + cool fill + blue under-board point.
          </li>
          <li>
            Camera near <code>[±0.4, 7.8, ±11.4]</code>, FOV 38, ACES filmic tone mapping.
          </li>
          <li>
            <code>OrbitControls</code> without pan; disabled while dragging; camera rig on
            turn/side flips.
          </li>
        </ul>
      </ReportPage>

      <ReportPage id="rendering-assets" notation="bxa8=Q">
        <p className="rp-chapter-mark">
          <span className="rp-chapter-mark__piece">♟</span> Chapter 05 · continued
        </p>
        <h1 className="rp-h1">Interaction &amp; Asset Inventory</h1>

        <h2 className="rp-h2">Interaction with React state</h2>
        <p className="rp-p">
          Each <code>PieceState</code> from <code>useGame</code> becomes a{' '}
          <code>Piece</code> instance. Stable IDs keep animations coherent across refreshes;
          captured pieces briefly remain for a toss/fade animation (~2.2s). Drag uses pointer
          events and <code>worldToSquare</code> to resolve drop targets.
        </p>

        <h2 className="rp-h2">Other assets</h2>
        <div className="rp-table-wrap">
          <table className="rp-table">
            <thead>
              <tr>
                <th>Asset</th>
                <th>Origin</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>3D Staunton GLTF</td>
                <td>Sourced (VkChess.net)</td>
                <td>Remote URL; materials overridden in code</td>
              </tr>
              <tr>
                <td>App icons</td>
                <td>Project <code>public/assets/</code>, <code>build/</code></td>
                <td>PNG / ICNS / ICO for web &amp; Electron</td>
              </tr>
              <tr>
                <td>Fonts</td>
                <td>Google Fonts</td>
                <td>Fredoka, Lilita One (UI branding)</td>
              </tr>
              <tr>
                <td>Sounds</td>
                <td>Project sound assets via <code>useSounds</code></td>
                <td>Move / capture / checkmate cues</td>
              </tr>
              <tr>
                <td>Sky / clouds</td>
                <td>Implemented in code</td>
                <td>Shader sky + canvas-generated sprites</td>
              </tr>
              <tr>
                <td>2D SVG pieces</td>
                <td>Inline in unused <code>ChessPieces.tsx</code></td>
                <td>Not used by the live 3D App path</td>
              </tr>
            </tbody>
          </table>
        </div>
      </ReportPage>
    </>
  )
}

export function WorkflowSection() {
  return (
    <ReportPage id="workflow" notation="…">
      <p className="rp-chapter-mark">
        <span className="rp-chapter-mark__piece">♞</span> Chapter 06
      </p>
      <h1 className="rp-h1">System Workflow</h1>

      <p className="rp-lead">
        The following walkthrough mirrors the live path when a human plays a move on the
        3D board.
      </p>

      <ol className="rp-list">
        <li>The player pointer-downs on a piece or square in <code>Board.tsx</code> / <code>Piece.tsx</code>.</li>
        <li>If the piece belongs to the side to move (and interaction is allowed), the square index becomes <code>selected</code>.</li>
        <li>The board requests legal destinations through <code>getMoves(sq)</code>, which reaches WASM <code>getLegalMoves</code>.</li>
        <li>The C++ engine runs <code>generateLegalMoves</code> for the side to move and filters to the requested origin.</li>
        <li>JSON destinations return to TypeScript; empty targets show dots, occupied targets show rings.</li>
        <li>The player clicks a highlighted square or completes a drag onto one.</li>
        <li><code>tryMove(from, to)</code> may open the promotion picker; otherwise it calls <code>makeMove</code>.</li>
        <li>The engine validates against the legal list, applies board updates (including EP/castling/promotion), flips the turn, and updates status.</li>
        <li><code>refresh()</code> pulls board, FEN, history, last move, and status into React state and remaps <code>pieces</code>.</li>
        <li>R3F re-renders positions; move/capture animations play; the HUD updates turn, eval (AI), and SAN list.</li>
      </ol>

      <SequenceDiagram />
    </ReportPage>
  )
}

export function TestingSection() {
  return (
    <>
      <ReportPage id="testing" notation="1–0">
        <p className="rp-chapter-mark">
          <span className="rp-chapter-mark__piece">♚</span> Chapter 07
        </p>
        <h1 className="rp-h1">Testing &amp; Validation</h1>

        <p className="rp-lead">
          Native engine tests live in <code>cpp/test_engine.cpp</code> and are run with{' '}
          <code>npm run test:engine</code> (g++ against the engine sources). Assertions print{' '}
          <code>OK:</code> / abort on <code>FAIL:</code>.
        </p>

        <div className="rp-callout">
          <strong>Evidence note.</strong> The cases below are implemented in the repository.
          This report does not claim a specific CI run result unless tests are executed and
          recorded at submission time.
        </div>

        <h2 className="rp-h2">Automated cases in <code>test_engine.cpp</code></h2>
        <div className="rp-table-wrap">
          <table className="rp-table">
            <thead>
              <tr>
                <th>Area</th>
                <th>What is asserted</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Start position</td>
                <td>White to move; board length 64; pawn on e2</td>
                <td>Implemented</td>
              </tr>
              <tr>
                <td>Normal move + undo</td>
                <td>e2–e4; turn flip; EP target; undo restores</td>
                <td>Implemented</td>
              </tr>
              <tr>
                <td>Checkmate</td>
                <td>Scholar’s mate → <code>checkmate</code>; further moves rejected</td>
                <td>Implemented</td>
              </tr>
              <tr>
                <td>Castling</td>
                <td>Kingside both colours; queenside White</td>
                <td>Implemented</td>
              </tr>
              <tr>
                <td>En passant</td>
                <td>Target square, capture removal, undo restore</td>
                <td>Implemented</td>
              </tr>
              <tr>
                <td>Promotion</td>
                <td>Promote to queen and knight; undo restores rook</td>
                <td>Implemented</td>
              </tr>
              <tr>
                <td>Illegal king moves</td>
                <td>Blocked e2; cannot capture own bishop</td>
                <td>Implemented</td>
              </tr>
              <tr>
                <td>Post-mate undo</td>
                <td>Status returns to playing/check; White to move</td>
                <td>Implemented</td>
              </tr>
              <tr>
                <td>Stalemate position</td>
                <td>Dedicated crafted stalemate</td>
                <td>Not present</td>
              </tr>
              <tr>
                <td>WASM JSON helpers</td>
                <td>Direct tests of getLegalMoves JSON, etc.</td>
                <td>Not covered</td>
              </tr>
            </tbody>
          </table>
        </div>
      </ReportPage>

      <ReportPage id="testing-manual" notation="1–0">
        <p className="rp-chapter-mark">
          <span className="rp-chapter-mark__piece">♚</span> Chapter 07 · continued
        </p>
        <h1 className="rp-h1">Proposed Manual UI Checks</h1>
        <p className="rp-p">
          Recommended interactive validations of the React/3D layer — label as proposed
          unless performed and dated by the team:
        </p>
        <ul className="rp-list">
          <li>Select a piece → only engine-legal squares highlight.</li>
          <li>Attempt an illegal drop → move rejected, board unchanged.</li>
          <li>Capture animation plays; SAN list updates.</li>
          <li>Promotion picker appears on last-rank pawn moves.</li>
          <li>Check king square tint; checkmate banner + confetti.</li>
          <li>Undo / restart restore expected positions.</li>
          <li>AI mode: Stockfish move still passes through C++ <code>makeMove</code>.</li>
        </ul>
      </ReportPage>
    </>
  )
}

export function ChallengesSection() {
  return (
    <ReportPage id="challenges" notation="½–½">
      <p className="rp-chapter-mark">
        <span className="rp-chapter-mark__piece">♝</span> Chapter 08
      </p>
      <h1 className="rp-h1">Challenges &amp; Learning Outcomes</h1>

      <h2 className="rp-h2">Implementing chess rules in C++</h2>
      <p className="rp-p">
        Special moves couple otherwise separate subsystems: castling needs rights, empty
        path, and attack checks; en passant needs a ephemeral target square; promotion
        multiplies move objects. Structuring these as focused helpers taught modular
        design beyond single-file beginner programs.
      </p>

      <h2 className="rp-h2">Move validation &amp; consistent state</h2>
      <p className="rp-p">
        The generate-then-simulate filter for king safety forced careful apply/revert
        symmetry. Bugs in undo (especially EP and castling) surface as illegal positions
        after “take back,” reinforcing why <code>UndoState</code> snapshots every flag.
      </p>

      <h2 className="rp-h2">C++ in the browser</h2>
      <p className="rp-p">
        Toolchain setup (Emscripten, Python requirements for emsdk, modular ES exports)
        was a practical systems challenge adjacent to language fundamentals. Embind made
        the API boundary explicit: strings and integers cross the bridge; rich C++ types
        stay inside the module.
      </p>

      <h2 className="rp-h2">React ↔ WASM ↔ 3D</h2>
      <p className="rp-p">
        Keeping a single source of truth meant resisting the temptation to “also check”
        moves in JavaScript. The 3D layer added coordinate mapping and interaction
        gating (AI thinking, promotion pending, game over) without altering engine
        semantics.
      </p>

      <h2 className="rp-h2">PF takeaways</h2>
      <ul className="rp-list">
        <li>Enums and structs clarify problem domains better than parallel primitive variables.</li>
        <li>Functions with clear pre/postconditions (makeMove returns bool) simplify callers.</li>
        <li>Arrays + loops remain powerful when the domain is fixed (64 squares).</li>
        <li>Algorithms matter: legality is not “does the piece move that way?” alone — king safety closes the loop.</li>
      </ul>
    </ReportPage>
  )
}

export function ConclusionSection() {
  return (
    <ReportPage id="conclusion" notation="0–1">
      <p className="rp-chapter-mark">
        <span className="rp-chapter-mark__piece">♛</span> Chapter 09
      </p>
      <h1 className="rp-h1">Conclusion &amp; Future Improvements</h1>

      <p className="rp-lead">
        <em>In The Sky — Chess 3D</em> delivers a complete rules engine in C++, runs that
        engine in the browser through WebAssembly, and presents an interactive 3D board
        through React Three Fiber — without re-implementing chess legality in the UI.
      </p>

      <h2 className="rp-h2">Completed achievements</h2>
      <ul className="rp-list">
        <li>Array-based C++ engine with legal generation, checkmate/stalemate, castling, en passant, promotion, SAN history, and undo.</li>
        <li>Emscripten build producing a modular WASM module consumed by TypeScript.</li>
        <li>React game loop with local and optional Stockfish AI modes.</li>
        <li>3D scene with orbit camera, animated pieces, menu/HUD, and promotion UI.</li>
        <li>Native smoke tests covering critical rule paths.</li>
        <li>Optional Electron packaging for desktop distribution.</li>
      </ul>

      <h2 className="rp-h2">Proposed enhancements (not claimed as done)</h2>
      <ul className="rp-list">
        <li>Dedicated stalemate fixture in the automated suite; broader WASM-level tests.</li>
        <li>Fifty-move rule and threefold repetition (FEN half-move clock is currently fixed at 0).</li>
        <li>Full SAN disambiguation when two identical pieces can reach the same square.</li>
        <li>Vendoring the GLTF set and Stockfish binaries for fully offline installs.</li>
        <li>Online multiplayer (explicitly out of scope today).</li>
        <li>Deeper AI UX (move hints, opening books) still grounded on the C++ legality layer.</li>
      </ul>

      <div className="rp-divider" aria-hidden />

      <p className="rp-p">
        For a Programming Fundamentals course, the lasting result is not only a playable
        game, but a concrete demonstration that introductory constructs — types, control
        flow, arrays, functions, and structured data — scale to a full rules system when
        organised with care.
      </p>
    </ReportPage>
  )
}

export function ReferencesSection() {
  return (
    <ReportPage id="references" notation="fin.">
      <p className="rp-chapter-mark">
        <span className="rp-chapter-mark__piece">♜</span> Chapter 10
      </p>
      <h1 className="rp-h1">References</h1>

      <p className="rp-p">
        References below correspond to technologies and assets actually used in this
        repository.
      </p>

      <ol className="rp-list">
        <li>
          ISO C++ / cppreference — language reference for C++17 features used in the engine
          (<code>std::array</code>, <code>std::vector</code>, enums, classes).{' '}
          <em>https://en.cppreference.com/</em>
        </li>
        <li>
          WebAssembly — core concepts for portable binary instruction format.{' '}
          <em>https://webassembly.org/</em>
        </li>
        <li>
          Emscripten Documentation — Embind, modularize, and <code>em++</code> flags used
          in <code>cpp/build.sh</code>. <em>https://emscripten.org/docs/</em>
        </li>
        <li>
          React Documentation — components, hooks, and state as used in <code>App</code> /{' '}
          <code>useGame</code>. <em>https://react.dev/</em>
        </li>
        <li>
          Three.js Documentation — scenes, materials, lights, loaders.{' '}
          <em>https://threejs.org/docs/</em>
        </li>
        <li>
          React Three Fiber — React renderer for Three.js.{' '}
          <em>https://docs.pmnd.rs/react-three-fiber</em>
        </li>
        <li>
          Drei — helpers (<code>OrbitControls</code>, <code>useGLTF</code>,{' '}
          <code>RoundedBox</code>, <code>Environment</code>).{' '}
          <em>https://github.com/pmndrs/drei</em>
        </li>
        <li>
          Vite — frontend tooling and WASM asset URL handling.{' '}
          <em>https://vitejs.dev/</em>
        </li>
        <li>
          Stockfish — optional UCI engine used only for AI move suggestion / evaluation
          (worker integration). <em>https://stockfishchess.org/</em>
        </li>
        <li>
          JpBruyere / VkChess.net — sourced Staunton GLTF piece geometries referenced by{' '}
          <code>Piece.tsx</code>.{' '}
          <em>https://github.com/jpbruyere/VkChess.net</em>
        </li>
        <li>
          FIDE Laws of Chess — reference ruleset informing engine behaviour (castling, EP,
          promotion, mate/stalemate definitions).
        </li>
      </ol>

      <div className="rp-divider" aria-hidden />

      <p className="rp-note">
        Placeholders on the cover page (instructor, team roster, university, date) should
        be filled before printing the submission PDF. Access this report in the running app
        via <code>#/report</code>.
      </p>
    </ReportPage>
  )
}
