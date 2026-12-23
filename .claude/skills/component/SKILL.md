---
name: component
description: Write or change a React component in this app (app-wide reusable, shared, _app, feature or child) together with its spec. Picks the kind, asks the user for the inputs and permissions it needs, then writes the component by the project's rules.
when_to_use: The user asks to add, build, split out, move, change or restyle a component or a part of the UI (a button, card, badge, table, form field, modal, menu, search bar, toggle), in src/components or in a feature. Not for a whole page, view or route; the feature skill handles those.
argument-hint: '[what the component does]'
---

# Component

Write or change one component and its spec. The request: $ARGUMENTS

Work through the steps in order. Write no code until step 3 is settled.

## 1. Look first

- List what exists: `src/components/*/`, `src/components/_app/*/` and, for a feature,
  `src/features/{feature}/components/*/`. Glob for names close to the one you'd give it
  (`src/**/*{word}*.component.tsx`).
- If a component already does the job, use it. If it nearly does, extend it (a new prop, a `variant`) rather than
  writing a near-copy.
- Before changing a component other code uses, grep for its import, list the callers and tell the user.
- The files listed in `Docs/BACKLOG.yml` don't follow these rules yet. Don't copy their patterns.

## 2. Pick the kind

Components come in two families:

- **Display only.** Props in, JSX out. This is an **app-wide reusable** component.
- **With logic.** It owns state, runs effects, or uses the store, the router or an API. This is a **shared**,
  **`_app`** or **feature** component.

A **child** is a part of one parent component and takes its parent's kind.

| Kind              | Folder                                                | May use                                                                                                                    | Must not                                                                                                                      | Examples                                |
| ----------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| App-wide reusable | `src/components/{component-name}/`                    | Props, `children` and slot props, other reusable components, an app-wide context through its provider hook (`@/providers`) | Own state (`useState`, `useReducer`), run effects, use the store, the router (`Link`, `useNavigate`, …), an API, or a feature | `Button`, `StatusLabel`, `GenericTable` |
| Shared            | `src/components/{component-name}/`                    | State, effects, any hook, the app-wide store (`state.appData.…`), the router, API calls, `_app` and reusable components    | Use a feature's slice, context, types or components                                                                           | `AppBar`, `SideMenu`, `SearchBar`       |
| `_app`            | `src/components/_app/{name}/`, always                 | Read app-level state with `useAppSelector`, change it through app-wide slice actions, other `_app` and reusable components | Import shared or feature components, or live anywhere else                                                                    | `Page`, `Modal`, `SideDrawer`           |
| Feature           | `src/features/{feature}/components/{component-name}/` | Everything above, plus its own feature's `store/`, `context/`, `hooks/`, `types/` and `api/`                               | Import another feature's components, or call `api/` for data the store keeps                                                  | `LoginForm`                             |
| Child             | Its parent's folder                                   | What its parent's kind may use                                                                                             | Be used by anything other than its parent                                                                                     | `SideMenuItem`                          |

Decide in this order:

1. **Its job is to wrap or change app-level state** (current user, tokens, side drawer, modals, overlays, API
   calls)? It's `_app`, and it goes in `src/components/_app/`, never in a feature.
2. **Only one feature uses it, or it needs a feature's types, store or context?** It's a feature component.
3. **Otherwise it goes in `src/components/`.** It's shared if it owns state, runs an effect, or uses the store, the
   router or an API. If it does none of these, it's app-wide reusable.
4. **It only makes sense inside one parent?** It's a child of that parent, whatever the parent's kind.

A whole page (`{ViewName}View`) isn't a component kind. Use the `feature` skill for views and routes.

### Imports go one way

```text
view ─▶ feature component ─▶ shared ─▶ _app ─▶ app-wide reusable
```

| Component         | May import components from                |
| ----------------- | ----------------------------------------- |
| View              | Its own feature, shared, `_app`, reusable |
| Feature           | Its own feature, shared, `_app`, reusable |
| Shared            | Shared, `_app`, reusable                  |
| `_app`            | `_app`, reusable                          |
| App-wide reusable | Reusable only                             |

- Nothing in `src/components` imports from `src/features`.
- A feature never imports another feature's components. When a second feature needs one, it moves to
  `src/components` as a reusable or shared component. That's a file move: ask the user first.
- Contexts follow the same direction. `src/components` reads only app-wide contexts (`@/providers`). Only a
  feature's own code reads its feature contexts.

## 3. Ask the user

Settle these before writing. Ask them together with `AskUserQuestion` where you can (it holds up to four questions
per call, so make more calls if needed). Put your recommendation first, with the reason in its description. Skip
what the request already answers, and say what you took from it.

**Inputs**

1. **Kind and folder:** your recommendation from step 2, and why.
2. **Name:** a PascalCase noun for what it renders. Qualify generic words (`AutoCompleteContainer`, not
   `Container`). The folder is `{component-name}/` and the file `{component-name}.component.tsx`; the name is the
   PascalCase form of the file name. A child is named parent plus part: `SideMenuItem`, in
   `side-menu/side-menu-item.component.tsx`. Related components where none is the parent of the others
   (`AutoCompleteContainer`, `AutoCompleteItem`) may share one folder, named after the part their names share
   (`auto-complete/`); each file still starts with the folder's name.
3. **Props:** each prop's name and type, which are optional and their defaults, the `on{Event}` handlers it exposes,
   and any `children` or slot props.
4. **State:** whether it owns state, reads the store or changes it, and through which slice actions. Any of these
   rules out app-wide reusable. If a state field or action doesn't exist yet, the user defines its shape (use the
   `store-slice` skill).
5. **Visual decisions:** read `Docs/styling/README.md`. Ask about every row the component needs that says `_TBD_`:
   colours, variants, sizes, icons, empty, loading and error states.

**Permissions: always ask first**

- Moving or renaming an existing file, such as a feature component that a second feature now needs.
- Changing a component that other code uses. List the callers.
- A new state field, action or slice.
- A component that opens a modal. Modal state belongs in the modal manager slice, whose state shape and actions
  aren't confirmed yet.
- A new dependency, a config change, or turning off a lint or type rule (`eslint-disable`, `@ts-ignore`,
  `@ts-expect-error`).

## 4. Write it

Templates for each kind are in [examples.md](examples.md).

### Every component

- The file starts with the copyright header, exactly:

  ```ts
  /**
   * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
   */
  ```

- `const {Name}: React.FC<{Name}Props> = (…) => …`, or `React.FC` with no props. A **named export**
  (`export { Name };`), never `export default`.
- Props are a `type` alias named `{Name}Props`, never an `interface`. Never `any`: use `unknown` and narrow it, a
  generic, or a real type. `exactOptionalPropertyTypes` is on, so write optional props as `title?: string | undefined`.
- Give optional props their default in the destructuring (`type = 'button'`).
- Handler props are `on{Event}` (`onSearch`, `onRowClick`). The functions that handle them are `handle{Event}`, with
  a return type: `const handleClick = (): void => { … }`.
- Imports from `src` use `@/…`, never a relative path, also for files in the same folder. Type-only imports use
  `import type` (`import type React from 'react'` when only React's types are used).
- The props type stays in the component file. Types that callers need too (a column definition, an item shape) go
  in `{component-name}.types.ts` in the same folder. A feature's domain types live in
  `src/features/{feature}/types/{name}.model.ts`.
- **Never change state while rendering.** No dispatch or setter call in the component's body: do it in an effect or
  an event handler. (`Page` does this today. It's a known gap: don't copy it.)
- No `console` calls in finished code.

### By kind

**App-wide reusable**

- Data comes in through props. User actions go out through `on{Event}` props. The parent owns any state that
  changes.
- Content the parent decides goes in `children` or a `ReactNode` slot prop. To render each item of a list the
  parent's way, take a render prop (as `AutoCompleteContainer`'s `render` does).
- It reads an app-wide context only through its provider hook from `@/providers`, never with `useContext`.

**Shared**

- Read app-wide state with `useAppSelector` (`@/hooks/useAppSelector`), one value per call:
  `useAppSelector((state) => state.appData.sideDrawer.isOpen)`. A selector that builds a new object or array
  re-renders the component on every action.
- Change it only by dispatching slice actions with `useAppDispatch` (`@/hooks/useAppDispatch`), from event handlers
  or effects. Never use react-redux's plain `useSelector` or `useDispatch`.
- Change app-level state by dispatching the app-wide slice actions, or by wrapping an `_app` component (`SideMenu`
  renders its menu inside `SideDrawer`).
- Read only app-wide state (`state.appData.…`), never a feature's slice, context or types.
- Build what it shows from reusable components where they exist (`SearchBar` renders its suggestions with
  `AutoCompleteContainer`). State only it uses stays in its own `useState`.

**`_app`**

- Its path is `src/components/_app/{name}/{name}.component.tsx`. Types it shares go in `{name}.types.ts` next to it.
- It reads app-level state with `useAppSelector` and changes it only through app-wide slice actions. If the state
  or action it needs doesn't exist, ask the user for its shape first.
- The docs keep an index of `_app` components: grep `Docs` for `PageUnderConstruction` to find it, and add a row and
  a section for the new one (what it does and wraps, how to use it, when).

**Feature**

- It reads the feature's slice with `useAppSelector` and changes it through the slice's actions. It reads a feature
  context through its provider hook (`use{Name}`), never with `useContext`.
- It loads server data the store keeps by dispatching the slice's thunk, from a `useEffect` (list every value it
  uses in the dependency array) or a `handle{Event}`. It never calls `api/` for that data.
- It calls a service directly only for a one-off request whose result only it needs (checking whether a username is
  taken), and keeps the answer in its own `useState`.
- A feature component _may_ read state; it doesn't have to. A part that only displays what its parent has takes
  props, which makes it easier to reuse and test.

**Child**

- It's named parent plus part, lives in its parent's folder (`{parent}-{part}.component.tsx`), and follows its
  parent's kind: a child of a reusable component owns no state either.
- Only its parent uses it. Types the parent and child share go in `{parent}.types.ts`.

**A new component in `src/components`**: the docs list every component there. Grep `Docs` for `StatusLabel` to
find that table, and add a row with the kind, name and file.

### Styling

Read `Docs/styling/README.md` for the design system and the app's visual decisions. These rules hold whatever it
says:

- **Tokens only.** Colours, fonts, radius, shadows and spacing come from the design system's theme tokens, used as
  classes (`bg-primary`, `text-base-content`, `rounded-box`).
  - **Not allowed:** shaded palette classes (`bg-blue-600`, `hover:text-gray-700`); arbitrary values
    (`bg-[#1e40af]`, `p-[13px]`); hex or rgb values in TSX; `style={{ … }}` with literal values.
  - **Allowed:** `black` and `white`, opacity forms included (`bg-black/50`); Tailwind's spacing, sizing and layout
    scale (`p-4`, `gap-2`, `max-w-md`); inline `style` for values computed at runtime
    (``style={{ width: `${percent}%` }}``).
- **Variants belong to reusable components.** How a button, input, card or badge looks is decided once, in its
  component in `src/components/`. Features and views add only layout classes (flex, grid, gap, margin, width). A new
  look is a new prop on the reusable component (`variant="danger"`), never a restyle where it's used. Don't copy a
  class string from one element to the next: make a component.
- **Themes** change through the design system's theme switch. Never add per-component `dark:` colour overrides.
- **Conditional classes** use `classnames`, imported as `cn`: `cn('flex', { 'hidden': !isOpen })`.
- **Every class must exist** in Tailwind, a plugin or `src/styles/css/styles.css`. Lint checks class strings and
  `cn(…)` arguments, but not unquoted object keys or classes kept in lookup objects: check those by hand. A custom
  class is defined with `@utility` in `styles.css`, and only if the "Custom CSS" decisions allow it.
- **Icons** come from the one library `Docs/styling/README.md` picks, at its sizes. If it says `_TBD_`, ask.

## 5. Write the spec

The spec sits next to the component: `{component-name}.component.spec.tsx`. It starts with the copyright header and
imports the test API from `vitest` explicitly (`import { describe, expect, it, vi } from 'vitest';`).

| The component uses                                             | Render with                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No store, router or context                                    | `render` and `screen` from `@testing-library/react`. Check handler props with `vi.fn()`.                                                                                                                                                                                                                                                                                                                                                                       |
| The store or the router                                        | `renderWithProviders` from `@/test/test-utils`. It returns `store` and `user`. Seed it with `preloadedState`, built from the slice (`appDataReducer(undefined, setSideDrawerOpen())`), and check `store.getState()` after the interaction.                                                                                                                                                                                                                     |
| A data router: `<Outlet />`, `useRouteError`, `location.state` | `renderRoutesWithProviders(routes, { initialEntries })` from `@/test/test-utils`: route objects in a memory data router, inside a fresh store. It also returns `router`. A route that throws on purpose logs: silence it with `vi.spyOn(console, 'error').mockImplementation(() => undefined)`.                                                                                                                                                                |
| A context                                                      | Render it inside the real provider. Never mock the provider hook.                                                                                                                                                                                                                                                                                                                                                                                              |
| HTTP                                                           | MSW: `server.use(http.get('/api/…', () => HttpResponse.json(…)))`, with `server` from `@/test/msw/server`. Never mock axios. A request no handler covers fails the test. `httpClient` reads `VITE_API_URL` per request: `vi.stubEnv('VITE_API_URL', '/api')` and answer `/api/…`. An endpoint mocked from a Postman collection (the `mock-server` skill) already has a default handler: override it with a scenario (`orderScenarios.…`) or an inline handler. |
| A media query                                                  | `setup.ts` stubs `window.matchMedia` (jsdom has none) so every query reports `false`, a small screen. For a large one, call `stubMatchMedia(true)` from `@/test/match-media` at the start of the test.                                                                                                                                                                                                                                                         |

- A feature slice must be registered in `src/store/store.ts` before `preloadedState` can seed it.
- Find elements the way a user would: `getByRole` with a `name` first, then `getByLabelText`, then `getByText`;
  `getByTestId` only when nothing else works. Use `queryBy…` only to assert that something is **not** there, and
  `findBy…` to wait for something to appear.
- Interact through `userEvent.setup()` or the `user` from `renderWithProviders`, and `await` every call. Never use
  `fireEvent`.
- A child gets its own spec only when it has behaviour worth testing on its own. Otherwise its parent's spec covers
  it.

## 6. Check

Run all three:

```bash
npm run lint
npx tsc -p tsconfig.json
npm test
```

- Nothing new may appear beyond the "Tooling gaps" already listed in `Docs/BACKLOG.yml`. Fix what you caused.
- A violation you find in code you didn't touch goes in `Docs/BACKLOG.yml`, one line each.

## Done when

- [ ] The kind, name, folder, props, state and visual decisions were confirmed (or taken from the request, and said
      so).
- [ ] The file is in its kind's folder, named `{component-name}.component.tsx`, with the header, a named export
      and a `type {Name}Props`.
- [ ] It uses only what its kind may use, and imports only from the layers it may.
- [ ] Classes are tokens or layout utilities, and every visual decision came from `Docs/styling/README.md` or the
      user.
- [ ] The spec sits next to it, with the right render helper.
- [ ] The docs' component index (`src/components` or `_app`) lists a new component.
- [ ] Lint, tsc and tests report nothing new.
