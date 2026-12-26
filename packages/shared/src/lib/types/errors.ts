import { GameState, GameResult } from '../types/state.js';

export class GameResultError extends Error {
  constructor(
    message: string,
    finalGameState: GameState,
    public readonly gameResult: GameResult,
  ) {
    super(message);
    this.name = 'GameResultError';
    Object.setPrototypeOf(this, GameResultError.prototype);
    finalGameState.gameResult = gameResult;
    if (gameResult === null) {
      throw new Error('gameResult cannot be null in GameResultError');
    }
  }
}
