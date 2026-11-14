declare function createChessModule(
  config?: Record<string, unknown>,
): Promise<{
  initializeGame: () => void
  getBoard: () => string
  getFen: () => string
  getCurrentTurn: () => string
  getGameStatus: () => string
  getMoveHistory: () => string
  getLastMove: () => string
  getLegalMoves: (from: number) => string
  getAllLegalMoves: () => string
  makeMove: (from: number, to: number, promotionChar: number) => boolean
  undoMove: () => boolean
  canUndo: () => boolean
  getEnPassantSquare: () => number
}>

export default createChessModule
