import { GameState } from '../types/state.js';
import * as z from 'zod';
import { shuffle } from './shuffle.js';
import { startGameActionSchema } from '../types/actions.js';
import { initialRootProcess } from './processes/root/process.js';

export const startNewGame = ({
  randomSeed,
  randomSeedIndex,
  player1Decks,
  player2Decks,
}: {
  randomSeed: number;
  randomSeedIndex: number;
  player1Decks: Pick<GameState['player1'], 'regularDeck' | 'extendedDeck'>;
  player2Decks: Pick<GameState['player2'], 'regularDeck' | 'extendedDeck'>;
}): GameState => {
  /* Shuffle Decks */
  let currentRandomSeedIndex = randomSeedIndex;
  currentRandomSeedIndex = shuffle(
    player1Decks.regularDeck,
    randomSeed,
    currentRandomSeedIndex,
  );
  currentRandomSeedIndex = shuffle(
    player1Decks.extendedDeck,
    randomSeed,
    currentRandomSeedIndex,
  );
  currentRandomSeedIndex = shuffle(
    player2Decks.regularDeck,
    randomSeed,
    currentRandomSeedIndex,
  );
  currentRandomSeedIndex = shuffle(
    player2Decks.extendedDeck,
    randomSeed,
    currentRandomSeedIndex,
  );

  /* Draw 5 cards for each player */
  const player1Hand = player1Decks.regularDeck.splice(0, 5);
  const player2Hand = player2Decks.regularDeck.splice(0, 5);

  return {
    turn: 0,
    activePlayer: 'PLAYER_1',
    gameResult: null,
    phase: {
      type: 'MAIN_1',
    },
    rootProcess: initialRootProcess,
    player1: {
      bankAccount: 12000,
      regularDeck: player1Decks.regularDeck,
      extendedDeck: player1Decks.extendedDeck,
      hand: player1Hand,
      deadZone: [],
      silencedZone: [],
    },
    player2: {
      bankAccount: 12000,
      regularDeck: player2Decks.regularDeck,
      extendedDeck: player2Decks.extendedDeck,
      hand: player2Hand,
      deadZone: [],
      silencedZone: [],
    },
    fields: Array.from({ length: 5 }, () =>
      Array.from({ length: 5 }, () => ({
        occupationState: { status: 'EMPTY' },
      })),
    ),
    nextActionJsonSchema: z.toJSONSchema(startGameActionSchema),
    randomSeed,
    randomSeedIndex: currentRandomSeedIndex,
  };
};
