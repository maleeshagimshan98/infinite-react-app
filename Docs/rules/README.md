# Rules

Rules are enforced by tooling. Code that breaks them fails type-checking, linting or formatting.
Each folder documents one tool: what is configured, why, and what it means when you write code.

| Rule                             | Config file                        | What it covers                                                      |
| -------------------------------- | ---------------------------------- | ------------------------------------------------------------------- |
| [TSConfig](./tsconfig/README.md) | `tsconfig.json`                    | Type strictness, module resolution, the `@/` path alias             |
| [ESLint](./eslint/README.md)     | `eslint.config.mjs`                | Code-quality rules for `src/**/*.{ts,tsx}`, React hooks rules       |
| [Prettier](./prettier/README.md) | `.prettierrc.json`                 | Formatting, line endings, Tailwind class order                      |
| [Imports](./imports/README.md)   | `tsconfig.json`, `vite.config.mjs` | Always import from `src` with `@/`, and use `import type` for types |

## Changing a rule

Do not change a config file or disable a rule (including `eslint-disable` comments, `@ts-ignore` and
`@ts-expect-error`) without asking the user first. When a rule changes, update its page here in the same change.

## Known violations

The configs are stricter than some existing code. Current type-check and lint errors are tracked in
[`Docs/BACKLOG.yml`](../BACKLOG.yml) under "Tooling gaps". New code must not add to them.
