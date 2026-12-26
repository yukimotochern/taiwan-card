import * as z from 'zod';
import { GamePhase, gamePhaseSchema } from './gamePhases.js';
import { playerEnum, Player } from './player.js';

/* Game Action Types */
export const GAME_ACTION_TYPES = ['NULL', 'START', 'PHASE_TRANSITION'] as const;
export const gameActionTypeSchema = z.enum(GAME_ACTION_TYPES);
export const gameActionTypeEnum = gameActionTypeSchema.enum;
export type GameActionType = z.output<typeof gameActionTypeSchema>;

/**
 * Null Game Action
 * When action is already handled in other handler.
 */
export const nullGameActionSchema = z.object({
  type: z.literal(gameActionTypeEnum.NULL),
  actor: playerEnum.PLAYER_1,
});
export type NullGameAction = z.output<typeof nullGameActionSchema>;

/* Start Game Action */
export const startGameActionSchema = z.object({
  type: z.literal(gameActionTypeEnum.START),
  actor: z.literal(playerEnum.PLAYER_1),
});
export type StartGameAction = z.output<typeof startGameActionSchema>;

/* Phase Transition Action */
export const getPhaseTransitionActionSchema = <Phases extends GamePhase>({
  phases,
  actor,
}: {
  phases: Phases[];
  actor: Player;
}) =>
  z.object({
    type: z.literal(gameActionTypeEnum.PHASE_TRANSITION),
    nextPhase: gamePhaseSchema.extract(phases),
    actor: z.literal(actor),
  });

export const phaseTransitionActionSchema = z.object({
  type: z.literal(gameActionTypeEnum.PHASE_TRANSITION),
  nextPhase: gamePhaseSchema,
  actor: playerEnum,
});

export type PhaseTransitionAction = z.output<
  typeof phaseTransitionActionSchema
>;

/* Game Actions */
export const gameActionSchema = z.discriminatedUnion('type', [
  nullGameActionSchema,
  startGameActionSchema,
  phaseTransitionActionSchema,
]);
export type GameAction = z.output<typeof gameActionSchema>;
