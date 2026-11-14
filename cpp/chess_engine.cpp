#include "chess_engine.h"
#include <sstream>
#include <algorithm>
#include <cmath>
#include <cctype>

ChessEngine::ChessEngine() {
    initializeGame();
}

void ChessEngine::initializeGame() {
    setupStartingPosition();
    sideToMove = WHITE;
    castlingRights[WHITE][0] = castlingRights[WHITE][1] = true;
    castlingRights[BLACK][0] = castlingRights[BLACK][1] = true;
    enPassantSquare = -1;
    status = PLAYING;
    history.clear();
}

void ChessEngine::setupStartingPosition() {
    for (int i = 0; i < 64; ++i) {
        board[i] = Piece();
    }

    // White pieces on ranks 1 and 2 (squares 0-15)
    PieceType backRank[8] = {ROOK, KNIGHT, BISHOP, QUEEN, KING, BISHOP, KNIGHT, ROOK};
    for (int file = 0; file < 8; ++file) {
        board[file] = Piece(backRank[file], WHITE);
        board[8 + file] = Piece(PAWN, WHITE);
        board[48 + file] = Piece(PAWN, BLACK);
        board[56 + file] = Piece(backRank[file], BLACK);
    }
}

bool ChessEngine::onBoard(int square) const {
    return square >= 0 && square < 64;
}

Piece ChessEngine::pieceAt(int square) const {
    if (!onBoard(square)) return Piece();
    return board[square];
}

bool ChessEngine::sameColor(const Piece& a, const Piece& b) const {
    return !a.isEmpty() && !b.isEmpty() && a.color == b.color;
}

int ChessEngine::findKing(Color color) const {
    for (int i = 0; i < 64; ++i) {
        if (board[i].type == KING && board[i].color == color) {
            return i;
        }
    }
    return -1;
}

char ChessEngine::pieceToChar(const Piece& p) const {
    if (p.isEmpty()) return '.';
    char c = '.';
    switch (p.type) {
        case PAWN:   c = 'p'; break;
        case KNIGHT: c = 'n'; break;
        case BISHOP: c = 'b'; break;
        case ROOK:   c = 'r'; break;
        case QUEEN:  c = 'q'; break;
        case KING:   c = 'k'; break;
        default:     c = '.'; break;
    }
    if (p.color == WHITE) c = static_cast<char>(std::toupper(c));
    return c;
}

std::string ChessEngine::getBoard() const {
    std::string s;
    s.reserve(64);
    for (int i = 0; i < 64; ++i) {
        s.push_back(pieceToChar(board[i]));
    }
    return s;
}

std::string ChessEngine::getFen() const {
    std::ostringstream oss;

    // Piece placement: rank 8 → rank 1
    for (int rank = 7; rank >= 0; --rank) {
        int empty = 0;
        for (int file = 0; file < 8; ++file) {
            char c = pieceToChar(board[rank * 8 + file]);
            if (c == '.') {
                ++empty;
            } else {
                if (empty > 0) {
                    oss << empty;
                    empty = 0;
                }
                oss << c;
            }
        }
        if (empty > 0) oss << empty;
        if (rank > 0) oss << '/';
    }

    oss << (sideToMove == WHITE ? " w " : " b ");

    std::string castle;
    if (castlingRights[WHITE][0]) castle += 'K';
    if (castlingRights[WHITE][1]) castle += 'Q';
    if (castlingRights[BLACK][0]) castle += 'k';
    if (castlingRights[BLACK][1]) castle += 'q';
    oss << (castle.empty() ? "-" : castle);

    oss << ' ';
    if (enPassantSquare >= 0) oss << squareToAlgebraic(enPassantSquare);
    else oss << '-';

    // Halfmove clock unused for AI; fullmove from history length
    int fullmove = static_cast<int>(history.size() / 2) + 1;
    oss << " 0 " << fullmove;
    return oss.str();
}

std::string ChessEngine::getCurrentTurn() const {
    return sideToMove == WHITE ? "white" : "black";
}

std::string ChessEngine::getGameStatus() const {
    switch (status) {
        case CHECK:     return "check";
        case CHECKMATE: return "checkmate";
        case STALEMATE: return "stalemate";
        default:        return "playing";
    }
}

std::string ChessEngine::squareToAlgebraic(int square) const {
    if (!onBoard(square)) return "??";
    char file = static_cast<char>('a' + (square % 8));
    char rank = static_cast<char>('1' + (square / 8));
    return std::string() + file + rank;
}

std::string ChessEngine::getLastMove() const {
    if (history.empty()) return "null";
    const Move& m = history.back().move;
    std::ostringstream oss;
    oss << "{\"from\":" << m.from << ",\"to\":" << m.to << "}";
    return oss.str();
}

std::string ChessEngine::getMoveHistory() const {
    std::ostringstream oss;
    oss << "[";
    for (size_t i = 0; i < history.size(); ++i) {
        if (i > 0) oss << ",";
        oss << "\"" << history[i].san << "\"";
    }
    oss << "]";
    return oss.str();
}

// ---------------------------------------------------------------------------
// Attack detection
// ---------------------------------------------------------------------------

bool ChessEngine::isSquareAttacked(int square, Color byColor) const {
    if (!onBoard(square)) return false;

    int file = square % 8;
    int rank = square / 8;

    // Pawn attacks
    int pawnDir = (byColor == WHITE) ? 1 : -1;
    int pawnRank = rank - pawnDir;
    if (pawnRank >= 0 && pawnRank < 8) {
        for (int df : {-1, 1}) {
            int f = file + df;
            if (f >= 0 && f < 8) {
                int sq = pawnRank * 8 + f;
                if (board[sq].type == PAWN && board[sq].color == byColor) {
                    return true;
                }
            }
        }
    }

    // Knight attacks
    static const int knightDeltas[8][2] = {
        {1, 2}, {2, 1}, {2, -1}, {1, -2},
        {-1, -2}, {-2, -1}, {-2, 1}, {-1, 2}
    };
    for (int i = 0; i < 8; ++i) {
        int f = file + knightDeltas[i][0];
        int r = rank + knightDeltas[i][1];
        if (f >= 0 && f < 8 && r >= 0 && r < 8) {
            int sq = r * 8 + f;
            if (board[sq].type == KNIGHT && board[sq].color == byColor) {
                return true;
            }
        }
    }

    // King attacks
    for (int df = -1; df <= 1; ++df) {
        for (int dr = -1; dr <= 1; ++dr) {
            if (df == 0 && dr == 0) continue;
            int f = file + df;
            int r = rank + dr;
            if (f >= 0 && f < 8 && r >= 0 && r < 8) {
                int sq = r * 8 + f;
                if (board[sq].type == KING && board[sq].color == byColor) {
                    return true;
                }
            }
        }
    }

    // Sliding attacks: bishop/queen diagonals, rook/queen orthogonals
    static const int diag[4][2] = {{1, 1}, {1, -1}, {-1, 1}, {-1, -1}};
    static const int ortho[4][2] = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};

    auto slidingAttack = [&](const int deltas[4][2], bool diagonal) -> bool {
        for (int d = 0; d < 4; ++d) {
            int f = file + deltas[d][0];
            int r = rank + deltas[d][1];
            while (f >= 0 && f < 8 && r >= 0 && r < 8) {
                int sq = r * 8 + f;
                const Piece& p = board[sq];
                if (!p.isEmpty()) {
                    if (p.color == byColor) {
                        if (diagonal) {
                            if (p.type == BISHOP || p.type == QUEEN) return true;
                        } else {
                            if (p.type == ROOK || p.type == QUEEN) return true;
                        }
                    }
                    break;
                }
                f += deltas[d][0];
                r += deltas[d][1];
            }
        }
        return false;
    };

    if (slidingAttack(diag, true)) return true;
    if (slidingAttack(ortho, false)) return true;

    return false;
}

bool ChessEngine::isInCheck(Color color) const {
    int kingSq = findKing(color);
    if (kingSq < 0) return false;
    Color enemy = (color == WHITE) ? BLACK : WHITE;
    return isSquareAttacked(kingSq, enemy);
}

// ---------------------------------------------------------------------------
// Move generation
// ---------------------------------------------------------------------------

void ChessEngine::addPawnMoves(int from, Color color, std::vector<Move>& moves) const {
    int file = from % 8;
    int rank = from / 8;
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

    // Single push
    int one = from + 8 * dir;
    if (onBoard(one) && board[one].isEmpty()) {
        pushPromoOrQuiet(one);

        // Double push from starting rank
        if (rank == startRank) {
            int two = from + 16 * dir;
            if (onBoard(two) && board[two].isEmpty()) {
                moves.push_back(Move(from, two));
            }
        }
    }

    // Captures
    for (int df : {-1, 1}) {
        int f = file + df;
        if (f < 0 || f > 7) continue;
        int to = (rank + dir) * 8 + f;
        if (!onBoard(to)) continue;

        if (!board[to].isEmpty() && board[to].color != color) {
            pushPromoOrQuiet(to);
        } else if (to == enPassantSquare) {
            // En passant capture (never a promotion)
            moves.push_back(Move(from, to));
        }
    }
}

void ChessEngine::addKnightMoves(int from, Color color, std::vector<Move>& moves) const {
    static const int deltas[8][2] = {
        {1, 2}, {2, 1}, {2, -1}, {1, -2},
        {-1, -2}, {-2, -1}, {-2, 1}, {-1, 2}
    };
    int file = from % 8;
    int rank = from / 8;
    for (int i = 0; i < 8; ++i) {
        int f = file + deltas[i][0];
        int r = rank + deltas[i][1];
        if (f < 0 || f > 7 || r < 0 || r > 7) continue;
        int to = r * 8 + f;
        if (board[to].isEmpty() || board[to].color != color) {
            moves.push_back(Move(from, to));
        }
    }
}

void ChessEngine::addSlidingMoves(int from, Color color, const int deltas[][2], int count,
                                  std::vector<Move>& moves) const {
    int file = from % 8;
    int rank = from / 8;
    for (int d = 0; d < count; ++d) {
        int f = file + deltas[d][0];
        int r = rank + deltas[d][1];
        while (f >= 0 && f < 8 && r >= 0 && r < 8) {
            int to = r * 8 + f;
            if (board[to].isEmpty()) {
                moves.push_back(Move(from, to));
            } else {
                if (board[to].color != color) {
                    moves.push_back(Move(from, to));
                }
                break;
            }
            f += deltas[d][0];
            r += deltas[d][1];
        }
    }
}

void ChessEngine::addKingMoves(int from, Color color, std::vector<Move>& moves) const {
    int file = from % 8;
    int rank = from / 8;
    for (int df = -1; df <= 1; ++df) {
        for (int dr = -1; dr <= 1; ++dr) {
            if (df == 0 && dr == 0) continue;
            int f = file + df;
            int r = rank + dr;
            if (f < 0 || f > 7 || r < 0 || r > 7) continue;
            int to = r * 8 + f;
            if (board[to].isEmpty() || board[to].color != color) {
                moves.push_back(Move(from, to));
            }
        }
    }
}

void ChessEngine::addCastlingMoves(Color color, std::vector<Move>& moves) const {
    // Cannot castle out of check
    if (isInCheck(color)) return;

    Color enemy = (color == WHITE) ? BLACK : WHITE;
    int rank = (color == WHITE) ? 0 : 7;
    int kingFrom = rank * 8 + 4;

    // Kingside: king e->g, rook h->f
    if (castlingRights[color][0]) {
        int f1 = rank * 8 + 5; // f
        int f2 = rank * 8 + 6; // g
        if (board[f1].isEmpty() && board[f2].isEmpty() &&
            !isSquareAttacked(f1, enemy) && !isSquareAttacked(f2, enemy)) {
            moves.push_back(Move(kingFrom, f2));
        }
    }

    // Queenside: king e->c, rook a->d
    if (castlingRights[color][1]) {
        int d = rank * 8 + 3; // d
        int c = rank * 8 + 2; // c
        int b = rank * 8 + 1; // b
        if (board[d].isEmpty() && board[c].isEmpty() && board[b].isEmpty() &&
            !isSquareAttacked(d, enemy) && !isSquareAttacked(c, enemy)) {
            moves.push_back(Move(kingFrom, c));
        }
    }
}

void ChessEngine::generatePseudoLegalMoves(Color color, std::vector<Move>& moves) const {
    static const int bishopD[4][2] = {{1, 1}, {1, -1}, {-1, 1}, {-1, -1}};
    static const int rookD[4][2] = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
    static const int queenD[8][2] = {
        {1, 0}, {-1, 0}, {0, 1}, {0, -1},
        {1, 1}, {1, -1}, {-1, 1}, {-1, -1}
    };

    for (int from = 0; from < 64; ++from) {
        const Piece& p = board[from];
        if (p.isEmpty() || p.color != color) continue;

        switch (p.type) {
            case PAWN:
                addPawnMoves(from, color, moves);
                break;
            case KNIGHT:
                addKnightMoves(from, color, moves);
                break;
            case BISHOP:
                addSlidingMoves(from, color, bishopD, 4, moves);
                break;
            case ROOK:
                addSlidingMoves(from, color, rookD, 4, moves);
                break;
            case QUEEN:
                addSlidingMoves(from, color, queenD, 8, moves);
                break;
            case KING:
                addKingMoves(from, color, moves);
                addCastlingMoves(color, moves);
                break;
            default:
                break;
        }
    }
}

// Apply a move temporarily, check if own king is safe, then undo.
bool ChessEngine::leavesKingInCheck(const Move& move, Color color) const {
    // We need a mutable copy for the temporary apply. Cast away const carefully
    // by working on a local copy of the board state via const_cast pattern —
    // cleaner: duplicate apply/revert as non-const helpers on *this after casting.
    ChessEngine& self = const_cast<ChessEngine&>(*this);
    UndoState undo;
    self.applyMoveOnBoard(move, undo);
    bool inCheck = self.isInCheck(color);
    self.revertMoveOnBoard(undo);
    return inCheck;
}

void ChessEngine::generateLegalMoves(Color color, std::vector<Move>& moves) const {
    std::vector<Move> pseudo;
    generatePseudoLegalMoves(color, pseudo);
    for (const Move& m : pseudo) {
        if (!leavesKingInCheck(m, color)) {
            moves.push_back(m);
        }
    }
}

std::string ChessEngine::getLegalMoves(int from) const {
    std::vector<Move> moves;
    generateLegalMoves(sideToMove, moves);
    std::ostringstream oss;
    oss << "[";
    bool first = true;
    for (const Move& m : moves) {
        if (m.from != from) continue;
        if (!first) oss << ",";
        first = false;
        oss << "{\"to\":" << m.to;
        if (m.promotion != EMPTY) {
            char promo = 'q';
            if (m.promotion == ROOK) promo = 'r';
            else if (m.promotion == BISHOP) promo = 'b';
            else if (m.promotion == KNIGHT) promo = 'n';
            oss << ",\"promotion\":\"" << promo << "\"";
        }
        oss << "}";
    }
    oss << "]";
    return oss.str();
}

std::string ChessEngine::getAllLegalMoves() const {
    std::vector<Move> moves;
    generateLegalMoves(sideToMove, moves);
    std::ostringstream oss;
    oss << "[";
    for (size_t i = 0; i < moves.size(); ++i) {
        if (i > 0) oss << ",";
        oss << "{\"from\":" << moves[i].from << ",\"to\":" << moves[i].to;
        if (moves[i].promotion != EMPTY) {
            char promo = 'q';
            if (moves[i].promotion == ROOK) promo = 'r';
            else if (moves[i].promotion == BISHOP) promo = 'b';
            else if (moves[i].promotion == KNIGHT) promo = 'n';
            oss << ",\"promotion\":\"" << promo << "\"";
        }
        oss << "}";
    }
    oss << "]";
    return oss.str();
}

// ---------------------------------------------------------------------------
// Make / undo moves
// ---------------------------------------------------------------------------

void ChessEngine::applyMoveOnBoard(const Move& move, UndoState& undo) {
    undo.move = move;
    undo.movedPieceBefore = board[move.from];
    undo.captured = board[move.to];
    undo.wasEnPassant = false;
    undo.wasCastling = false;
    undo.rookFrom = -1;
    undo.rookTo = -1;
    undo.enPassantSquare = enPassantSquare;
    for (int c = 0; c < 2; ++c)
        for (int s = 0; s < 2; ++s)
            undo.castlingRights[c][s] = castlingRights[c][s];
    undo.status = status;
    undo.sideToMove = sideToMove;

    Piece moving = board[move.from];
    int fromFile = move.from % 8;
    int toFile = move.to % 8;
    int fromRank = move.from / 8;
    int toRank = move.to / 8;

    // Detect en passant capture
    if (moving.type == PAWN && move.to == enPassantSquare && board[move.to].isEmpty()) {
        undo.wasEnPassant = true;
        int capturedPawnSq = (moving.color == WHITE) ? (move.to - 8) : (move.to + 8);
        undo.captured = board[capturedPawnSq];
        board[capturedPawnSq] = Piece();
    }

    // Detect castling (king moves two files)
    if (moving.type == KING && std::abs(toFile - fromFile) == 2) {
        undo.wasCastling = true;
        int rank = fromRank;
        if (toFile > fromFile) {
            // Kingside
            undo.rookFrom = rank * 8 + 7;
            undo.rookTo = rank * 8 + 5;
        } else {
            // Queenside
            undo.rookFrom = rank * 8 + 0;
            undo.rookTo = rank * 8 + 3;
        }
        board[undo.rookTo] = board[undo.rookFrom];
        board[undo.rookFrom] = Piece();
    }

    // Move the piece
    board[move.to] = moving;
    board[move.from] = Piece();

    // Promotion
    if (moving.type == PAWN && move.promotion != EMPTY) {
        board[move.to] = Piece(move.promotion, moving.color);
    }

    // Update castling rights
    auto clearRightsForSquare = [&](int sq) {
        // White king/rooks
        if (sq == 4) { castlingRights[WHITE][0] = castlingRights[WHITE][1] = false; }
        if (sq == 0) castlingRights[WHITE][1] = false;
        if (sq == 7) castlingRights[WHITE][0] = false;
        // Black king/rooks
        if (sq == 60) { castlingRights[BLACK][0] = castlingRights[BLACK][1] = false; }
        if (sq == 56) castlingRights[BLACK][1] = false;
        if (sq == 63) castlingRights[BLACK][0] = false;
    };
    clearRightsForSquare(move.from);
    clearRightsForSquare(move.to);

    // Set en passant target after a double pawn push
    enPassantSquare = -1;
    if (moving.type == PAWN && std::abs(toRank - fromRank) == 2) {
        enPassantSquare = (move.from + move.to) / 2;
    }
}

void ChessEngine::revertMoveOnBoard(const UndoState& undo) {
    // Restore castling / EP / status first
    for (int c = 0; c < 2; ++c)
        for (int s = 0; s < 2; ++s)
            castlingRights[c][s] = undo.castlingRights[c][s];
    enPassantSquare = undo.enPassantSquare;
    status = undo.status;
    sideToMove = undo.sideToMove;

    // Undo castling rook move
    if (undo.wasCastling) {
        board[undo.rookFrom] = board[undo.rookTo];
        board[undo.rookTo] = Piece();
    }

    // Put moving piece back (pre-promotion)
    board[undo.move.from] = undo.movedPieceBefore;

    if (undo.wasEnPassant) {
        board[undo.move.to] = Piece();
        int capturedPawnSq = (undo.movedPieceBefore.color == WHITE)
            ? (undo.move.to - 8) : (undo.move.to + 8);
        board[capturedPawnSq] = undo.captured;
    } else {
        board[undo.move.to] = undo.captured;
    }
}

std::string ChessEngine::moveToSan(const Move& move, const Piece& moving,
                                   const Piece& captured, bool wasEnPassant,
                                   bool wasCastling, bool causesCheck,
                                   bool causesMate) const {
    if (wasCastling) {
        int toFile = move.to % 8;
        std::string san = (toFile > 4) ? "O-O" : "O-O-O";
        if (causesMate) san += "#";
        else if (causesCheck) san += "+";
        return san;
    }

    std::ostringstream oss;
    auto pieceLetter = [](PieceType t) -> char {
        switch (t) {
            case KNIGHT: return 'N';
            case BISHOP: return 'B';
            case ROOK:   return 'R';
            case QUEEN:  return 'Q';
            case KING:   return 'K';
            default:     return 0;
        }
    };

    char letter = pieceLetter(moving.type);
    if (letter) oss << letter;

    bool isCapture = !captured.isEmpty() || wasEnPassant;
    if (moving.type == PAWN && isCapture) {
        oss << static_cast<char>('a' + (move.from % 8));
    }

    // Simple disambiguation omitted for clarity — file/rank only when needed
    // would require scanning other pieces; keep notation readable for UI.

    if (isCapture) oss << "x";
    oss << squareToAlgebraic(move.to);

    if (move.promotion != EMPTY) {
        oss << "=" << pieceLetter(move.promotion);
    }

    if (causesMate) oss << "#";
    else if (causesCheck) oss << "+";

    return oss.str();
}

bool ChessEngine::makeMove(int from, int to, PieceType promotion) {
    if (status == CHECKMATE || status == STALEMATE) return false;
    if (!onBoard(from) || !onBoard(to)) return false;

    std::vector<Move> legal;
    generateLegalMoves(sideToMove, legal);

    Move chosen;
    bool found = false;
    for (const Move& m : legal) {
        if (m.from == from && m.to == to) {
            // If this destination requires promotion, promotion must match
            if (m.promotion != EMPTY) {
                PieceType want = (promotion == EMPTY) ? QUEEN : promotion;
                if (m.promotion != want) continue;
            } else if (promotion != EMPTY) {
                continue;
            }
            chosen = m;
            // Normalize: if promoting and caller didn't specify, default queen already handled
            if (chosen.promotion != EMPTY && promotion != EMPTY) {
                chosen.promotion = promotion;
            } else if (chosen.promotion != EMPTY && promotion == EMPTY) {
                chosen.promotion = QUEEN;
            }
            found = true;
            break;
        }
    }

    // If multiple promotion choices and none matched yet, accept matching to-square
    // with default queen when promotion omitted.
    if (!found) {
        for (const Move& m : legal) {
            if (m.from == from && m.to == to && m.promotion != EMPTY) {
                PieceType want = (promotion == EMPTY) ? QUEEN : promotion;
                if (m.promotion == want) {
                    chosen = m;
                    found = true;
                    break;
                }
            }
        }
    }

    if (!found) return false;

    UndoState undo;
    Piece moving = board[from];
    applyMoveOnBoard(chosen, undo);

    // Switch turn then evaluate resulting status
    sideToMove = (sideToMove == WHITE) ? BLACK : WHITE;
    updateGameStatus();

    bool causesCheck = (status == CHECK || status == CHECKMATE);
    bool causesMate = (status == CHECKMATE);
    undo.san = moveToSan(chosen, moving, undo.captured, undo.wasEnPassant,
                         undo.wasCastling, causesCheck, causesMate);
    // undo.status already holds the pre-move status from applyMoveOnBoard
    history.push_back(undo);
    return true;
}

bool ChessEngine::undoMove() {
    if (history.empty()) return false;
    UndoState undo = history.back();
    history.pop_back();
    revertMoveOnBoard(undo);
    // revertMoveOnBoard restores sideToMove, castling, EP, and previous status.
    // Recompute status from restored position to stay consistent.
    updateGameStatus();
    return true;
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
