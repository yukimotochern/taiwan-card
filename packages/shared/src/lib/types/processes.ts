import * as z from 'zod';
import { GameState } from './state.js';
import { GameAction } from './actions.js';

export const PROCESS_IDS = ['root'] as const;
export const processIdSchema = z.enum(PROCESS_IDS);
export const processIdEnum = processIdSchema.enum;
export type ProcessId = z.output<typeof processIdSchema>;

export const processSchema = z.object({
  id: z.string(),
  head: z.string(),
  get child() {
    return processSchema.optional();
  },
  get parent() {
    return processSchema.optional();
  },
  data: z.json(),
  handlers: z.record(z.string(), z.object({ id: z.string() })),
});
export type Process = z.output<typeof processSchema>;

export type TypedProcess<Data, HandlerName extends string> = {
  id: string;
  head: HandlerName;
  child?: Process;
  parent?: Process;
  data: Data;
  handlers: Record<HandlerName, { id: string }>;
};

export type ProcessHandler = (input: {
  gameState: GameState;
  action: GameAction;
  process: Process;
}) => void;

export type TypedProcessHandler<P> = (input: {
  gameState: GameState;
  action: GameAction;
  process: P;
}) => void;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyProcessHandler = TypedProcessHandler<any>;
