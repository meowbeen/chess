import { CodeBlock } from '../CodeBlock'
import { ReportPage } from '../ReportPage'
import { BoardIndexDiagram } from '../Diagrams'

export function CppEngineSection() {
  return (
    <>
      <ReportPage id="cpp-engine" notation="2. Bc4">
        <p className="rp-chapter-mark">
          <span className="rp-chapter-mark__piece">♜</span> Chapter 02
        </p>
        <h1 className="rp-h1">C++ Chess Engine — Core of the Application</h1>
        <p className="rp-lead">
          The intellectual centre of the project is <code>ChessEngine</code>, a single
          class that owns the board, turn, castling rights, en passant square, game
          status, and move history. This chapter documents the implementation as it
          exists in <code>cpp/chess_engine.h</code> and <code>cpp/chess_engine.cpp</code>.
        </p>

        <h2 className="rp-h2">1. Chessboard representation</h2>
        <p className="rp-p">
          The board is a fixed-size array of sixty-four <code>Piece</code> values:
          <code>std::array&lt;Piece, 64&gt; board</code>. Indexing follows{' '}
          <code>square = rank × 8 + file</code>, with <code>a1 = 0</code> and{' '}
          <code>h8 = 63</code>. Rank 0 is White’s back rank. This avoids bitboards
          (advanced technique) and stays close to introductory array programming while
          remaining efficient enough for interactive play.
        </p>

        <BoardIndexDiagram />

        <CodeBlock file="cpp/chess_engine.h" language="cpp">{`
std::array<Piece, 64> board;
Color sideToMove;
bool castlingRights[2][2]; // [color][kingside/queenside]
int enPassantSquare;       // -1 if none
GameStatus status;
std::vector<UndoState> history;
`}</CodeBlock>

        <p className="rp-p">
          For the UI, <code>getBoard()</code> serialises the position into a 64-character
          string: uppercase letters for White (<code>PNBRQK</code>), lowercase for Black,{' '}
          and <code>.</code> for empty squares.
        </p>
      </ReportPage>

      <ReportPage id="cpp-engine-pieces" notation="2. Bc4">
        <p className="rp-chapter-mark">
          <span className="rp-chapter-mark__piece">♜</span> Chapter 02 · continued
        </p>
        <h1 className="rp-h1">Pieces &amp; Board Initialisation</h1>

        <h2 className="rp-h2">2. Piece representation</h2>
        <p className="rp-p">
          Three enums classify identity and lifecycle state. <code>Color</code> uses{' '}
          <code>WHITE = 0</code>, <code>BLACK = 1</code>, and <code>NO_COLOR</code> for
          empty squares. <code>PieceType</code> lists <code>EMPTY</code> through{' '}
          <code>KING</code>. <code>GameStatus</code> tracks <code>PLAYING</code>,{' '}
          <code>CHECK</code>, <code>CHECKMATE</code>, and <code>STALEMATE</code>.
        </p>

        <CodeBlock file="cpp/chess_engine.h" language="cpp">{`
struct Piece {
    PieceType type;
    Color color;

    Piece() : type(EMPTY), color(NO_COLOR) {}
    Piece(PieceType t, Color c) : type(t), color(c) {}

    bool isEmpty() const { return type == EMPTY; }
};

struct Move {
    int from;
    int to;
    PieceType promotion; // EMPTY means no promotion
};
`}</CodeBlock>

        <h2 className="rp-h2">3. Board initialisation</h2>
        <p className="rp-p">
          The constructor calls <code>initializeGame()</code>, which resets castling
          rights, clears en passant, sets status to <code>PLAYING</code>, empties history,
          and invokes <code>setupStartingPosition()</code>. That helper clears all
          squares, then places the standard back rank via a small array and a file loop.
        </p>

        <CodeBlock file="cpp/chess_engine.cpp" language="cpp">{`
void ChessEngine::setupStartingPosition() {
    for (int i = 0; i < 64; ++i) {
        board[i] = Piece();
    }

    PieceType backRank[8] = {ROOK, KNIGHT, BISHOP, QUEEN, KING, BISHOP, KNIGHT, ROOK};
    for (int file = 0; file < 8; ++file) {
        board[file] = Piece(backRank[file], WHITE);
        board[8 + file] = Piece(PAWN, WHITE);
        board[48 + file] = Piece(PAWN, BLACK);
        board[56 + file] = Piece(backRank[file], BLACK);
    }
}
`}</CodeBlock>

        <div className="rp-callout">
          <strong>PF connection — loops &amp; arrays.</strong> The nested placement loop
          demonstrates iterating a fixed domain (files 0–7) while indexing into both a
          temporary array (<code>backRank</code>) and the board array.
        </div>
      </ReportPage>

      <ReportPage id="cpp-engine-moves" notation="3. Qh5">
        <p className="rp-chapter-mark">
          <span className="rp-chapter-mark__piece">♜</span> Chapter 02 · continued
        </p>
        <h1 className="rp-h1">Movement, Legality &amp; Special Rules</h1>

        <h2 className="rp-h2">4–6. Pseudo-legal generation, legal filtering, validation</h2>
        <p className="rp-p">
          Move generation is intentionally two-phased. First,{' '}
          <code>generatePseudoLegalMoves</code> scans every square belonging to the side
          to move and dispatches to piece-specific helpers (
          <code>addPawnMoves</code>, <code>addKnightMoves</code>,{' '}
          <code>addSlidingMoves</code>, <code>addKingMoves</code>, plus{' '}
          <code>addCastlingMoves</code> for kings). These helpers encode geometry only —
          they do not yet guarantee king safety.
        </p>
        <p className="rp-p">
          Second, <code>generateLegalMoves</code> keeps only those pseudo-moves that do
          not leave the mover’s king in check. The predicate{' '}
          <code>leavesKingInCheck</code> temporarily applies the move with{' '}
          <code>applyMoveOnBoard</code>, asks <code>isInCheck</code>, then restores state
          with <code>revertMoveOnBoard</code>.
        </p>

        <CodeBlock file="cpp/chess_engine.cpp" language="cpp">{`
void ChessEngine::generateLegalMoves(Color color, std::vector<Move>& moves) const {
    std::vector<Move> pseudo;
    generatePseudoLegalMoves(color, pseudo);
    for (const Move& m : pseudo) {
        if (!leavesKingInCheck(m, color)) {
            moves.push_back(m);
        }
    }
}
`}</CodeBlock>

        <p className="rp-p">
          Public entry point <code>makeMove(from, to, promotion)</code> refuses moves
          when the game is already terminal, rejects off-board indices, regenerates the
          full legal list for the side to move, and accepts a candidate only if{' '}
          <code>from</code>/<code>to</code> (and promotion, when required) match. On
          success it applies the move, flips the turn, updates status, builds SAN text,
          and pushes an <code>UndoState</code>.
        </p>

        <h3 className="rp-h3">Piece movement logic (summary)</h3>
        <div className="rp-table-wrap">
          <table className="rp-table">
            <thead>
              <tr>
                <th>Piece</th>
                <th>Generator</th>
                <th>Behaviour in code</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Pawn</td>
                <td><code>addPawnMoves</code></td>
                <td>Direction ±8 by colour; double push from start rank; diagonal captures; en passant target; four promotion variants</td>
              </tr>
              <tr>
                <td>Knight</td>
                <td><code>addKnightMoves</code></td>
                <td>Eight L-shaped deltas; empty or enemy destination</td>
              </tr>
              <tr>
                <td>Bishop / Rook / Queen</td>
                <td><code>addSlidingMoves</code></td>
                <td>Ray walk per delta; stop on first blocker; capture if enemy</td>
              </tr>
              <tr>
                <td>King</td>
                <td><code>addKingMoves</code> + castling</td>
                <td>Adjacent squares; castling added separately when rights &amp; path allow</td>
              </tr>
            </tbody>
          </table>
        </div>
      </ReportPage>

      <ReportPage id="cpp-engine-pawns" notation="3. Qh5">
        <p className="rp-chapter-mark">
          <span className="rp-chapter-mark__piece">♜</span> Chapter 02 · continued
        </p>
        <h1 className="rp-h1">Pawn Generation Example</h1>
        <p className="rp-p">
          Pawn logic concentrates several special cases in one helper: direction by colour,
          double push, captures, en passant, and promotion variants.
        </p>
        <CodeBlock file="cpp/chess_engine.cpp" language="cpp">{`
void ChessEngine::addPawnMoves(int from, Color color, std::vector<Move>& moves) const {
    int dir = (color == WHITE) ? 1 : -1;
    int startRank = (color == WHITE) ? 1 : 6;
    int promoRank = (color == WHITE) ? 7 : 0;

    auto pushPromoOrQuiet = [&](int to) {
        if (to / 8 == promoRank) {
            moves.push_back(Move(from, to, QUEEN));
            moves.push_back(Move(from, to, ROOK));
            moves.push_back(Move(from, to, BISHOP));
            moves.push_back(Move(from, to, KNIGHT));
        } else {
            moves.push_back(Move(from, to));
        }
    };
    // … single push, double push, captures, en passant …
}
`}</CodeBlock>
      </ReportPage>

      <ReportPage id="cpp-engine-status" notation="3. Qh5">
        <p className="rp-chapter-mark">
          <span className="rp-chapter-mark__piece">♜</span> Chapter 02 · continued
        </p>
        <h1 className="rp-h1">Turns, Check &amp; Terminal Positions</h1>

        <h2 className="rp-h2">7. Turn management</h2>
        <p className="rp-p">
          After a legal apply, <code>sideToMove</code> flips with a ternary conditional.
          <code>getCurrentTurn()</code> returns the strings <code>"white"</code> or{' '}
          <code>"black"</code> for the frontend. Undo restores the previous side from the
          snapshot stored in <code>UndoState</code>.
        </p>

        <h2 className="rp-h2">8–10. Check, checkmate, stalemate</h2>
        <p className="rp-p">
          Check detection locates the king with a linear scan (<code>findKing</code>),
          then asks whether any enemy piece attacks that square (
          <code>isSquareAttacked</code>). Attack detection mirrors move geometry: pawn
          attack diagonals, knight jumps, king neighbours, and sliding rays for bishops,
          rooks, and queens.
        </p>

        <CodeBlock file="cpp/chess_engine.cpp" language="cpp">{`
bool ChessEngine::isInCheck(Color color) const {
    int kingSq = findKing(color);
    if (kingSq < 0) return false;
    Color enemy = (color == WHITE) ? BLACK : WHITE;
    return isSquareAttacked(kingSq, enemy);
}

void ChessEngine::updateGameStatus() {
    std::vector<Move> legal;
    generateLegalMoves(sideToMove, legal);
    bool inCheck = isInCheck(sideToMove);

    if (legal.empty()) {
        status = inCheck ? CHECKMATE : STALEMATE;
    } else if (inCheck) {
        status = CHECK;
    } else {
        status = PLAYING;
    }
}
`}</CodeBlock>

        <p className="rp-p">
          Thus checkmate is “side to move is in check and has zero legal moves,” while
          stalemate is “not in check and zero legal moves.” The status value{' '}
          <code>CHECK</code> means the side to move is currently in check but still has
          at least one legal reply.
        </p>
      </ReportPage>

      <ReportPage id="cpp-engine-special" notation="4. Qxf7#">
        <p className="rp-chapter-mark">
          <span className="rp-chapter-mark__piece">♜</span> Chapter 02 · continued
        </p>
        <h1 className="rp-h1">Special Moves, State &amp; PF Concepts</h1>

        <h2 className="rp-h2">11. Castling</h2>
        <p className="rp-p">
          <code>addCastlingMoves</code> only considers castling when the side is not
          already in check, the relevant rights flag is set, intervening squares are
          empty, and the king’s path squares are not attacked. The generated move stores
          only the king’s from/to (for example e1→g1). During{' '}
          <code>applyMoveOnBoard</code>, a king move with file delta 2 is recognised as
          castling and the rook is relocated (h→f or a→d). Rights clear when a king or
          rook leaves — or is captured on — its home square.
        </p>

        <h2 className="rp-h2">12. En passant</h2>
        <p className="rp-p">
          A double pawn push sets <code>enPassantSquare</code> to the skipped square
          (midpoint of from and to). Pawn generation may target that square as a capture.
          On apply, if a pawn moves to the EP square and the destination is empty, the
          enemy pawn “behind” the target is removed. Undo restores that pawn and the
          previous EP square from <code>UndoState</code>.
        </p>

        <CodeBlock file="cpp/chess_engine.cpp" language="cpp">{`
if (moving.type == PAWN && move.to == enPassantSquare && board[move.to].isEmpty()) {
    undo.wasEnPassant = true;
    int capturedPawnSq = (moving.color == WHITE) ? (move.to - 8) : (move.to + 8);
    undo.captured = board[capturedPawnSq];
    board[capturedPawnSq] = Piece();
}
`}</CodeBlock>

        <h2 className="rp-h2">13. Pawn promotion</h2>
        <p className="rp-p">
          Reaching the promotion rank emits four distinct <code>Move</code> objects
          (queen, rook, bishop, knight). <code>makeMove</code> defaults to queen when the
          caller omits a promotion piece. Application overwrites the destination with the
          chosen piece type; undo restores the pawn via{' '}
          <code>movedPieceBefore</code>.
        </p>

        <h2 className="rp-h2">14–15. Game state, history, undo</h2>
        <p className="rp-p">
          <code>UndoState</code> is a structure capturing everything required to reverse
          a move: the move itself, captured piece, pre-promotion piece, EP/castling flags,
          rook squares, castling rights matrix, EP square, prior status, side to move, and
          a SAN string for the UI history panel. <code>undoMove</code> pops the vector,
          reverts the board, and recomputes status for consistency.
        </p>

        <p className="rp-p">
          The engine also builds a FEN string (<code>getFen</code>) for Stockfish. The
          half-move clock field is currently emitted as <code>0</code>; fifty-move and
          threefold-repetition draws are <em>not</em> implemented.
        </p>
      </ReportPage>

      <ReportPage id="cpp-engine-pf" notation="4. Qxf7#">
        <p className="rp-chapter-mark">
          <span className="rp-chapter-mark__piece">♜</span> Chapter 02 · continued
        </p>
        <h1 className="rp-h1">Programming Fundamentals in the Engine</h1>
        <p className="rp-lead">
          The engine is where course concepts become a working system. Each idea below maps
          to concrete code paths in <code>ChessEngine</code>.
        </p>
        <div className="rp-pf-grid">
          <div className="rp-pf-card">
            <h4>Variables &amp; types</h4>
            <p>
              Integers for squares, booleans for castling rights, strings for FEN/SAN/JSON
              exports, and strongly typed enums instead of magic numbers.
            </p>
          </div>
          <div className="rp-pf-card">
            <h4>Conditionals</h4>
            <p>
              Guard clauses in <code>makeMove</code>, promotion branching, and status
              selection in <code>updateGameStatus</code>.
            </p>
          </div>
          <div className="rp-pf-card">
            <h4>Loops</h4>
            <p>
              Board scans for generation and king finding; ray loops for sliding attacks;
              filtering loops over pseudo-legal moves.
            </p>
          </div>
          <div className="rp-pf-card">
            <h4>Functions &amp; modularity</h4>
            <p>
              Public API vs private generators keeps responsibilities clear: generation,
              attack testing, apply/revert, and SAN formatting are separate methods.
            </p>
          </div>
          <div className="rp-pf-card">
            <h4>Arrays &amp; vectors</h4>
            <p>
              Fixed <code>std::array</code> for the board; dynamic{' '}
              <code>std::vector</code> for move lists and undo history.
            </p>
          </div>
          <div className="rp-pf-card">
            <h4>Structs &amp; class</h4>
            <p>
              <code>Piece</code>, <code>Move</code>, and <code>UndoState</code> group
              related fields; <code>ChessEngine</code> encapsulates mutable game state.
            </p>
          </div>
          <div className="rp-pf-card">
            <h4>Enums</h4>
            <p>
              <code>Color</code>, <code>PieceType</code>, and <code>GameStatus</code>
              make switch statements readable and reduce invalid states.
            </p>
          </div>
          <div className="rp-pf-card">
            <h4>Algorithms</h4>
            <p>
              Pseudo-legal generation + simulate-and-filter is a classic generate-and-test
              approach to legality and king safety.
            </p>
          </div>
        </div>

        <div className="rp-callout">
          <strong>Note on pointers.</strong> The engine prefers value semantics (
          structures, arrays, vectors) over manual heap management. The notable pointer-like
          pattern is <code>const_cast</code> inside <code>leavesKingInCheck</code> to
          reuse apply/revert helpers on a logically const generator path — a pragmatic
          trade-off documented in the source comments.
        </div>
      </ReportPage>
    </>
  )
}
