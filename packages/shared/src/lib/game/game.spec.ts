import { RegularFigureCardState } from '../types/state.js';
import { runGameLoop } from './runGameLoop.js';
import { startNewGame } from './startNewGame.js';

const dummyFigureCard: RegularFigureCardState = {
  id: 'card-dummy',
  type: 'REGULAR_FIGURE_CARD',
  influenceRank: 0,
  centralAttack: 1000,
  leftAttack: 1000,
  rightAttack: 1000,
  sex: 'XY',
  gender: 'MALE',
  age: 31,
  nationality: 'TAIWAN',
  orientation: {
    facing: 'UNSET',
    alignment: 'UNSET',
  },
  ownedBy: 'PLAYER_1',
  controlledBy: 'PLAYER_1',
};

const startDummyGame = (seed: number) =>
  startNewGame({
    randomSeed: seed,
    randomSeedIndex: 0,
    player1Decks: {
      regularDeck: Array(40)
        .fill(dummyFigureCard)
        .map((card, index) => ({
          ...card,
          id: `card-${index}`,
          ownedBy: 'PLAYER_1',
          controlledBy: 'PLAYER_1',
        })),
      extendedDeck: Array(20)
        .fill({
          ...dummyFigureCard,
          type: 'EXTENDED_FIGURE_CARD',
        })
        .map((card, index) => ({
          ...card,
          id: `ext-card-${index}`,
          ownedBy: 'PLAYER_1',
          controlledBy: 'PLAYER_1',
        })),
    },
    player2Decks: {
      regularDeck: Array(40)
        .fill(dummyFigureCard)
        .map((card, index) => ({
          ...card,
          id: `card-${index}`,
          ownedBy: 'PLAYER_2',
          controlledBy: 'PLAYER_2',
        })),
      extendedDeck: Array(20)
        .fill({
          ...dummyFigureCard,
          type: 'EXTENDED_FIGURE_CARD',
        })
        .map((card, index) => ({
          ...card,
          id: `ext-card-${index}`,
          ownedBy: 'PLAYER_2',
          controlledBy: 'PLAYER_2',
        })),
    },
  });

describe('basic game loop', () => {
  it('should start a new game', () => {
    /**
     * start a new game
     * randomly deal 5 cards to each player
     *  - player 1 and player 2 each have 5 cards in hand
     *  - different seeds generate different hands
     *  - same seed generates the same hands
     * Regular decks are shuffled
     */
    const gameState = startDummyGame(12345);

    expect(gameState.player1.hand.length).toBe(5);
    expect(gameState.player2.hand.length).toBe(5);
    expect(new Set(gameState.player1.hand.map((card) => card.id))).not.toEqual(
      new Set(gameState.player2.hand.map((card) => card.id)),
    );

    // should shuffle differently with different seeds
    const gameState2 = startDummyGame(54321);
    const gameState3 = startDummyGame(12345);
    expect(new Set(gameState.player1.hand.map((card) => card.id))).toEqual(
      new Set(gameState3.player1.hand.map((card) => card.id)),
    );
    expect(new Set(gameState.player1.hand.map((card) => card.id))).not.toEqual(
      new Set(gameState2.player1.hand.map((card) => card.id)),
    );
    // Regular decks should be shuffled
    expect(gameState.player1.regularDeck.map((card) => card.id)).not.toEqual(
      Array(40)
        .fill(0)
        .map((_, index) => `card-${index}`),
    );
  });

  it('should run the first game loop', () => {
    /**
     * Get the initial game state
     * Start the first game loop with StartGameAction
     */
    const gameState = startDummyGame(12345);
    expect(() =>
      runGameLoop({
        gameState,
        action: {
          type: 'START',
          actor: 'PLAYER_1',
        },
      }),
    ).not.toThrow();
  });

  it('should handle phase transition action', () => {
    let player1MainPhase1 = startDummyGame(12345);
    expect(player1MainPhase1.phase.type).toBe('MAIN_1');

    // Always start from player 1's turn
    expect(() =>
      runGameLoop({
        gameState: player1MainPhase1,
        action: {
          type: 'START',
          actor: 'PLAYER_2' as never,
        },
      }),
    ).toThrow();

    // Immutability check
    expect(player1MainPhase1).toEqual(startDummyGame(12345));

    // Valid start action by active player
    player1MainPhase1 = runGameLoop({
      gameState: player1MainPhase1,
      action: {
        type: 'START',
        actor: 'PLAYER_1',
      },
    }).nextGameState;

    // Only active player can perform phase transition
    expect(() =>
      runGameLoop({
        gameState: player1MainPhase1,
        action: {
          type: 'PHASE_TRANSITION',
          nextPhase: 'MAIN_2',
          actor: 'PLAYER_2',
        },
      }),
    ).toThrow();

    // Valid phase transition by active player
    const { nextGameState: player1AttackPhase } = runGameLoop({
      gameState: player1MainPhase1,
      action: {
        type: 'PHASE_TRANSITION',
        nextPhase: 'ATTACK',
        actor: 'PLAYER_1',
      },
    });
    expect(player1AttackPhase.phase.type).toBe('ATTACK');

    // Invalid phase transition (skipping phases)
    expect(() =>
      runGameLoop({
        gameState: player1AttackPhase,
        action: {
          type: 'PHASE_TRANSITION',
          nextPhase: 'MAIN_1',
          actor: 'PLAYER_1',
        },
      }),
    ).toThrow();

    // Valid phase transitions
    const { nextGameState: player1MainPhase2 } = runGameLoop({
      gameState: player1AttackPhase,
      action: {
        type: 'PHASE_TRANSITION',
        nextPhase: 'MAIN_2',
        actor: 'PLAYER_1',
      },
    });
    expect(player1MainPhase2.phase.type).toBe('MAIN_2');

    /**
     * End of turn transition by transitioning to DRAW phase for the opponent.
     * Currently draw action is not implemented, so it automatically transitions
     * to the next phase.
     */
    const { nextGameState: player2MainPhase1 } = runGameLoop({
      gameState: player1AttackPhase,
      action: {
        type: 'PHASE_TRANSITION',
        nextPhase: 'DRAW',
        actor: 'PLAYER_1',
      },
    });
    expect(player2MainPhase1.phase.type).toBe('MAIN_1');
    expect(player2MainPhase1.activePlayer).toBe('PLAYER_2');

    expect(() =>
      runGameLoop({
        gameState: player2MainPhase1,
        action: {
          type: 'PHASE_TRANSITION',
          nextPhase: 'MAIN_1',
          actor: 'PLAYER_1',
        },
      }),
    ).toThrow();

    const { nextGameState: player2AttackPhase } = runGameLoop({
      gameState: player2MainPhase1,
      action: {
        type: 'PHASE_TRANSITION',
        nextPhase: 'ATTACK',
        actor: 'PLAYER_2',
      },
    });
    expect(player2AttackPhase.phase.type).toBe('ATTACK');

    const { nextGameState: player2MainPhase2 } = runGameLoop({
      gameState: player2AttackPhase,
      action: {
        type: 'PHASE_TRANSITION',
        nextPhase: 'MAIN_2',
        actor: 'PLAYER_2',
      },
    });
    expect(player2MainPhase2.phase.type).toBe('MAIN_2');

    /**
     * End of turn transition by transitioning to DRAW phase for the opponent.
     * Currently draw action is not implemented, so it automatically transitions
     * to the next phase.
     */
    const { nextGameState: player1MainPhase1Again } = runGameLoop({
      gameState: player2MainPhase2,
      action: {
        type: 'PHASE_TRANSITION',
        nextPhase: 'DRAW',
        actor: 'PLAYER_2',
      },
    });
    expect(player1MainPhase1Again.phase.type).toBe('MAIN_1');
    expect(player1MainPhase1Again.activePlayer).toBe('PLAYER_1');
  });

  it('should handle deployment action');

  it('should handle effect activation action');

  it('should handle attack action');

  it('should handle surrender action');

  it('should prevent invalid actions');

  it(
    'should stop resolving when encountering operations targeting former game states',
  );

  it('should stop on max operation count to prevent infinite execution');

  it(
    'should end with a winner or a draw immediately whenever bankAccount reaches zero or below',
  );
});
