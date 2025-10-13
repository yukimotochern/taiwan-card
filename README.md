# TaiwanCard

## Abstract Design of Games

High level requirements:

1. There exists a visual representation of the game progress that human can check. The visual representation might not be complete in that some part could be code.
2. The visual representation is defined by some abstract interfaces that must be implemented by the LLM.

Abstract entities:

- Card
- CardZone
- Player

... this is hard to design before any game implementations. Hence, we should first design some games and then summarize the common traits before come up with this abstract interface.

## A Human-Designed Yu-Gi-Oh!-Inspired Card Game

### Principals

- The player going second has little thing to do except hand-trap.
- Monsters can only attack opponent's monster and the opponent. Why not loose this constraint?
- Monsters has significantly more strategies/variants/labels/attributes than traps and spells.
- Life point > 0 doesn't give much advantage though LP determine the outcome of the game.

- projects
- game - ts library for core game related logic
- game-cli - ts library for CLI wrapper of the game
- backend - colyseus websocket server
- frontend - react/phaser app
