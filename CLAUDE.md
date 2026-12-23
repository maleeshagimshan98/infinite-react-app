# infinite-react-app

React 19 + TypeScript 6 app built with Vite 8, using Redux Toolkit, React Router 7, Tailwind CSS 4 and daisyUI 5.
This file is the source of truth for agents. `AGENTS.md` points here.

## Commands

```bash
npm run dev          # Vite dev server
npm run lint         # ESLint on src (.ts + .tsx); lint:fix to auto-fix
npx tsc -p tsconfig.json   # type-check (noEmit), specs included
npm test             # Vitest: every *.spec.ts(x) in src (test:watch, test:coverage)
npm run test:e2e     # Playwright E2E in e2e/ (test:e2e:types to type-check them)
npm run format       # Prettier, whole repo
npm run build        # format → lint → tsc → vite build
```

The pre-commit hook runs Prettier only. Run lint, type-check and `npm test` yourself before calling work done.

## Architecture

```text
App (src/main.tsx)
└─ AppProvider: wraps every global provider (src/providers/app)
   └─ RouterProvider: a data router (src/routes/routes.tsx)
      └─ Root route: ErrorBoundary AppErrorView; unknown URLs → NotFoundView (features/app)
         └─ Layout route (src/layouts): DefaultLayout at /, AuthLayout at /auth
            ├─ SideMenu, AppBar (DefaultLayout only)
            └─ <Outlet /> → view route from features/{feature}/routes: the view, wrapped in Page;
                            ErrorBoundary RouteError
```

Code for a feature lives in `src/features/{feature}/` (api, hooks, context, store, types, utils, components,
views, routes). App-wide code lives in `src/components` (`_app/` for components that change app-level state; they
always live there, never in a feature),
`src/store`, `src/providers`, `src/hooks`, `src/layouts`, `src/lib`, `src/app` (error classes, the HTTP client) and
`src/mocks` (the mock API, once one is built from a Postman collection). Details:
[Architecture](Docs/guides/architecture/README.md).

## Must-follow rules

- Import from `src` with `@/…` only, never relative paths. Use `import type` for type-only imports.
- Never use `any`. Give functions return types (a `React.FC`-typed const counts).
- Components: `const X: React.FC<XProps> = (…) => …`, **named export**, props declared as
  `type {ComponentName}Props = { … }` (a `type`, never an `interface`). Other modules may default-export
  (slices default-export their reducer).
- Component kinds: app-wide reusable (`src/components`, no state, effects, store, router or API; provider hooks
  are fine), shared (`src/components`, anything else), `_app`, feature, child. One `{component-name}/` folder
  each, children beside their parent; related components where none is the parent may share one folder named
  after their common prefix (`auto-complete/`). Imports go one way: view → feature → shared → `_app` → reusable;
  a feature never imports another feature's components. See [Component](Docs/guides/component/README.md).
- Features: a view composes sections (a `<section>` or `<div>` grouping, not a component kind) and may read the
  store; feature components read and change state; `src/components` never read or change feature state. Data the
  store keeps comes from the server through `createAsyncThunk` in the feature's slice; only a one-off request whose
  result one component needs may call the service directly. Services call the API through `httpClient`
  (`@/app/http/http-client`). A thunk catches failures and returns `rejectWithValue(message)`; its slice stores the
  request's `status` and `error`; a component that needs the outcome calls `unwrap()` on the dispatch and acts on
  it. See [Feature](Docs/guides/feature/README.md).
- Names: views `{ViewName}View`, layouts `{Name}Layout`, providers `{Name}Provider`, handler props `on{Event}`,
  handler functions `handle{Event}`. Store actions are camelCase, verb first (`setAppBarTitle`, `openModal`).
  Context values are `type {Name}ContextValue`.
- Folders are kebab-case. Files are kebab-case with a suffix: `.component.tsx`, `.view.tsx`, `.layout.tsx`,
  `.slice.ts`, `.route.tsx`, `.service.ts`, `.context.ts`, `.provider.tsx`, `.model.ts` (feature types), `.types.ts`
  (shared types), `.utils.ts`, `.error.ts` (error classes), `.handlers.ts` and `.fixtures.ts` (the mock API's
  handlers and data, beside their service). The exception is hooks, which are `use{HookName}.ts` (provider hooks
  too). A file in `src/app/` or `src/mocks/` that no suffix fits is plain kebab-case (`http-client.ts`,
  `handlers.ts`).
- Specs sit next to the file they test: `button.component.tsx` → `button.component.spec.tsx`. Shared test helpers
  live in `src/test/`. See [Testing](Docs/guides/testing/README.md).
- Every file starts with the copyright header block (see [General guidelines](Docs/guides/general-guidelines/README.md)).
- Store state interfaces are named `I{PropertyName}State`. The user defines state shapes. Never invent them.
- Styling: design-system tokens only (`bg-primary`, not `bg-blue-600`). No arbitrary values, hex colours or
  literal inline styles. How a button or input looks lives in its shared component; views add layout classes
  only. See [Style](Docs/guides/style/README.md#consistency-rules). The app's visual decisions (design system,
  colours, type, spacing) are in [`Docs/styling`](Docs/styling/README.md).
- Don't change `tsconfig.json`, `eslint.config.mjs` or `.prettierrc.json`, or disable a rule, without asking.
- Existing violations, tooling gaps included, are tracked in `Docs/BACKLOG.yml`. Don't add new ones. Log newly
  found gaps and violations there. Planned work is in `Docs/TODO.yml`.

## When to ask the user

Ask when naming rules conflict or a rule is TBD, when a state shape isn't defined, when a config or rule change
seems needed, when `Docs/styling` has no answer (a `_TBD_` row), or before renaming or moving files beyond the
task.

## Rules (`Docs/rules/`), enforced by tooling

| Doc                                       | For                                                                          |
| ----------------------------------------- | ---------------------------------------------------------------------------- |
| [TSConfig](Docs/rules/tsconfig/README.md) | Strictness flags and how to write code that passes them                      |
| [ESLint](Docs/rules/eslint/README.md)     | Lint rules, config layering, React hooks rules, Tailwind unknown-class check |
| [Prettier](Docs/rules/prettier/README.md) | Formatting options, Tailwind class sorting, line endings                     |
| [Imports](Docs/rules/imports/README.md)   | `@/` alias, `import type`, `index.ts` re-exports                             |

## Guides (`Docs/guides/`), followed by hand

| Guide                                                          | For                                                                                       |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| [Getting started](Docs/guides/getting-started/README.md)       | Setup, scripts, where things are, filling the style guide                                 |
| [General guidelines](Docs/guides/general-guidelines/README.md) | Coding and naming conventions, open conflicts, when to ask                                |
| [Architecture](Docs/guides/architecture/README.md)             | Render tree, folder map, data flow                                                        |
| [Component](Docs/guides/component/README.md)                   | Reusable, shared, feature and child components; imports                                   |
| [App components](Docs/guides/app-components/README.md)         | Index of `_app` components: what each wraps, how, when                                    |
| [Hook](Docs/guides/hook/README.md)                             | Global, library and provider hooks; writing a new hook                                    |
| [Store slice](Docs/guides/store-slice/README.md)               | Slice placement, slice pattern, thunks, app-wide and modal slices                         |
| [Feature](Docs/guides/feature/README.md)                       | Designing a feature: concept, state, sections, views, when state changes                  |
| [Testing](Docs/guides/testing/README.md)                       | Vitest specs, `renderWithProviders`, MSW, Playwright E2E                                  |
| [Mock server](Docs/guides/mock-server/README.md)               | A mock API built from a Postman collection: MSW handlers for `dev:mock` and every spec    |
| [Style](Docs/guides/style/README.md)                           | Styling rules and design-system setup; filling in the app's visual decisions by interview |

Sections marked **TBD** in the guides are undecided. Ask the user before filling one in.

The app's visual decisions themselves are data, not a guide: [`Docs/styling/README.md`](Docs/styling/README.md).

Plans for features and bug fixes go in `Docs/plans/`.

## Skills and agents (`.claude/`)

| Name                                                  | Kind  | For                                                                                                   |
| ----------------------------------------------------- | ----- | ----------------------------------------------------------------------------------------------------- |
| [`/component`](.claude/skills/component/SKILL.md)     | Skill | Writing or changing any component (reusable, shared, `_app`, feature, child) and its spec             |
| [`/hook`](.claude/skills/hook/SKILL.md)               | Skill | Using or writing a hook: app-wide, feature, provider (with its context and provider), library         |
| [`/store-slice`](.claude/skills/store-slice/SKILL.md) | Skill | Adding or changing Redux state: slices, actions, thunks, registration, specs                          |
| [`/feature`](.claude/skills/feature/SKILL.md)         | Skill | Designing and building a feature end to end; hands components, hooks and slices to the skills above   |
| [`/mock-server`](.claude/skills/mock-server/SKILL.md) | Skill | Turning a Postman collection into the mock API (MSW handlers and fixtures), or updating it            |
| [`code-reviewer`](.claude/agents/code-reviewer.md)    | Agent | Reviewing changes against the rules, the guides and the user's request. Runs only when the user asks. |

Skills and guides don't link to each other: each skill carries its own copy of the rules it uses. So when one
changes, change its partner in the same change:

| Skill         | Mirrors                                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------------------------- |
| `component`   | Component guide; App components ("Adding an `_app` component"); Style guide Part A; Testing (component specs) |
| `hook`        | Hook guide; Architecture ("Where state lives"); Testing (hook specs)                                          |
| `store-slice` | Store slice guide; Feature ("Server data"); Architecture ("Where state lives"); Testing (store slices)        |
| `feature`     | Feature guide; Architecture ("Where state lives"); Testing                                                    |
| `mock-server` | Mock server guide; Testing ("API calls")                                                                      |
| All five      | General guidelines (coding and naming conventions, the copyright header)                                      |
