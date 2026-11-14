#pragma once

#include <string>
#include <vector>
#include <array>

// Simple chess engine for a university Programming Fundamentals project.
// Board uses 0..63 indexing: square = rank * 8 + file (a1 = 0, h1 = 7, a8 = 56).

enum Color {
    WHITE = 0,
    BLACK = 1,
    NO_COLOR = 2
};

enum PieceType {
    EMPTY = 0,
    PAWN,
    KNIGHT,
    BISHOP,
    ROOK,
    QUEEN,
    KING
};

enum GameStatus {
    PLAYING,
    CHECK,
    CHECKMATE,
    STALEMATE
};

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

    Move() : from(-1), to(-1), promotion(EMPTY) {}
    Move(int f, int t, PieceType p = EMPTY) : from(f), to(t), promotion(p) {}
};

// Snapshot of everything needed to undo a move completely.
struct UndoState {
    Move move;
    Piece captured;
    Piece movedPieceBefore;   // piece on "from" before the move (needed for promotion undo)
    bool wasEnPassant;
    bool wasCastling;
    int rookFrom;             // castling rook origin (-1 if N/A)
    int rookTo;
    bool castlingRights[2][2]; // [color][0=kingside, 1=queenside]
    int enPassantSquare;
    GameStatus status;
    Color sideToMove;
    std::string san;          // human-readable move for history UI
};

class ChessEngine {
public:
    ChessEngine();

    void initializeGame();
    bool makeMove(int from, int to, PieceType promotion = EMPTY);
    bool undoMove();

    // Board as 64-character string: uppercase = white, lowercase = black,
    // PNBRQK / pnbrqk, '.' = empty.
    std::string getBoard() const;
    std::string getFen() const; // Full FEN for Stockfish / analysis
    std::string getCurrentTurn() const;
    std::string getGameStatus() const;
    std::string getMoveHistory() const; // JSON array of SAN strings
    std::string getLastMove() const;    // JSON {"from":n,"to":n} or "null"
    std::string getLegalMoves(int from) const;
    std::string getAllLegalMoves() const; // JSON [{from,to,promotion}, ...]
    int getEnPassantSquare() const { return enPassantSquare; }
    bool canUndo() const { return !history.empty(); }

    // Helpers exposed for testing / UI convenience
    bool isSquareAttacked(int square, Color byColor) const;
    bool isInCheck(Color color) const;

private:
    std::array<Piece, 64> board;
    Color sideToMove;
    bool castlingRights[2][2]; // [color][kingside/queenside]
    int enPassantSquare;       // -1 if none
    GameStatus status;
    std::vector<UndoState> history;

    void setupStartingPosition();
    void updateGameStatus();

    int findKing(Color color) const;
    Piece pieceAt(int square) const;
    bool onBoard(int square) const;
    bool sameColor(const Piece& a, const Piece& b) const;

    void generatePseudoLegalMoves(Color color, std::vector<Move>& moves) const;
    void generateLegalMoves(Color color, std::vector<Move>& moves) const;
    void addPawnMoves(int from, Color color, std::vector<Move>& moves) const;
    void addSlidingMoves(int from, Color color, const int deltas[][2], int count,
                         std::vector<Move>& moves) const;
    void addKnightMoves(int from, Color color, std::vector<Move>& moves) const;
    void addKingMoves(int from, Color color, std::vector<Move>& moves) const;
    void addCastlingMoves(Color color, std::vector<Move>& moves) const;

    bool leavesKingInCheck(const Move& move, Color color) const;
    void applyMoveOnBoard(const Move& move, UndoState& undo);
    void revertMoveOnBoard(const UndoState& undo);

    std::string squareToAlgebraic(int square) const;
    std::string moveToSan(const Move& move, const Piece& moving,
                          const Piece& captured, bool wasEnPassant,
                          bool wasCastling, bool causesCheck,
                          bool causesMate) const;
    char pieceToChar(const Piece& p) const;
    PieceType charToPromotion(char c) const;
};
