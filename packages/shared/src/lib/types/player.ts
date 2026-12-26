import * as z from 'zod';

/* Players */
export const PLAYERS = ['PLAYER_1', 'PLAYER_2'] as const;
export const playerSchema = z.enum(PLAYERS);
export const playerEnum = playerSchema.enum;
export type Player = z.output<typeof playerSchema>;
