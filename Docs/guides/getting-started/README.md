# Getting started

## Requirements

- Node.js 22 LTS (22.13 or newer) or 24 LTS. Vitest 5 and MSW 3 need 22.12+, jsdom 29 needs 22.13+, and Vitest 5
  doesn't support the odd-numbered releases (23, 25). jsdom 30+ needs 22.22.2+ / 24.15+, which is why `jsdom` is
  pinned to `^29`.
- npm.

## Install

```bash
npm install                        # also installs the husky git hooks through the "prepare" script
cp .env.example .env               # then edit the values in .env
npx playwright install chromium    # browser for the E2E tests
```

## Scripts

| Script                   | What it does                                                     |
| ------------------------ | ---------------------------------------------------------------- |
| `npm run dev`            | Start the Vite dev server.                                       |
| `npm run build`          | `format` → `lint` → `tsc` (type-check) → `vite build` (`dist/`). |
| `npm run lint`           | ESLint on `src` (`.ts` and `.tsx`).                              |
| `npm run lint:fix`       | ESLint with auto-fix, including Prettier formatting.             |
| `npm run format`         | Prettier on the whole repo.                                      |
| `npm test`               | Vitest: every `*.spec.ts(x)` in `src`, once.                     |
| `npm run test:watch`     | Vitest in watch mode.                                            |
| `npm run test:coverage`  | Vitest with v8 coverage (`coverage/index.html`).                 |
| `npm run test:e2e`       | Playwright E2E tests in `e2e/`. Starts the dev server.           |
| `npm run test:e2e:types` | Type-check `e2e/` and `playwright.config.ts`.                    |

See the [Testing guide](../testing/README.md) for how to write specs.

On commit, husky runs lint-staged, which runs Prettier on staged files.

## Where things are

- How the app is put together: [Architecture](../architecture/README.md)
- Tooling rules: [Docs/rules](../../rules/README.md) (TSConfig, ESLint, Prettier, imports)
- Every guide: [Docs/guides](../README.md)
- Planned work: [`Docs/TODO.yml`](../../TODO.yml)
- Known bugs, tooling gaps and code that doesn't follow the guides yet: [`Docs/BACKLOG.yml`](../../BACKLOG.yml)
- The app's visual decisions (design system, colours, type, spacing): [`Docs/styling`](../../styling/README.md)
- Feature and bug-fix plans: `Docs/plans/`
- The mock API, built from a Postman collection: [Mock server guide](../mock-server/README.md). The collections
  themselves, with their secrets replaced, are kept in `Docs/api/` (created when the first one is mocked).

## Fill in the style guide

The [Style guide](../style/README.md) has fixed styling rules (Part A). This app's visual decisions (Part B) are
placeholders in [`Docs/styling`](../../styling/README.md). Fill them in before building UI:

1. Ask Claude: "Fill in the style guide."
2. Claude works in plan mode. It asks about the design system first (daisyUI, MUI, Ant Design or another
   library), then about every other section: colours and themes, typography, shape, spacing, components, icons,
   motion, custom CSS, accessibility and text. There's no limit on questions, and Claude assumes nothing: a value
   goes into the guide only once you've chosen it.
3. Claude writes a plan with your answers and the setup for the design system you chose (theme, provider,
   packages). When you approve it, Claude fills in the guide and applies the setup.

The steps are in [Part C of the Style guide](../style/README.md#part-c-filling-in-this-guide).

## Known gaps

- `npm run build` stops at `lint` / `tsc` until the tooling gaps in `Docs/BACKLOG.yml` are fixed.
