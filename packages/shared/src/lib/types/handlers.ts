import * as z from 'zod';

export const HANDLER_IDS = ['H1', 'H2', 'H3', 'H4', 'H5'] as const;
export const handlerIdSchema = z.enum(HANDLER_IDS);
export const handlerIdEnum = handlerIdSchema.enum;
export type HandlerId = z.output<typeof handlerIdSchema>;
