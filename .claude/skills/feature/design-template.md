# Feature design template

Copy this to `Docs/plans/{feature}.md` and fill it in. Mark anything still open as a question for the user. The
user confirms the whole design, every state shape included, before any code is written.

```markdown
# Feature: {name}

## Core concept

- **Description:** one paragraph on what the feature does.
- **Users and problem:** who uses it, and what it solves for them.
- **Domain entities:** each entity and its fields (they become `types/{name}.model.ts`).
- **User flows:** numbered steps for each main task.

## Pages

| View | Route | `Page` title |

## Sections

One table per page. Mark each component as new (feature) or existing (from `src/components`).

| Section | Purpose | Components |

## State

| State | Where it lives | Read by | Changed by |

## Slices

For each slice: confirmed by the user (yes/no), its state shape (from the user), and its actions and thunks:

| Action | Payload | What it changes | Logic |

## Logic

| Logic | Where |

## When state changes

| Trigger | Component | Action or setter | State that changes |

## Hooks, contexts and providers

## Routes

## Tests

## Decisions from the user

| Topic | Decision |
```

For **State**, put each piece in the narrowest place every reader can reach: an app-wide slice, a feature slice, a
feature context or a component's `useState` (see step 1 of the skill). For **Sections**, list
`src/components/*/` and `src/components/_app/*/` first and reuse what fits.
