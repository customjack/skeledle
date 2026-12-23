import { GameState, GameMode } from '../models/GameState';
import { AnatomyDatabase } from './AnatomyDatabase';

export class GameEngine {
  private readonly targets;

  constructor(readonly database: AnatomyDatabase) {
    this.targets = database.diagrams.flatMap(diagram =>
      diagram.parts.map(part => ({ diagram, part }))
    );
  }

  createGame(mode: GameMode, now = new Date()): GameState {
    // Local calendar days, independent of daylight saving transitions.
    const day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
    const seed = day - Date.UTC(2024, 0, 1) / 86400000;
    const index = mode === GameMode.DAILY
      ? ((seed % this.targets.length) + this.targets.length) % this.targets.length
      : Math.floor(Math.random() * this.targets.length);
    const { diagram, part } = this.targets[index];
    return new GameState(part, mode, diagram);
  }
}
