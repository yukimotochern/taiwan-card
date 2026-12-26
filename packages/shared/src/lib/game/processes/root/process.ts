import { TypedProcessHandler, TypedProcess } from '../../../types/processes.js';
import * as z from 'zod';
import { handlerIdEnum, HandlerId } from '../../../types/handlers.js';
import {
  getPhaseTransitionActionSchema,
  gameActionTypeEnum,
} from '../../../types/actions.js';
import { GamePhase } from '../../../types/gamePhases.js';
import { processIdEnum } from '../../../types/processes.js';

/* Root Handler Names */
export const ROOT_HANDLER_NAMES = [
  'start',
  'draw',
  'mainPhaseLoop',
  'attackPhaseLoop',
  'end',
] as const;
export const rootHandlerNameSchema = z.enum(ROOT_HANDLER_NAMES);
export const rootHandlerNameEnum = rootHandlerNameSchema.enum;
export type RootHandlerName = z.output<typeof rootHandlerNameSchema>;

/* Root Handler Map */
export const rootHandlerMap = {
  [rootHandlerNameEnum.start]: {
    id: handlerIdEnum.H1,
  },
  [rootHandlerNameEnum.draw]: {
    id: handlerIdEnum.H2,
  },
  [rootHandlerNameEnum.mainPhaseLoop]: {
    id: handlerIdEnum.H3,
  },
  [rootHandlerNameEnum.attackPhaseLoop]: {
    id: handlerIdEnum.H4,
  },
  [rootHandlerNameEnum.end]: {
    id: handlerIdEnum.H5,
  },
} as const satisfies Record<RootHandlerName, { id: HandlerId }>;
export type RootHandlerMap = typeof rootHandlerMap;
export type RootHandlerIds = RootHandlerMap[keyof RootHandlerMap]['id'];

/* Root Process */
type RootProcess = TypedProcess<
  {
    isStartEventCollected: boolean;
    isEndEventCollected: boolean;
    isDrawnEventCollected: boolean;
    nextPhase: GamePhase | null;
  },
  RootHandlerName
>;

export const initialRootProcess: RootProcess = {
  id: processIdEnum.root,
  head: rootHandlerNameEnum.start,
  data: {
    isStartEventCollected: false,
    isEndEventCollected: false,
    isDrawnEventCollected: false,
    nextPhase: null,
  },
  handlers: rootHandlerMap,
};

/* Root Process Handler */
export const rootProcessHandlers: Record<
  RootHandlerIds,
  TypedProcessHandler<RootProcess>
> = {
  [rootHandlerMap.start.id]({ gameState, process }) {
    if (!process.data.isStartEventCollected) {
      /* TODO collect and determine child event processes sequence */
      process.data.isStartEventCollected = true;
      return;
    }
    switch (gameState.phase.type) {
      case 'DRAW':
        process.head = rootHandlerNameEnum.draw;
        return;
      case 'MAIN_1':
      case 'MAIN_2':
        process.head = rootHandlerNameEnum.mainPhaseLoop;
        return;
      case 'ATTACK':
        process.head = rootHandlerNameEnum.attackPhaseLoop;
        return;
      default:
        throw new Error(
          `Invalid game phase for start phase transition: ${gameState.phase.type}`,
        );
    }
  },
  [rootHandlerMap.draw.id]({ process }) {
    if (!process.data.isDrawnEventCollected) {
      /* TODO collect and determine child event processes sequence */
      process.data.isDrawnEventCollected = true;
      return;
    }
    process.data.nextPhase = 'MAIN_1';
    process.head = rootHandlerNameEnum.end;
  },
  [rootHandlerMap.mainPhaseLoop.id]({ gameState, action, process }) {
    const phase = gameState.phase;
    /* TODO implement main phase loop */
    switch (action.type) {
      case gameActionTypeEnum.PHASE_TRANSITION: {
        process.data.nextPhase = action.nextPhase;
        process.head = rootHandlerNameEnum.end;
        return;
      }
      default: {
        /* Collect next actions from cards */
        /**
         * - active player required actions
         * - opponent required actions
         * - active player optional actions
         * - opponent optional actions
         */
        gameState.nextActionJsonSchema = z.toJSONSchema(
          getPhaseTransitionActionSchema({
            phases:
              phase.type === 'MAIN_1' ? ['ATTACK', 'MAIN_2', 'DRAW'] : ['DRAW'],
            actor: gameState.activePlayer,
          }),
        );
        return;
      }
    }
  },
  [rootHandlerMap.attackPhaseLoop.id]({ gameState, action, process }) {
    /* TODO implement attack phase loop */
    switch (action.type) {
      case gameActionTypeEnum.PHASE_TRANSITION: {
        process.data.nextPhase = action.nextPhase;
        process.head = rootHandlerNameEnum.end;
        return;
      }
      default: {
        gameState.nextActionJsonSchema = z.toJSONSchema(
          getPhaseTransitionActionSchema({
            phases: ['MAIN_2', 'DRAW'],
            actor: gameState.activePlayer,
          }),
        );
        return;
      }
    }
  },
  [rootHandlerMap.end.id]({ gameState, process }) {
    /* TODO collect and determine child events sequence */
    if (!process.data.isEndEventCollected) {
      /* TODO collect and determine child event processes sequence */
      process.data.isEndEventCollected = true;
      return;
    }
    if (process.data.nextPhase === null) {
      throw new Error('Next phase is not set in end phase');
    }
    gameState.phase = { type: process.data.nextPhase };
    process.head = rootHandlerNameEnum.start;
    if (process.data.nextPhase === 'DRAW') {
      /* Reset root process data for new turn */
      process.data = initialRootProcess.data;
      gameState.activePlayer =
        gameState.activePlayer === 'PLAYER_1' ? 'PLAYER_2' : 'PLAYER_1';
    }
    return;
  },
};
