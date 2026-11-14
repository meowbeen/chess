import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ACESFilmicToneMapping } from "three";
import { Scene } from "./components/three/Scene";
import { MenuScreen } from "./components/ui/MenuScreen";
import { Hud } from "./components/ui/Hud";
import { PromotionPicker } from "./components/ui/PromotionPicker";
import { Confetti } from "./components/Confetti";
import { useGame } from "./hooks/useGame";

export default function App() {
  const game = useGame();

  if (game.error) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-sky px-6 text-center">
        <p className="logo-title text-4xl">Could not load the engine</p>
        <p className="max-w-md text-sm font-semibold text-white">
          {game.error}
        </p>
      </div>
    );
  }

  if (!game.ready || !game.snap) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-sky">
        <h1 className="logo-title text-7xl">CHESS</h1>
        <p className="font-display text-xl tracking-wide text-sun">
          Warming up the sky…
        </p>
      </div>
    );
  }

  const { snap } = game;
  const gameOver = snap.status === "checkmate" || snap.status === "stalemate";
  const interactive =
    game.screen === "play" &&
    !gameOver &&
    !game.aiThinking &&
    !game.pendingPromotion &&
    (game.mode === "local" || snap.turn === game.playerSide);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#8ec8f8] text-ink">
      <Confetti
        active={snap.status === "checkmate" && game.screen === "play"}
      />

      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{
          position:
            game.playerSide === "black" ? [0.4, 7.8, -11.4] : [0.4, 7.8, 11.4],
          fov: 38,
          near: 0.1,
          far: 8000,
        }}
        gl={{
          antialias: true,
          alpha: false,
          toneMapping: ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        className="absolute inset-0"
      >
        <Suspense fallback={null}>
          <Scene
            pieces={game.pieces}
            capturedAnimating={game.capturedAnimating}
            turn={snap.turn}
            lastMove={snap.lastMove}
            checkSquare={game.checkSquare}
            mode={game.mode}
            playerSide={game.playerSide}
            getMoves={game.getMoves}
            onMove={(from, to) => game.tryMove(from, to)}
            interactive={interactive}
          />
        </Suspense>
      </Canvas>
      <div className="cine-vignette" />

      {game.screen === "menu" && (
        <MenuScreen
          mode={game.mode}
          difficulty={game.difficulty}
          playerSide={game.playerSide}
          onMode={game.setMode}
          onDifficulty={game.setDifficulty}
          onSide={game.setPlayerSide}
          onStart={() =>
            game.newGame({
              mode: game.mode,
              side: game.playerSide,
              difficulty: game.difficulty,
            })
          }
        />
      )}

      {game.screen === "play" && (
        <div className="pointer-events-none absolute left-4 top-4 z-10 sm:left-6 sm:top-5">
          <p className="sky-kicker text-sm">IN THE SKY</p>
          <h1 className="logo-title mt-1 text-5xl sm:text-6xl">CHESS</h1>
        </div>
      )}

      {game.screen === "play" && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-start justify-end p-4 pr-5 sm:p-5 sm:pr-6">
          <Hud
            turn={snap.turn}
            status={snap.status}
            history={snap.history}
            mode={game.mode}
            difficulty={game.difficulty}
            aiThinking={game.aiThinking}
            evalCp={game.evalCp}
            undoAvailable={snap.undoAvailable}
            muted={game.muted}
            onUndo={game.handleUndo}
            onNewGame={() =>
              game.newGame({
                mode: game.mode,
                side: game.playerSide,
                difficulty: game.difficulty,
              })
            }
            onMenu={() => game.setScreen("menu")}
            onToggleMute={() => game.setMuted(!game.muted)}
          />
        </div>
      )}

      {game.pendingPromotion && (
        <PromotionPicker color={snap.turn} onSelect={game.completePromotion} />
      )}

      {game.screen === "play" && gameOver && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <div className="game-over-banner ui-panel px-8 py-6 text-center">
            <p className="logo-title text-5xl sm:text-6xl">
              {snap.status === "checkmate" ? "CHECKMATE" : "DRAW"}
            </p>
            <p className="mt-3 text-base font-bold text-ink">
              {snap.status === "checkmate"
                ? `${snap.turn === "white" ? "Black" : "White"} wins`
                : "Stalemate"}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
