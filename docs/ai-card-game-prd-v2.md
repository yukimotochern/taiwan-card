# PRD: Taiwan Card Rules Workbench

## AI-Hosted Playtesting for a Game Whose Rules Are Still Moving

---

# 1. Product Summary

A single-game tool for iterating on Taiwan Card's rules and actually playing the results.

The designer writes and edits Taiwan Card's rules, cards, and scenarios in Markdown. An AI referee reads the current rules version, interprets player actions, and maintains the game state as canonical JSON. A small deterministic validator enforces game physics (card conservation, zone integrity, resource bounds) on every state change. Play happens through a minimal fixed UI plus chat. Every rule edit produces a new pinnable rules version; any committed game moment can be branched and replayed under a different rules version.

This is not a game engine, not a platform, and not a product for other designers. It is a **rules A/B testing instrument** for one game during its liquid design phase.

---

# 2. Problem

Taiwan Card's rules are still under active design. Open structural questions include:

- Should the central zone be owned by both players, contested, neutral, or phase-dependent?
- (Future questions of similar shape: trigger timing, retaliation order, resource caps.)

The previous approach — encoding rules in a deterministic Go kernel — failed for this phase:

1. Structural rule changes required multi-file kernel refactors.
2. Abandoned rule variants left legacy entropy in the codebase.
3. 28 passing scenario tests did not produce a playable game; tests covered imagined situations, not emergent play.
4. The kernel ossified a design that was supposed to be moving.

Meanwhile, pure paper/manual playtesting is slow for a solo designer: no opponent, manual state tracking, no record of what a rule change actually changed in play.

---

# 3. Core Workflow

> Edit rules in Markdown → commit as rules-vN → play against the AI under rules-vN → hit a moment of interest → branch → pin rules-vN+1 → replay from that moment → compare how play diverges → keep or discard the rule change

The AI acts as:

- **Referee** — interprets the pinned rules version, proposes state transitions
- **Opponent** — plays the other side from player-visible state only
- **Rules editor** — surfaces ambiguities as structured questions, proposes Markdown patches

---

# 4. Architecture: Three Layers

## 4.1 Physics layer (deterministic, stable)

A small TypeScript validator (~hundreds of lines, not a kernel) that checks every proposed transition against invariants that hold across ALL rule variants:

- Card conservation: no entity duplicated or destroyed except via explicit create/remove operations
- Zone integrity: every entity is in exactly one zone; zone contents match entity `zoneId`
- Resource bounds: values stay within declared min/max
- Turn alternation: turn/priority fields change only via turn operations
- ID integrity: all referenced entity/zone/player IDs exist
- Visibility integrity: hidden-zone contents are never included in opponent-visible projections

The physics layer NEVER encodes game rules. Zone ownership, legality of moves, trigger behavior — all of that lives in Markdown and is interpreted by the AI. Because invariants are stable across ownership models, this layer does not ossify.

A transition that violates physics is rejected before commit, with the violation shown to the designer.

## 4.2 Rules layer (Markdown, versioned, AI-interpreted)

Markdown files are the single source of truth for game meaning. The AI referee reads the pinned version fresh when interpreting actions. No rules are compiled into code.

## 4.3 State layer (canonical JSON, Taiwan Card's actual shape)

No generic entity/zone/participant abstraction. The schema is Taiwan Card's concrete state:

```json
{
  "schemaVersion": 1,
  "rulesVersion": "rules-v13",
  "revision": 17,
  "players": {
    "p1": { "controller": "human", "resources": {}, "attributes": {} },
    "p2": { "controller": "ai", "resources": {}, "attributes": {} }
  },
  "board": {
    "grid": "5x5",
    "cells": {},
    "centralZone": { "ownership": "see-rules", "entityIds": [] }
  },
  "hands": { "p1": [], "p2": [] },
  "decks": { "p1": [], "p2": [] },
  "discards": { "p1": [], "p2": [] },
  "entities": {},
  "turn": { "number": 1, "active": "p1", "phase": "" },
  "pending": { "triggers": [], "choices": [] }
}
```

Fields evolve with the design; the schema is versioned but owned by this one game. The frontend renders from JSON, never from AI prose. No authoritative state may live only in chat history.

---

# 5. Rules Project Structure

```text
taiwan-card/
  rules/
    core.md              # turn structure, victory, priority
    zones.md             # zone definitions INCLUDING central-zone ownership
    combat.md
    timing.md
  cards/
    *.md                 # one file per card, front matter + body
  scenarios/
    standard-opening.md  # fixed opening for reproducible comparisons
    central-zone-stress.md
  errata/
    RULES-ERRATA.md      # migrated 13 existing entries; grows here
  versions.json          # rules-version registry
```

**Design requirement — swappable rule modules:** rules that are the subject of active experiments (currently: central-zone ownership) must be factored into their own file or clearly bounded section, so that a rule variant is a file-level or section-level substitution, not edits scattered across five documents. `versions.json` records which file contents constitute each rules-vN.

```json
{
  "rules-v13": { "label": "Shared central zone", "committedAt": "..." },
  "rules-v14": { "label": "Contested central zone", "parent": "rules-v13" }
}
```

---

# 6. The AI Referee

Per player action, the referee:

1. Retrieves relevant sections from the pinned rules version and involved card files
2. Interprets the action's legality and effects
3. Emits protocol operations (below) — optionally computing them via ad hoc TypeScript for multi-trigger or arithmetic-heavy resolutions
4. Submits the operation batch to the physics validator
5. On pass: produces a transition record and commits
6. On ambiguity: follows §9

Operation vocabulary (small, Taiwan-Card-shaped):

- `move_entity`, `create_entity`, `remove_entity`
- `reveal_entity`, `hide_entity`, `set_orientation`
- `modify_attribute`, `set_attribute`, `add_counter`, `remove_counter`
- `modify_resource`
- `add_pending_trigger`, `resolve_pending_trigger`
- `create_choice`, `resolve_choice`
- `change_turn_state`
- `log_event`

TypeScript execution runs against a copy of state, is time-limited, and its code is stored by reference in the transition record. Python is not used.

**Accepted cost:** rulings are non-deterministic and will sometimes be wrong. In this phase that is tolerable and partly useful — if the same interaction is ruled differently across sessions, the rule text is ambiguous, which is exactly what the tool exists to discover. The audit trail (§8) is what makes this variance visible instead of poisonous.

---

# 7. AI Opponent

- Receives only the p2-visible projection of state (own hand, public zones, hidden-hand counts)
- Outputs an intent in natural language or structured form; the referee validates and executes it through the same pipeline as human actions
- Runs in a separate context from the referee (which sees full state) — the projection boundary is enforced by the physics layer's visibility integrity check
- Strategy quality target: "plausible opponent," not "strong player." Good enough to surface rule problems in real play.

On branch/rewind, the opponent's context is rebuilt by replaying its visible-state history up to the target revision. No cross-branch memory.

---

# 8. Transitions, Audit, and History

Every committed action produces a transition record:

```json
{
  "transitionId": "t-042",
  "branchId": "main",
  "baseRevision": 41,
  "resultRevision": 42,
  "rulesVersion": "rules-v13",
  "actor": { "type": "human", "playerId": "p1" },
  "intent": { "type": "...", "raw": "..." },
  "rulesUsed": [{ "file": "rules/zones.md", "section": "Central zone" }],
  "interpretation": { "summary": "...", "assumptions": [], "ambiguities": [] },
  "operations": [/* with before/after values */],
  "physicsCheck": "passed",
  "executionRef": null,
  "kind": "gameplay | designer_intervention",
  "status": "committed"
}
```

Requirements:

- Every ruling cites the rule file and section it used (this is what makes cross-version comparison meaningful)
- Undo: revert head to previous revision on the current branch
- Approved rulings accumulate as **precedents**: state + intent + operations triples, injected as context for similar future rulings and reusable as regression checks after rule edits. The precedent corpus is also the future spec for a real kernel, written after the rules stop moving.

## 8.1 Branching and rules pinning (the core feature)

```json
{
  "sessionId": "s-001",
  "activeBranchId": "exp-contested-zone",
  "branches": {
    "main": { "rulesVersion": "rules-v13", "headRevision": 42, "parent": null },
    "exp-contested-zone": {
      "rulesVersion": "rules-v14",
      "parent": "main",
      "forkedFromRevision": 39,
      "headRevision": 41,
      "label": "Contested central zone"
    }
  }
}
```

Semantics:

- Branching is non-destructive; the original branch always survives
- Each branch pins exactly one rules version
- **Forward-only re-interpretation:** committed transitions are NEVER re-interpreted under a new rules version. A new rules version applies only to actions after the fork point. Retroactive re-interpretation is explicitly out of scope.
- Restored on branch: canonical state, pending triggers/choices, recorded random outcomes up to the fork, opponent visible-history
- Relative commands ("go back three actions") count committed transitions only

## 8.2 Designer commands

Natural-language meta commands, distinct from game actions:

- "Go back three actions and branch"
- "Pin rules-v14 on this branch"
- "Set p2 life to 10 for this test"
- "Move this card to the discard pile"

Designer interventions may bypass rule validation but never bypass the physics validator. They are labeled `designer_intervention` in the audit log.

---

# 9. Ambiguity Handling

With 13 ERRATA entries already, this fires often and productively.

- **Safe assumption:** rules strongly suggest one reading → proceed, record the assumption in the transition
- **Multiple viable readings:** present the options; optionally show the resulting state under each
- **Blocking:** pause, emit a structured question:

```json
{
  "questionId": "q-017",
  "status": "open",
  "question": "When the central zone is contested, does a tied presence count as controlled by neither player?",
  "options": [
    { "id": "neither", "description": "..." },
    { "id": "both", "description": "..." }
  ],
  "affectedTransitionId": "t-042"
}
```

Accepted answers become proposed Markdown patches → designer reviews → accepted patch becomes part of the next rules version → appended to RULES-ERRATA.md. This closes the loop: playtest discoveries flow back into versioned rule text automatically.

---

# 10. UI

Minimal and fixed. Five components:

| Component          | Renders                                                        |
| ------------------ | -------------------------------------------------------------- |
| `board_grid`       | the 5×5 grid + central zone, with cell contents and highlights |
| `card_row`         | p1 hand (full), p2 hand (count only)                           |
| `resource_counter` | player resources and attributes                                |
| `log_panel`        | human-readable transition log with rule citations              |
| `json_inspector`   | raw canonical state, selected transition, pending state        |

Plus a chat panel (actions, designer commands, ambiguity questions, explanations) and a timeline strip (branches, fork points, rules-version markers, click-to-branch).

Chat is a first-class input: any action or choice the UI can't express is completed conversationally, normalized into a structured intent, and pushed through the same validate→audit→commit pipeline. No custom component work is ever required to try a new rule.

---

# 11. First Experiment (forcing function)

The tool's week-one deliverable is an answer to a real design question:

1. Commit current rules as **rules-v13** ("central zone owned by both")
2. Write **rules-v14** ("contested central zone") as a substitution in `rules/zones.md`
3. Play `standard-opening.md` on v13 for ~8–10 turns against the AI opponent
4. Branch at 2–3 interesting revisions, pin v14, replay forward
5. Compare: transition logs, central-zone occupancy over turns, ambiguity questions triggered per version
6. Decide, and record the decision in RULES-ERRATA.md

If the tool can't support this loop end to end, nothing else matters.

---

# 12. MVP Scope

## Included

- Markdown rules/cards/scenarios with versions.json registry
- Taiwan Card concrete JSON state schema
- Physics validator (invariants only)
- AI referee with rule citation and precedent injection
- AI opponent on visible-state projection
- TypeScript ad hoc computation for complex resolutions
- Transition records with before/after values
- Undo, non-destructive branch, rules-version pinning per branch
- Designer commands (with intervention labeling)
- Blocking ambiguity questions → Markdown patch proposals
- 5-component UI + chat + timeline
- Standard opening scenario for reproducible comparisons

## Explicitly excluded

- Generic multi-game protocol, extension namespaces, protocol-mapping analysis
- Component vocabulary beyond the 5 listed; presentation bindings; coverage reporting
- Retroactive re-interpretation of committed transitions under new rules
- Adversarial tester, batch AI-vs-AI, post-match analysis (revisit after the core loop proves out)
- Deterministic rules kernel (deferred until rules stabilize; precedent corpus becomes its spec)
- Multiplayer, accounts, sharing, mobile
- Tournament-grade ruling precision

---

# 13. Success Metrics

North star:

> Rule variants meaningfully compared per week

Supporting:

- Time from Markdown edit → playable branch on the new version (target: under 2 minutes)
- Time from fork command → replayable branch state (target: seconds)
- % of transitions passing physics validation on first attempt (referee drift indicator)
- % of rulings with correct rule citations (spot-checked)
- Ambiguity questions surfaced per session that led to an ERRATA entry (this is design value, not noise)
- Sessions completed without manual JSON surgery
- Zero silent physics violations

---

# 14. Build Order

1. **State schema + physics validator** — the trust foundation; everything commits through it
2. **Transition store + branch/pin/undo** — snapshot-based; the core feature
3. **AI referee loop** — rules retrieval, interpretation, operations, citations, ambiguity questions
4. **Minimal UI** — 5 components + chat + timeline; chat-heavy is fine at first
5. **AI opponent** — visible-state projection, intent through the same pipeline
6. **Run the First Experiment (§11)** — the acceptance test for the whole build

---

# 15. Exit Criteria for This Tool

This tool succeeds by making itself less necessary. When:

- Rule versions stop changing structurally (ERRATA rate flattens)
- The precedent corpus covers the recurring interactions
- Referee variance on known situations approaches zero

…then the design is stable enough to compile: build kernel v2 from the precedent corpus and final rules version, with real playability (not scenario tests) as the acceptance bar. Until then, the rules stay liquid and the AI stays the referee.
