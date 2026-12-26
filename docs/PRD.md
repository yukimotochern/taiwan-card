# Product Requirements Document

## AI Card Game Design and Playtesting Studio

## 1. Product Summary

Build an AI-assisted environment for rapidly designing and playtesting complex card and tabletop games.

Designers write game rules, card definitions, decks, and scenarios in Markdown. An AI game master reads those files, interprets player actions, maintains the current game state as auditable JSON, performs ad hoc computation using TypeScript or JavaScript, and renders the game through predefined reusable UI components.

The central product is not a universal deterministic game engine.

The central product is a predefined, extensible protocol connecting:

1. Game semantics
2. Canonical JSON game state
3. Available player interactions
4. Reusable UI components
5. Auditable state transitions

This protocol defines the space of games and rule experiments the platform can support.

The initial product is a design and playtesting workbench. The long-term vision is an AI-hosted tabletop platform where the AI can teach games, manage game state, explain rulings, play missing participants, and act like knowledgeable board-game café staff.

---

# 2. Problem

Card-game design usually requires a slow iteration loop:

1. Write or modify rules.
2. Create cards.
3. Prepare a physical or digital prototype.
4. Find playtest partners.
5. Explain the game.
6. Track state manually.
7. Discover unclear rules or broken interactions.
8. Rewrite the rules and repeat.

Building a custom digital implementation is also expensive. A traditional rules engine must encode every mechanic, timing rule, exception, and interaction before meaningful playtesting can begin.

A general-purpose deterministic engine cannot realistically support every possible future mechanic.

Pure AI simulation is more flexible, but without structured state and UI constraints it becomes difficult to:

- Present the game clearly
- Inspect the AI’s understanding
- Replay actions
- Detect incorrect state mutations
- Build reliable interactions
- Support hidden information
- Compare rule versions

The product must combine AI flexibility with a finite and auditable representation of game state and interaction.

---

# 3. Product Vision

The core workflow is:

> Write rules in Markdown → Generate a playable JSON state → Render it with reusable UI components → Let AI manage the game → Audit every transition → Refine the rules → Play again

The AI should behave as a combination of:

- Referee
- Opponent
- Rules editor
- Playtest partner
- Design analyst
- New-player teacher
- Game host

The platform should support complex rule experimentation without requiring the designer to implement a custom game engine or custom frontend for every prototype.

---

# 4. Core Product Thesis

The product supports games that can be represented through a predefined protocol.

That protocol describes:

- Participants
- Entities
- Zones
- Resources
- Attributes
- Relationships
- Turn and phase state
- Pending effects and choices
- Available actions
- Visibility
- Presentation
- State transitions

The protocol should be broad enough to support many card and tabletop games, but constrained enough that the frontend can always present the state using polished reusable components.

The platform does not promise support for any imaginable game.

It promises support for:

> Any turn-based game whose state, choices, and presentation can be expressed through the platform protocol.

---

# 5. Product Principles

## 5.1 Markdown is the design source of truth

Designers write and maintain:

- General rules
- Card definitions
- Glossaries
- Examples
- Deck definitions
- Test scenarios
- Setup instructions

Markdown remains readable, editable, portable, and compatible with Git.

---

## 5.2 JSON is the runtime source of truth

The current game state must always exist as canonical JSON.

The frontend renders from JSON rather than AI prose.

Every state mutation must be inspectable.

---

## 5.3 The protocol defines the experimentation space

The platform supports only mechanics that can be expressed through the protocol or mapped into protocol-visible concepts.

This provides a deliberate balance:

- More flexible than a game-specific engine
- More reliable than unrestricted AI-generated interfaces
- More presentable than arbitrary nested JSON
- More auditable than conversational state

---

## 5.4 Meaning, presentation, and interaction are separate

The protocol must distinguish between:

### Semantic state

What exists and what is currently true.

### Presentation state

How the semantic state should appear.

### Interaction state

What the user is currently allowed or required to do.

A zone may semantically contain cards, visually appear as a stack, and currently allow no interaction.

These are separate concerns.

---

## 5.5 AI interprets rules dynamically

The platform does not need to compile the entire game into a universal rules engine.

The AI may:

- Retrieve relevant rules
- Interpret a player action
- Determine applicable effects
- Perform calculations
- Generate protocol operations
- Update the proposed state
- Explain its reasoning
- Ask questions when required

---

## 5.6 TypeScript or JavaScript supports complex computation

The AI may use ad hoc TypeScript or JavaScript for:

- Damage calculation
- Effect ordering
- Trigger resolution
- Search and simulation
- Resource distribution
- Repeated bookkeeping
- Complex condition checks
- Generation of protocol operations

Python should not be used.

---

## 5.7 Every state transition is auditable

Each action must record:

- Player intent
- Relevant rules and cards
- AI interpretation
- Assumptions
- Ambiguities
- TypeScript or JavaScript execution reference
- Protocol operations
- State before execution
- State after execution
- Human-readable explanation
- Commit status

---

## 5.8 AI must not silently invent rules

When rules are unclear, the AI should:

- Continue with a clearly recorded safe assumption
- Present multiple viable interpretations
- Ask a blocking question

The AI may propose a Markdown patch, but the designer decides whether to accept it.

---

# 6. Target Users

## Primary users

- Independent card-game designers
- Small tabletop studios
- Designers building new mechanics or expansions
- Developers prototyping digital card games

## Secondary users

- Playtest groups
- Custom game communities
- Teachers creating educational games
- Publishers digitizing early prototypes

## Long-term users

- Players learning complex games
- Online tabletop communities
- Board-game cafés
- Publishers providing AI-hosted game sessions
- Groups missing a referee or participant

---

# 7. Core User Stories

## Rule and card authoring

As a designer, I want to write rules and cards in Markdown so that I can work in a familiar and version-controlled format.

As a designer, I want the AI to detect unclear terminology and contradictions before or during play.

---

## Game setup

As a designer, I want the AI to convert my rules and scenario into a valid initial JSON game state.

As a designer, I want to see how each rule concept maps into the game-state protocol.

---

## Playtesting

As a designer, I want to begin a playable session without building a custom game client.

As a solo designer, I want the AI to play the opposing side.

As a designer, I want an adversarial AI to search for exploits and degenerate strategies.

---

## State audit

As a designer, I want to inspect the complete canonical JSON state.

As a designer, I want to see the exact before-and-after values for every action.

As a designer, I want to undo and replay transitions.

---

## UI and interaction

As a designer, I want the game to be rendered through polished reusable components.

As a designer, I want the AI to define legal interactions without generating custom frontend code.

As a player, I want the UI to clearly show what I can currently select, move, choose, confirm, or pass.

---

## Rule clarification

As a designer, I want the AI to ask focused questions when a rule materially affects the outcome.

As a designer, I want accepted answers turned into proposed Markdown changes.

---

## Explanation

As a player, I want to ask why an action is legal or illegal.

As a designer, I want rulings linked to the relevant rule and card text.

---

# 8. Core Product Architecture

The product consists of six major layers.

## 8.1 Markdown project

Stores human-authored rules, cards, decks, and scenarios.

## 8.2 Rule retrieval and project notes

Indexes the project and maintains:

- Glossary
- Rule summaries
- Card references
- Known assumptions
- Open questions
- Game-specific mechanic notes

## 8.3 Semantic game-state protocol

Represents the canonical game state.

## 8.4 Interaction protocol

Represents available actions, player choices, and pending input.

## 8.5 Presentation protocol

Maps semantic state to reusable UI components.

## 8.6 AI game master

Interprets rules, generates protocol operations, performs computation, plays opponents, explains outcomes, and proposes rule changes.

---

# 9. Project Structure

A project may use:

```text
my-game/
  game.md
  glossary.md
  rules/
    setup.md
    turn-structure.md
    combat.md
    timing.md
  cards/
    fire-dragon.md
    counter-spell.md
  decks/
    starter-red.md
    starter-blue.md
  scenarios/
    basic-duel.md
  notes/
    referee-notes.md
```

A card may contain Markdown front matter:

```markdown
---
id: fire-dragon
name: Fire Dragon
kind: unit
cost: 5
tags:
  - dragon
  - fire
---

When Fire Dragon enters play, deal 2 damage to an enemy unit.
```

Front matter provides stable identity and common metadata. The Markdown body expresses designer intent.

---

# 10. Protocol Design

The protocol is divided into three coordinated layers.

## 10.1 Semantic game state

Represents what exists and what is true.

## 10.2 Presentation model

Represents how the semantic state is displayed.

## 10.3 Interaction model

Represents what the current participant may do.

The frontend must not infer rules or legality from semantic state alone.

---

# 11. Semantic Game-State Protocol

Recommended top-level structure:

```json
{
  "protocolVersion": "1.0",
  "gameId": "playtest-001",
  "revision": 17,
  "status": "in_progress",
  "rulesVersion": "rules-v12",
  "cardSetVersion": "cards-v8",
  "participants": {},
  "entities": {},
  "zones": {},
  "resources": {},
  "relationships": [],
  "turn": {},
  "pending": {},
  "extensions": {},
  "metadata": {}
}
```

---

## 11.1 Participants

Participants may represent:

- Human players
- AI players
- Teams
- Shared enemies
- Neutral game controllers

```json
{
  "participants": {
    "player-1": {
      "kind": "player",
      "name": "Alice",
      "controller": "human",
      "attributes": {
        "life": 20
      }
    },
    "player-2": {
      "kind": "player",
      "name": "AI Opponent",
      "controller": "ai",
      "attributes": {
        "life": 18
      }
    }
  }
}
```

Participant attributes are game-defined but must use JSON-compatible values.

---

## 11.2 Entities

An entity is an individual object in the game.

Examples:

- Card
- Token
- Unit
- Tile
- Marker
- Dice
- Location
- Objective
- Effect object

```json
{
  "entities": {
    "entity-17": {
      "definitionId": "fire-dragon",
      "kind": "card",
      "ownerId": "player-1",
      "controllerId": "player-1",
      "zoneId": "player-1-battlefield",
      "face": "front",
      "orientation": "ready",
      "attributes": {
        "power": 4,
        "health": 3,
        "damage": 1
      },
      "counters": {
        "burn": 2
      },
      "tags": ["creature", "dragon", "fire"]
    }
  }
}
```

The protocol does not assign game behavior to `power`, `burn`, or `ready`.

It only provides consistent representation and presentation.

---

## 11.3 Zones

Zones represent containers or spatial areas.

They should support:

- Ordered and unordered contents
- Public and hidden contents
- Ownership
- Capacity
- Stacking
- Grids
- Shared zones
- Participant-specific zones

```json
{
  "zones": {
    "player-1-hand": {
      "kind": "hand",
      "ownerId": "player-1",
      "ordering": "unordered",
      "entityIds": ["entity-21", "entity-22"],
      "visibility": {
        "player-1": "full",
        "player-2": "count_only"
      }
    },
    "shared-stack": {
      "kind": "stack",
      "ownerId": null,
      "ordering": "top_first",
      "entityIds": ["effect-5", "effect-4"],
      "visibility": "public"
    }
  }
}
```

---

## 11.4 Resources and tracks

Resources support counters, bounded values, pools, and progress tracks.

```json
{
  "resources": {
    "player-1-energy": {
      "ownerId": "player-1",
      "label": "Energy",
      "value": 3,
      "minimum": 0,
      "maximum": 10,
      "displayHint": "counter"
    },
    "doom-track": {
      "ownerId": null,
      "label": "Doom",
      "value": 6,
      "minimum": 0,
      "maximum": 12,
      "displayHint": "track"
    }
  }
}
```

---

## 11.5 Relationships

Relationships represent mechanics that cannot be expressed through containment alone.

Examples:

- Attached to
- Equipped to
- Targeting
- Blocking
- Supporting
- Adjacent to
- Paired with
- Controlled by
- Linked to

```json
{
  "relationships": [
    {
      "id": "relationship-9",
      "type": "attached_to",
      "sourceId": "equipment-2",
      "targetId": "unit-7"
    },
    {
      "id": "relationship-10",
      "type": "targeting",
      "sourceId": "spell-4",
      "targetId": "unit-7"
    }
  ]
}
```

---

## 11.6 Turn state

Turn state may include:

```json
{
  "turn": {
    "number": 4,
    "activeParticipantId": "player-1",
    "priorityParticipantId": "player-2",
    "phase": "combat",
    "step": "declare_attackers",
    "round": 2
  }
}
```

Games may omit fields they do not use.

---

## 11.7 Pending state

Pending state represents unresolved game procedures.

```json
{
  "pending": {
    "triggers": [],
    "effects": [],
    "choices": [],
    "interruptions": []
  }
}
```

This allows the UI and AI to understand that the game is waiting for resolution rather than a normal turn action.

---

## 11.8 Extension state

Game-specific state that does not map directly to standard protocol fields may be stored under namespaced extensions.

```json
{
  "extensions": {
    "my-game.weatherState": "solar_storm",
    "my-game.comboMultiplier": 3
  }
}
```

Extension values are visible to the AI and audit system.

They are not automatically understood by the generic UI unless a presentation binding is provided.

---

# 12. Presentation Protocol

The presentation model determines how semantic state maps to reusable UI components.

It should not redefine game meaning.

Example:

```json
{
  "layout": {
    "type": "table",
    "regions": [
      {
        "id": "opponent-area",
        "placement": "top",
        "participantId": "player-2"
      },
      {
        "id": "shared-area",
        "placement": "center"
      },
      {
        "id": "local-area",
        "placement": "bottom",
        "participantId": "player-1"
      }
    ]
  }
}
```

---

## 12.1 Predefined UI component vocabulary

The initial protocol should support:

- `player_panel`
- `card_row`
- `card_grid`
- `card_stack`
- `hidden_hand`
- `draw_pile`
- `discard_pile`
- `board_grid`
- `freeform_zone`
- `resource_counter`
- `progress_track`
- `token_pool`
- `ordered_queue`
- `effect_stack`
- `dice_pool`
- `status_badge`
- `relationship_overlay`
- `action_bar`
- `choice_modal`
- `timeline`
- `log_panel`
- `json_inspector`

A zone presentation may use:

```json
{
  "zoneId": "player-1-hand",
  "component": "card_row",
  "props": {
    "fan": true,
    "maxVisible": 12
  }
}
```

The AI may select only supported components and supported component properties.

It must not generate arbitrary frontend code.

---

## 12.2 Presentation bindings

Extension values or semantic fields may be mapped to UI components.

```json
{
  "bindings": [
    {
      "source": "/extensions/my-game.weatherState",
      "component": "status_badge",
      "label": "Weather"
    },
    {
      "source": "/resources/doom-track",
      "component": "progress_track"
    }
  ]
}
```

---

## 12.3 Rendering hints

The AI may provide temporary visual hints:

```json
{
  "focus": ["fire-dragon-1", "player-2"],
  "animations": [
    {
      "type": "attack",
      "sourceId": "fire-dragon-1",
      "targetId": "player-2"
    },
    {
      "type": "value_change",
      "path": "/participants/player-2/attributes/life",
      "from": 20,
      "to": 16
    }
  ]
}
```

Rendering hints do not modify canonical semantic state.

---

# 13. Interaction Protocol

The UI must not infer legal actions from the board.

The AI game master publishes available actions explicitly.

```json
{
  "availableActions": [
    {
      "id": "action-1",
      "kind": "invoke",
      "label": "Play Fire Dragon",
      "actorId": "player-1",
      "sourceIds": ["entity-21"],
      "intent": {
        "type": "play_card",
        "entityId": "entity-21"
      }
    },
    {
      "id": "action-2",
      "kind": "select_entities",
      "label": "Choose an enemy unit",
      "actorId": "player-1",
      "validTargetIds": ["entity-31", "entity-34"],
      "minimumSelections": 1,
      "maximumSelections": 1
    }
  ]
}
```

---

## 13.1 Supported interaction forms

The initial interaction vocabulary should include:

- Invoke action
- Select one entity
- Select multiple entities
- Select an ordered list
- Select a zone
- Select a participant
- Choose one option
- Choose multiple options
- Choose a number
- Allocate values
- Enter text
- Drag entity to zone
- Confirm
- Cancel
- Pass
- End phase
- End turn

---

## 13.2 Multi-step choices

Complex interactions should use structured pending choices.

```json
{
  "pending": {
    "choices": [
      {
        "id": "choice-42",
        "actorId": "player-1",
        "step": 2,
        "title": "Distribute 5 damage",
        "inputType": "allocate_values",
        "targets": [
          {
            "id": "unit-1",
            "minimum": 0,
            "maximum": 5
          },
          {
            "id": "unit-2",
            "minimum": 0,
            "maximum": 5
          }
        ],
        "constraints": [
          {
            "type": "sum_equals",
            "value": 5
          }
        ]
      }
    ]
  }
}
```

This supports complex effects without requiring custom UI.

---

# 14. Protocol Operations

The AI should prefer protocol-level operations over directly rewriting arbitrary nested JSON.

Example:

```json
{
  "operations": [
    {
      "type": "move_entity",
      "entityId": "card-17",
      "fromZoneId": "player-1-hand",
      "toZoneId": "player-1-board"
    },
    {
      "type": "modify_attribute",
      "targetType": "participant",
      "targetId": "player-1",
      "attribute": "life",
      "delta": -3
    },
    {
      "type": "create_relationship",
      "relationshipType": "attached_to",
      "sourceId": "card-18",
      "targetId": "card-17"
    }
  ]
}
```

Initial operation vocabulary:

- Create entity
- Remove entity
- Move entity
- Reveal entity
- Hide entity
- Change face
- Change orientation
- Modify attribute
- Set attribute
- Add counter
- Remove counter
- Create relationship
- Remove relationship
- Modify resource
- Add temporary effect
- Remove temporary effect
- Add pending trigger
- Resolve pending trigger
- Create choice
- Resolve choice
- Change turn state
- Add log event

TypeScript or JavaScript may generate these operations after performing complex calculations.

---

# 15. Core Product Workflow

## 15.1 Import project

The designer imports or creates the Markdown project.

## 15.2 Analyze project

The AI identifies:

- Participants
- Zones
- Resources
- Entity types
- Attributes
- Relationships
- Turn structure
- Possible UI components
- Missing definitions
- Unsupported mechanics
- Initial protocol mappings

## 15.3 Review protocol mapping

Before the first game, the designer can inspect:

- Which zones were created
- How cards map to entities
- Which resources are visible
- Which components will render each area
- Which mechanics require extension fields
- Which rules cannot yet be represented

## 15.4 Initialize state

The AI creates a valid canonical JSON state for the selected scenario.

## 15.5 Render game

The frontend renders semantic state using the presentation protocol.

## 15.6 Publish available actions

The AI game master exposes valid interactions through the interaction protocol.

## 15.7 Receive player intent

Intent may come from:

- UI click
- Drag-and-drop
- Modal selection
- Natural language
- AI opponent
- Automated simulation

## 15.8 Interpret rules

The AI retrieves relevant Markdown and determines the expected result.

## 15.9 Compute transition

For simple actions, the AI generates protocol operations directly.

For complex actions, it may use TypeScript or JavaScript to compute operations.

## 15.10 Produce proposed transition

The system applies operations against a copy of the canonical state.

## 15.11 Audit and commit

The transition is inspected automatically or manually, then committed.

## 15.12 Render updated state

The UI re-renders from the new canonical JSON state.

---

# 16. Transition Record

Every action produces an auditable transition object.

```json
{
  "transitionId": "transition-042",
  "baseRevision": 41,
  "actor": {
    "type": "human",
    "participantId": "player-1"
  },
  "intent": {
    "type": "declare_attack",
    "sourceId": "fire-dragon-1",
    "targetId": "player-2"
  },
  "rulesUsed": [
    {
      "file": "rules/combat.md",
      "section": "Declaring an attack"
    },
    {
      "file": "cards/fire-dragon.md",
      "section": "Card definition"
    }
  ],
  "interpretation": {
    "summary": "Fire Dragon may attack because it is controlled by the active player and is ready.",
    "assumptions": [],
    "ambiguities": []
  },
  "execution": {
    "runtime": "typescript",
    "codeReference": "execution-042"
  },
  "operations": [
    {
      "type": "modify_attribute",
      "targetType": "participant",
      "targetId": "player-2",
      "attribute": "life",
      "before": 20,
      "after": 16
    },
    {
      "type": "set_orientation",
      "entityId": "fire-dragon-1",
      "before": "ready",
      "after": "exhausted"
    }
  ],
  "events": [
    {
      "type": "attack_declared",
      "sourceId": "fire-dragon-1",
      "targetId": "player-2"
    },
    {
      "type": "damage_dealt",
      "sourceId": "fire-dragon-1",
      "targetId": "player-2",
      "amount": 4
    }
  ],
  "resultRevision": 42,
  "status": "committed"
}
```

---

# 17. Auditability Requirements

The product must offer three synchronized views.

## Visual game table

Shows the playable state.

## Human-readable transition

Example:

```text
Fire Dragon attacked Player 2.

Changes:
- Player 2 life: 20 → 16
- Fire Dragon orientation: ready → exhausted

Rules used:
- rules/combat.md: Declaring an attack
- cards/fire-dragon.md: Card definition

Assumptions:
- None
```

## Raw JSON

Shows:

- Canonical state
- Available actions
- Pending choices
- Transition operations
- Events
- Assumptions
- Questions
- Execution reference

Clicking a visual object should highlight its related entity, zone, resource, relationship, or JSON path.

---

# 18. Ambiguity Handling

## Safe assumption

The rules strongly suggest one interpretation.

The AI proceeds and records the assumption.

## Multiple viable interpretations

The AI presents possible outcomes and may simulate each one.

## Blocking ambiguity

The AI pauses the transition and creates a structured question.

```json
{
  "questionId": "question-017",
  "type": "blocking_ambiguity",
  "status": "open",
  "question": "Does retaliation happen before or after defeated units leave play?",
  "options": [
    {
      "id": "simultaneous",
      "description": "Both units deal damage before defeated units are removed."
    },
    {
      "id": "sequential",
      "description": "The attacker deals damage first."
    }
  ],
  "affectedTransitionId": "transition-042"
}
```

After the designer answers, the AI may propose a Markdown patch.

---

# 19. AI Roles

## Referee

- Reads relevant rules
- Resolves actions
- Generates protocol operations
- Maintains state
- Explains rulings
- Identifies ambiguity

## Opponent

- Receives only player-visible state
- Selects strategic intents
- Does not mutate state directly

## Rules editor

- Finds inconsistent terminology
- Proposes clearer wording
- Creates reviewable Markdown patches

## Playtest analyst

- Reviews match history
- Finds dominant cards
- Detects repetitive states
- Suggests balance experiments

## Adversarial tester

- Searches for loops
- Attempts exploits
- Tests unusual interpretations
- Prioritizes breaking the game

## Game host

- Explains setup
- Teaches rules gradually
- Prompts the current player
- Controls session pacing
- Helps new players understand choices

---

# 20. Code Execution Model

The AI may use TypeScript or JavaScript for computation.

## Intended uses

- Complex effect resolution
- Trigger ordering
- Search through possible actions
- Simulation
- Damage distribution
- Resource allocation
- Repeated bookkeeping
- Generation of protocol operations

## Requirements

- Execute against a copy of canonical state.
- Preserve previous state until commit.
- Apply an execution timeout.
- Record the code or immutable code reference.
- Produce protocol operations or valid JSON.
- Capture emitted events.
- Generate before-and-after values.
- Reject malformed output.
- Support undo and replay.

A universal game DSL is not required.

---

# 21. Supported Game Space

## Strong initial support

- Trading card games
- Deck-building games
- Turn-based battle games
- Drafting games
- Tableau-building games
- Cooperative boss games
- Resource-management games
- Hidden-hand games
- Games with effect stacks or trigger queues
- Grid-based tactical card games

## Partial support

- Worker-placement games
- Tile-placement games
- Games with unusual spatial relationships
- Games with extensive negotiation
- Games with simultaneous hidden choices
- Games requiring custom extension bindings

## Poor support

- Real-time action games
- Dexterity games
- Games based heavily on physical geometry
- Games requiring unrestricted drawing
- Games requiring arbitrary custom interfaces during play

The product should clearly communicate these boundaries.

---

# 22. MVP Scope

## Included

- Markdown rules and cards
- Project import
- Rule and card indexing
- Protocol mapping analysis
- Canonical JSON state
- Semantic-state protocol
- Presentation protocol
- Interaction protocol
- Predefined UI components
- AI referee
- AI opponent
- Human-versus-AI play
- AI-versus-AI play
- TypeScript or JavaScript execution
- Protocol operation generation
- Auditable transition records
- Raw JSON inspector
- Assumption tracking
- Blocking rule questions
- Reviewable Markdown patches
- Undo
- Replay
- Basic post-match analysis

## Initially excluded

- Real-time games
- Public matchmaking
- Native mobile clients
- Marketplace systems
- Card artwork generation
- Tournament enforcement
- Physics-based tabletop simulation
- Arbitrary custom frontend generation
- Guaranteed support for all existing commercial games
- Universal deterministic rules engine
- Universal effect DSL

---

# 23. MVP Protocol Constraints

The first version should focus on:

- Two-player turn-based games
- Cards, tokens, and simple board entities
- Hands, decks, discard piles, boards, stacks, and shared zones
- Scalar resources and progress tracks
- Entity attributes and counters
- Generic relationships
- Turn, phase, and priority state
- Pending choices and trigger queues
- Explicit available actions
- A fixed component vocabulary
- Namespaced extension fields
- One TypeScript-based computation runtime

The protocol should be tested against several representative game designs before the AI experience is optimized.

---

# 24. User Interface

Recommended layout:

## Left panel: AI conversation

Used for:

- Natural-language actions
- Rule questions
- Explanations
- Design feedback
- Rule-edit requests

## Center: game table

Used for:

- Participants
- Cards
- Zones
- Resources
- Tracks
- Relationships
- Current turn
- Interactive choices

## Right panel: inspector

Tabs:

- Current state
- Selected entity
- Zones
- Relationships
- Pending state
- Available actions
- Rules used
- Assumptions
- Open questions
- Raw JSON

## Bottom panel: transition review

Displays:

- Intent
- Operations
- Before and after values
- Events
- Execution reference
- Commit status
- Undo action

---

# 25. Success Metrics

## Activation

- Time from import to first playable turn
- Percentage of projects successfully mapped into the protocol
- Number of unsupported mechanics detected before play
- Number of blocking questions before the first session

## Protocol coverage

- Percentage of game state represented using standard fields
- Percentage of state requiring extensions
- Percentage of interactions rendered using standard components
- Number of projects requiring custom UI
- Number of invalid protocol states generated

## Iteration speed

- Time from Markdown edit to resumed play
- Rule or card revisions per session
- Completed playtests per designer per week

## Trust

- Percentage of transitions with complete audit records
- Percentage of rulings with rule references
- Replay success rate
- Undo success rate
- Number of silent state inconsistencies
- Number of incorrect hidden-information exposures

## Design value

- Ambiguities discovered
- Unintended interactions found
- Broken strategies detected
- Accepted rule patches
- Playtests completed without a second human

## North-star metric

> Meaningful rule and card design iterations completed per active designer per week

---

# 26. Development Priorities

## Priority 1: Protocol design

Define and test:

- Semantic-state schema
- Interaction vocabulary
- Presentation vocabulary
- Operation vocabulary
- Visibility model
- Extension model
- Transition record

## Priority 2: Protocol renderer

Build reusable, polished components that render the protocol consistently.

## Priority 3: AI protocol authoring

Enable AI to:

- Map Markdown rules into protocol concepts
- Initialize state
- Generate available actions
- Produce valid protocol operations
- Explain unsupported mechanics

## Priority 4: Transition audit system

Build:

- Before-and-after inspection
- Raw JSON view
- Human-readable summaries
- Undo
- Replay
- Rule citations

## Priority 5: AI opponent and analysis

Add:

- Opponent strategies
- AI-versus-AI play
- Adversarial testing
- Match summaries
- Balance observations

---

# 27. Roadmap

## Phase 1: Protocol-first playtest workbench

- Markdown import
- Protocol mapping
- Canonical JSON state
- Generic renderer
- Explicit interaction actions
- AI referee
- AI opponent
- Transition logs
- Undo and replay

## Phase 2: Complex card-game interactions

- Trigger queues
- Response windows
- Simultaneous effects
- Temporary effects
- Relationship overlays
- Hidden-information views
- Better multi-step choices

## Phase 3: Automated design analysis

- Batch AI-versus-AI sessions
- Scenario simulation
- Loop detection
- First-player advantage analysis
- Card usage analysis
- Strategy discovery
- Adversarial testing

## Phase 4: Collaborative design studio

- Shared projects
- Git integration
- Rule branches
- Comments
- Team review
- Shared playtest sessions
- Published prototypes

## Phase 5: AI-hosted tabletop platform

- New-player teaching
- AI game hosting
- Missing-player substitution
- Session moderation
- Difficulty adjustment
- Public playable games
- Café and publisher integrations

---

# 28. Product Positioning

Primary positioning:

> Write your card game in Markdown and turn it into an auditable AI-hosted playtest.

Supporting messages:

- No custom game engine required.
- No custom frontend required.
- Inspect the full game state as JSON.
- Every state change is reviewable.
- Use polished reusable game components.
- Change a rule and test the new version immediately.
- Use an AI opponent when no playtest partner is available.

---

# 29. Core Product Definition

The product is:

> An AI-interpreted game runtime built around a predefined, extensible protocol for semantic state, interaction, and presentation.

It combines:

1. Human-readable Markdown rules
2. AI rule interpretation
3. Canonical auditable JSON state
4. A predefined game-state protocol
5. An explicit interaction protocol
6. A reusable UI component vocabulary
7. TypeScript or JavaScript computation
8. Reviewable protocol operations
9. Structured ambiguity resolution
10. Replayable playtest history

The protocol is the product’s most important technical foundation.

It determines:

- Which game concepts can be represented
- Which rule experiments are possible
- Which interactions can be presented
- Which UI components are available
- Which state changes can be audited
- Which games the platform can credibly support
