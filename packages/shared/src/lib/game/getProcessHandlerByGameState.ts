import {
  AnyProcessHandler,
  ProcessHandler,
  Process,
} from '../types/processes.js';
import { GameState } from '../types/state.js';
import { rootProcessHandlers } from './processes/root/process.js';

const handlersMap: Record<string, AnyProcessHandler> = {
  ...rootProcessHandlers,
};

export const getProcessHandlerByGameState = ({
  rootProcess,
}: GameState): {
  handler: ProcessHandler;
  process: Process;
} => {
  const maxProcessDepth = 100;
  let depth = 0;
  let process: Process = rootProcess;
  while (depth < maxProcessDepth) {
    if (process.child) {
      process = process.child;
    } else {
      const handlerId = process.handlers[process.head].id;
      return { handler: handlersMap[handlerId], process };
    }
    depth++;
  }
  throw new Error(
    `Exceeded max process depth of ${maxProcessDepth} when getting process handler`,
  );
};
