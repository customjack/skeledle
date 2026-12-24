'use client';

import { useState, useEffect } from 'react';
import SiteLink from '@/components/SiteLink';
import { GameEngine } from '@/lib/services/GameEngine';
import { GameMode, GameState, GameStatus } from '@/lib/models/GameState';
import { AnatomicalPart } from '@/lib/models/AnatomicalPart';
import SearchableDropdown from '@/components/SearchableDropdown';
import BodyDiagramSVG from '@/components/BodyDiagramSVG';
import GuessHistory from '@/components/GuessHistory';
import { AnatomyDatabase, type Catalog } from '@/lib/services/AnatomyDatabase';

export default function Game({ catalog, mode }: { catalog: Catalog; mode: GameMode }) {
  const [engine] = useState(() => new GameEngine(new AnatomyDatabase(catalog)));
  const [gameState, setGameState] = useState<GameState | null>(null);
  const endless = mode === GameMode.ENDLESS;

  useEffect(() => {
    setGameState(engine.createGame(mode));
  }, [engine, mode]);

  const handleGuess = (part: AnatomicalPart) => setGameState(state => state && state.makeGuess(part));
  const resetGame = () => setGameState(engine.createGame(mode));

  if (!gameState) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </main>
    );
  }

  const isGameOver = gameState.status !== GameStatus.PLAYING;
  const hasWon = gameState.status === GameStatus.WON;

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold mb-2 text-blue-600">Skeledle</h1>
          <p className="text-lg text-gray-600">{endless ? 'Endless Mode' : 'Daily Challenge'}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Left side - Body diagram */}
          <div className="flex flex-col items-center">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full">
              <h2 className="text-2xl font-bold mb-4 text-center">
                What is this part?
              </h2>
              <BodyDiagramSVG diagram={gameState.diagram} highlightedPart={gameState.targetPart} />
            </div>
          </div>

          {/* Right side - Game controls */}
          <div className="flex flex-col">
            <div className="bg-white p-6 rounded-lg shadow-lg mb-4">
              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-lg font-semibold">
                    Guesses Remaining: {gameState.getRemainingGuesses()}
                  </span>
                  <div className="flex gap-2">
                    {endless && !isGameOver && (
                      <button
                        onClick={resetGame}
                        className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
                        title="Skip to a new random part"
                      >
                        Skip
                      </button>
                    )}
                    <SiteLink
                      href="/"
                      className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
                    >
                      Back to Menu
                    </SiteLink>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full transition-all"
                    style={{
                      width: `${(gameState.getRemainingGuesses() / GameState.MAX_GUESSES) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {!isGameOver ? (
                <>
                  <SearchableDropdown
                    parts={engine.database.parts}
                    onSelect={handleGuess}
                    disabled={isGameOver}
                  />
                  <p className="text-sm text-gray-600 mt-2">
                    Include the side when the diagram marks left and right.
                  </p>
                </>
              ) : (
                <div className="text-center py-8">
                  {hasWon ? (
                    <>
                      <h2 className="text-3xl font-bold text-green-600 mb-2">
                        Congratulations!
                      </h2>
                      <p className="text-xl mb-4">
                        You correctly identified the {gameState.targetPart.name}!
                      </p>
                    </>
                  ) : (
                    <>
                      <h2 className="text-3xl font-bold text-red-600 mb-2">
                        Game Over
                      </h2>
                      <p className="text-xl mb-4">
                        The correct answer was: <br />
                        <span className="font-bold">{gameState.targetPart.name}</span>
                        <br />
                        <span className="text-gray-600">
                          ({gameState.targetPart.commonName})
                        </span>
                      </p>
                    </>
                  )}

                  <div className="bg-gray-50 p-4 rounded-lg mb-4 text-left max-w-md mx-auto">
                    <div className="mb-2">
                      <div className="text-sm text-gray-500">Medical Name</div>
                      <div className="text-lg font-bold text-gray-900">
                        {gameState.targetPart.name}
                      </div>
                    </div>
                    <div className="mb-2">
                      <div className="text-sm text-gray-500">Common Name</div>
                      <div className="text-base font-semibold text-gray-700">
                        {gameState.targetPart.commonName}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t">
                      <div>
                        <div className="text-xs text-gray-500">System</div>
                        <div className="text-sm font-medium capitalize">
                          {gameState.targetPart.system}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Region</div>
                        <div className="text-sm font-medium capitalize">
                          {gameState.targetPart.region.replace('_', ' ')}
                        </div>
                      </div>
                    </div>
                    {gameState.targetPart.aliases.length > 0 && (
                      <div className="pt-2 border-t mt-2">
                        <div className="text-xs text-gray-500 mb-1">Also known as</div>
                        <div className="text-sm text-gray-700">
                          {gameState.targetPart.aliases.join(', ')}
                        </div>
                      </div>
                    )}
                  </div>
                  {endless ? (
                    <button
                      onClick={resetGame}
                      className="px-8 py-3 bg-green-600 text-white text-lg font-semibold rounded-lg hover:bg-green-700 transition-colors"
                  >
                      Play Again
                    </button>
                  ) : (
                    <p>Come back tomorrow for the next challenge.</p>
                  )}
                </div>
              )}
            </div>

            <GuessHistory guesses={gameState.guesses} />
          </div>
        </div>
      </div>
    </main>
  );
}
