#include <emscripten/bind.h>
#include "chess_engine.h"

using namespace emscripten;

namespace {
ChessEngine& engine() {
    static ChessEngine instance;
    return instance;
}

void initializeGame() {
    engine().initializeGame();
}

std::string getBoard() {
    return engine().getBoard();
}

std::string getFen() {
    return engine().getFen();
}

std::string getCurrentTurn() {
    return engine().getCurrentTurn();
}

std::string getGameStatus() {
    return engine().getGameStatus();
}

std::string getMoveHistory() {
    return engine().getMoveHistory();
}

std::string getLastMove() {
    return engine().getLastMove();
}

std::string getLegalMoves(int from) {
    return engine().getLegalMoves(from);
}

std::string getAllLegalMoves() {
    return engine().getAllLegalMoves();
}

// promotion: 0=none/default, or ascii 'q','r','b','n' (case-insensitive)
bool makeMove(int from, int to, int promotionChar) {
    PieceType promo = EMPTY;
    char c = static_cast<char>(promotionChar);
    if (c == 'q' || c == 'Q') promo = QUEEN;
    else if (c == 'r' || c == 'R') promo = ROOK;
    else if (c == 'b' || c == 'B') promo = BISHOP;
    else if (c == 'n' || c == 'N') promo = KNIGHT;
    return engine().makeMove(from, to, promo);
}

bool undoMove() {
    return engine().undoMove();
}

bool canUndo() {
    return engine().canUndo();
}

int getEnPassantSquare() {
    return engine().getEnPassantSquare();
}
} // namespace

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
