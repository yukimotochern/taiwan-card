import * as z from 'zod';

/* Game Phase */
export const GAME_PHASES = ['DRAW', 'MAIN_1', 'ATTACK', 'MAIN_2'] as const;
export const gamePhaseSchema = z.enum(GAME_PHASES);
export const gamePhaseEnum = gamePhaseSchema.enum;
export type GamePhase = z.output<typeof gamePhaseSchema>;
