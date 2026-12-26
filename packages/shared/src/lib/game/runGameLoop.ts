import { GameReducer } from '../types/reducers.js';
import Ajv from 'ajv/dist/2020.js';
import { GameResultError } from '../types/errors.js';
import { getProcessHandlerByGameState } from './getProcessHandlerByGameState.js';
import { produce, enablePatches } from 'immer';
import { GameState } from '../types/state.js';

enablePatches();

const ajv = new Ajv.Ajv2020();

export const runGameLoop: GameReducer = ({ gameState, action }) => {
  /* Validate action */
  const { nextActionJsonSchema } = gameState;
  if (nextActionJsonSchema === null) {
    throw new Error('No action is allowed in the current game state');
  }
  const nextActionValidate = ajv.compile(nextActionJsonSchema);
  if (!nextActionValidate(action)) {
    throw new Error(
      `Invalid action for current game state: ${ajv.errorsText(nextActionValidate.errors)}`,
    );
  }

  /* Prepare next game state */
  let nextGameState = produce(gameState, (state) => {
    state.nextActionJsonSchema = null;
  });

  let isFirstIteration = true;
  while (nextGameState.nextActionJsonSchema === null) {
    nextGameState = produce(
      nextGameState,
      (
        /**
         * It was originally given as Writable<GameState>, however, we assert it as GameState here.
         * This is to prevent TypeScript considering the recursive types to be too complex.
         */
        state: GameState,
      ) => {
        try {
          /* Find current handler */
          const { handler, process } = getProcessHandlerByGameState(state);
          /* Execute current handler */
          handler({
            gameState: state,
            action: isFirstIteration
              ? action
              : {
                  type: 'NULL',
                  actor: action.actor,
                },
            process,
          });
        } catch (error) {
          if (error instanceof GameResultError) {
            state.nextActionJsonSchema = null;
          } else {
            throw error;
          }
        }
      },
      (patches) => {
        // TODO: record all existing state and prevent infinite loop
        if (patches.length === 0) {
          throw new Error('Game loop did not progress; no patches were made');
        }
      },
    );
    isFirstIteration = false;
  }
  return { nextGameState };
};
