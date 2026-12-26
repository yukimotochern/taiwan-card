import { GameAction } from './actions.js';
import { GameState } from './state.js';

export type GameReducer = (input: {
  gameState: GameState;
  action: GameAction;
}) => { nextGameState: GameState };
