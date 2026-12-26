import { TypedProcessHandler, TypedProcess } from '../../../types/processes.js';
import * as z from 'zod';
import { handlerIdEnum, HandlerId } from '../../../types/handlers.js';
import {
  getPhaseTransitionActionSchema,
  gameActionTypeEnum,
} from '../../../types/actions.js';
import { GamePhase } from '../../../types/gamePhases.js';
import { processIdEnum } from '../../../types/processes.js';

export const SECRET_DEPLOYMENT_HANDLER_NAMES = ['init', 'reactions'] as const;
