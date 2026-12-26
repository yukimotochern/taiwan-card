import * as z from 'zod';
import { gamePhaseSchema } from './gamePhases.js';
import { playerSchema } from './player.js';
import { processSchema } from './processes.js';

/* Card Colors */
export const CARD_COLORS = [
  'BLACK',
  'WHITE',
  'GRAY',
  'PINK',
  'GREEN',
  'RED',
] as const;
export const cardColorSchema = z.enum(CARD_COLORS);
export const cardColorEnum = cardColorSchema.enum;
export type CardColor = z.output<typeof cardColorSchema>;

/* Card Types */
export const CARD_TYPES = [
  'TACTIC_CARD',
  'REGULAR_FIGURE_CARD',
  'EXTENDED_FIGURE_CARD',
  'COUNTERMEASURE_CARD',
] as const;
export const cardTypeSchema = z.enum(CARD_TYPES);
export const cardTypeEnum = cardTypeSchema.enum;
export type CardType = z.output<typeof cardTypeSchema>;

/* Card Facings */
export const CARD_FACINGS = ['FACE_UP', 'FACE_DOWN', 'UNSET'] as const;
export const cardFacingSchema = z.enum(CARD_FACINGS);
export const cardFacingEnum = cardFacingSchema.enum;
export type CardFacing = z.output<typeof cardFacingSchema>;

/* Card Alignments */
export const CARD_ALIGNMENTS = ['LEFT', 'CENTER', 'RIGHT', 'UNSET'] as const;
export const cardAlignmentSchema = z.enum(CARD_ALIGNMENTS);
export const cardAlignmentEnum = cardAlignmentSchema.enum;
export type CardAlignment = z.output<typeof cardAlignmentSchema>;

/* Tactic Card */
export const tacticCardStateSchema = z.object({
  id: z.string(),
  type: z.literal(cardTypeEnum.TACTIC_CARD),
  fundingLevel: z.number(),
  color: cardColorSchema,
  orientation: z.union([
    z.object({
      facing: z.literal(cardFacingEnum.FACE_UP),
      alignment: z.literal(cardAlignmentEnum.CENTER),
    }),
    z.object({
      facing: z.literal(cardFacingEnum.FACE_DOWN),
      alignment: z.literal(cardAlignmentEnum.CENTER),
    }),
    z.object({
      facing: z.literal(cardFacingEnum.UNSET),
      alignment: z.literal(cardAlignmentEnum.UNSET),
    }),
  ]),
  ownedBy: playerSchema,
  controlledBy: playerSchema,
});
export type TacticCardState = z.output<typeof tacticCardStateSchema>;

/* Figure Card */
export const regularFigureCardStateSchema = z.object({
  id: z.string(),
  type: z.literal(cardTypeEnum.REGULAR_FIGURE_CARD),
  influenceRank: z.number(),
  centralAttack: z.number(),
  leftAttack: z.number(),
  rightAttack: z.number(),
  sex: z.enum(['XX', 'XY', 'UNKNOWN', 'OTHER']),
  gender: z.enum(['MALE', 'FEMALE', 'UNKNOWN', 'NON_BINARY']),
  age: z.number(),
  nationality: z.string(),
  orientation: z.union([
    z.object({
      facing: z.literal(cardFacingEnum.FACE_UP),
      alignment: z.literal(cardAlignmentEnum.CENTER),
    }),
    z.object({
      facing: z.literal(cardFacingEnum.FACE_UP),
      alignment: z.literal(cardAlignmentEnum.LEFT),
    }),
    z.object({
      facing: z.literal(cardFacingEnum.FACE_UP),
      alignment: z.literal(cardAlignmentEnum.RIGHT),
    }),
    z.object({
      facing: z.literal(cardFacingEnum.FACE_DOWN),
      alignment: z.literal(cardAlignmentEnum.CENTER),
    }),
    z.object({
      facing: z.literal(cardFacingEnum.UNSET),
      alignment: z.literal(cardAlignmentEnum.UNSET),
    }),
  ]),
  ownedBy: playerSchema,
  controlledBy: playerSchema,
});
export type RegularFigureCardState = z.output<
  typeof regularFigureCardStateSchema
>;

/* Extended Figure Card */
export const extendedFigureCardStateSchema =
  regularFigureCardStateSchema.extend({
    type: z.literal(cardTypeEnum.EXTENDED_FIGURE_CARD),
  });
export type ExtendedFigureCardState = z.output<
  typeof extendedFigureCardStateSchema
>;

/* Countermeasure Card */
export const countermeasureCardStateSchema = z.object({
  id: z.string(),
  type: z.literal(cardTypeEnum.COUNTERMEASURE_CARD),
  fundingLevel: z.number(),
  color: cardColorSchema,
  orientation: z.union([
    z.object({
      facing: z.literal(cardFacingEnum.FACE_UP),
      alignment: z.literal(cardAlignmentEnum.CENTER),
    }),
    z.object({
      facing: z.literal(cardFacingEnum.FACE_DOWN),
      alignment: z.literal(cardAlignmentEnum.CENTER),
    }),
  ]),
  ownedBy: playerSchema,
  controlledBy: playerSchema,
});
export type CountermeasureCardState = z.output<
  typeof countermeasureCardStateSchema
>;

/* Card Unions */
export const regularCardStateSchema = z.discriminatedUnion('type', [
  tacticCardStateSchema,
  regularFigureCardStateSchema,
  countermeasureCardStateSchema,
]);
export type RegularCardState = z.output<typeof regularCardStateSchema>;
export const cardStateSchema = z.discriminatedUnion('type', [
  tacticCardStateSchema,
  regularFigureCardStateSchema,
  extendedFigureCardStateSchema,
  countermeasureCardStateSchema,
]);
export type CardState = z.output<typeof cardStateSchema>;

/* Field Occupation Status */
export const FIELD_OCCUPATION_STATUSES = ['EMPTY', 'OCCUPIED'] as const;
export const fieldOccupationStatusSchema = z.enum(FIELD_OCCUPATION_STATUSES);
export const fieldOccupationStatusEnum = fieldOccupationStatusSchema.enum;
export type FieldOccupationStatus = z.output<
  typeof fieldOccupationStatusSchema
>;

/* Field State */
export const fieldStateSchema = z.object({
  occupationState: z.discriminatedUnion('status', [
    z.object({
      status: z.literal('EMPTY'),
    }),
    z.object({
      status: z.literal('OCCUPIED'),
      card: cardStateSchema,
      supporters: z.array(cardStateSchema),
    }),
  ]),
});

/* Player State */
export const playerStateSchema = z.object({
  bankAccount: z.number(),
  regularDeck: z.array(regularCardStateSchema),
  extendedDeck: z.array(extendedFigureCardStateSchema),
  hand: z.array(regularCardStateSchema),
  deadZone: z.array(cardStateSchema),
  silencedZone: z.array(cardStateSchema),
});

/* Game Phase State */
export const gamePhaseStateSchema = z.discriminatedUnion('type', [
  z.object({
    type: gamePhaseSchema,
  }),
]);

/* Game Result */
export const GAME_RESULTS = ['DRAW', 'PLAYER_1_WIN', 'PLAYER_2_WIN'] as const;
export const gameResultSchema = z.enum(GAME_RESULTS);
export const gameResultEnum = gameResultSchema.enum;
export type GameResult = z.output<typeof gameResultSchema>;

/* Game State */
export const gameStateSchema = z.object({
  turn: z.int().nonnegative(),
  phase: gamePhaseStateSchema,
  activePlayer: playerSchema,
  player1: playerStateSchema,
  player2: playerStateSchema,
  /**
   * Coordinates are defined from the player1's perspective
   * (0, 0) is the bottom-left
   * (4, 4) is the top-right
   * (4, 0) is the bottom-right
   * (0, 4) is the top-left
   */
  fields: z.array(z.array(fieldStateSchema).length(5)).length(5),
  rootProcess: processSchema,
  gameResult: gameResultSchema.or(z.null()),
  nextActionJsonSchema: z.record(z.string(), z.unknown()).or(z.null()),
  randomSeed: z.number(),
  randomSeedIndex: z.number(),
});

export type GameState = z.output<typeof gameStateSchema>;
export const gameStateJsonSchema = z.toJSONSchema(gameStateSchema);
