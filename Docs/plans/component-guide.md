# Plan: rewrite the component guide by location

## Context

`Docs/TODO.yml` (lines 59–65) lists the component guide. `Docs/guides/component/README.md` already exists: it
covers how to define a component (named `const` export, `{Name}Props` type, no `any`), a "Kinds" table, views and
`Page`, modals, tests and a pre-writing checklist. It doesn't say **how to write a component for each place it can
live**, what each place may use, or which way they may import each other. This rewrite adds that. **Docs only:
no source changes.**

Decisions from the user:

| Topic                   | Decision                                                                                                                                                                                                                                                                   |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Kinds the guide teaches | **App-wide reusable**, **shared**, **feature**, plus **child** components. `_app` stays in the App components guide only (the guide links to it).                                                                                                                          |
| Reusable vs shared      | Both live in `src/components/`. **App-wide reusable** may read app-wide contexts through their provider hooks (`@/providers`), but owns no state (no `useState`/`useReducer`), runs no effects, and never uses the store, router or API. Anything that does is **shared**. |
| Import direction        | **One way:** view → feature → shared → `_app`. Shared and `_app` never import from a feature. A feature never imports another feature's components; when a 2nd feature needs one, it moves to `src/components` after asking the user.                                      |
| Folder layout           | **One folder per component, named after it:** `{component-name}/{component-name}.component.tsx`, child parts, spec and types beside it. Same in `src/components` and `features/{feature}/components`.                                                                      |
| Views section           | **Moves to the Feature guide.** Links are repointed.                                                                                                                                                                                                                       |
| Modals                  | **The approach stays** (open state in the modal manager slice, not `useState`). Only the modal manager's exact implementation isn't confirmed yet.                                                                                                                         |
| Where gaps are logged   | **`Docs/BACKLOG.yaml`, from now on.** That includes this guide's existing violations. `TODO.yml` keeps its current entries.                                                                                                                                                |

App-wide reusable components are the bottom layer: anything may import them, `_app` included. They import only
other reusable components, libraries and app-wide provider hooks. Feature contexts are out of reach for them
anyway, by the import rule.

Existing components, classified by the boundary above:

- **App-wide reusable:** `Button`, `StatusLabel`, `GenericTable`, `ConfirmDeleteModal`, `AutoCompleteContainer`,
  `AutoCompleteItem` (none owns state or touches the store, router or API).
- **Shared:** `AppBar`, `Navbar` (imported nowhere), `SideMenu` + child `SideMenuItem`, `SearchBar` (`useState`).

Checked: no file in `src/components` imports from `@/features`, and `_app` imports nothing from `src/components`, so
the import rule creates no new violations.

Conventions (same as `Docs/plans/guides.md`): H1 title, short sections, tables for indexes, ` ```text ` trees,
relative links, no copyright header in docs. Code examples that aren't in the codebase are labelled as
illustrations, as the Hook guide does with `Theme`.

## 1. Rewrite `Docs/guides/component/README.md`

New outline (existing text is kept where it still fits):

1. **Intro.** How to write a component, by where it lives. `_app` → [App components guide]. Views →
   [Feature guide → Views and the `Page` wrapper].
2. **How to define a component.** Keep the current section as is (`PageHeader` example, props as `type`,
   `on{Event}`/`handle{Event}` link).
3. **Pick the kind.** Replaces "Kinds of components":
   - table: kind · folder · may use · examples, for app-wide reusable, shared, `_app` (link out), feature, child,
     view (link out);
   - a short decision list: wraps or changes app-level state → `_app`; only one feature uses it (or it uses a
     feature's types or state) → feature; otherwise in `src/components`, where owning state, running an effect, or
     using the store, router or API makes it shared, and anything else is reusable; only makes sense inside one
     parent → child of that parent;
   - an "Existing components" table with the classification above (kind, component, file), so you can check that
     what you need doesn't exist already.
4. **Import direction.** A ` ```text ` diagram, then the rules:
   ```text
   view ─▶ feature component ─▶ shared ─▶ _app ─▶ app-wide reusable
   ```
   Each layer may import its own layer and any layer to its right. Reusable imports only reusable (plus provider
   hooks from `@/providers`). `_app` never imports shared or feature components. Shared never imports from a
   feature. No feature imports another feature's components; a second user means a move to `src/components` (ask
   first: it's a file move).
5. **App-wide reusable components.**
   - Where: `src/components/{component-name}/{component-name}.component.tsx`.
   - May: read app-wide contexts through their provider hook (`use{Provider}` from `@/providers`), never
     `useContext` directly and never a feature context. Link [Hook guide → Provider hooks].
   - Must not: own state (`useState`, `useReducer`), run effects, or use the store, router or API. Needing any of
     these makes it shared.
   - Other rules: no feature types; data comes in through props, user actions go out through `on{Event}` props,
     and the parent owns any state; content through `children` or `ReactNode` slot props, per-item rendering
     through a render prop (`AutoCompleteContainer`'s `render`); defaults in the destructuring (`type = 'button'`);
     visual choices from the [Style guide], and ask when it says TBD.
   - Example (illustration): `EmptyState` with `title`, optional `message` and a `children` slot for an action.
     The text points to the Hook guide's `useTheme` illustration for reading a context (no app-wide provider hook
     exists yet).
   - Tests: `render` + `screen`; handler props checked with `vi.fn()` and `userEvent.setup()`. A component that
     reads a context renders inside the real provider, never with the hook mocked. Link `button.component.spec.tsx`.
6. **Shared components.**
   - Where: same folder pattern as reusable.
   - Rules: may own state, run effects and use any hook; reads app-wide state with `useAppSelector` (one value per
     call) and changes it only through slice actions with `useAppDispatch`, never while rendering (link the Hook
     guide); changes app-level state by dispatching app-wide actions or by wrapping an `_app` component
     (`SideMenu` → `SideDrawer`); reads only app-wide state (`state.appData…`), never a feature's slice, context or
     types; builds its visuals from reusable components (`SearchBar` → `AutoCompleteContainer`).
   - Example (illustration): `SideDrawerToggle`, which reads `appData.sideDrawer.isOpen` and dispatches
     `setSideDrawerOpen()`/`setSideDrawerClose()`, like `AppBar`'s toggle.
   - Tests: `renderWithProviders` with `preloadedState`, assert on `store.getState()`. Link
     `side-menu.component.spec.tsx`.
7. **Feature components.**
   - Where: `features/{feature}/components/{component-name}/{component-name}.component.tsx` (tree like the one the
     user approved: spec, child parts, `{component-name}.types.ts` beside it). Domain types stay in
     `features/{feature}/types/{name}.model.ts`.
   - Rules: may use reusable, shared and `_app` components plus the feature's own `store/`, `context/` (through
     its provider hook, never `useContext`), `hooks/`, `types/` and `api/`; never another feature's components;
     needed by a second feature → move to `src/components` as reusable or shared, after asking.
   - Example (illustration): `UserProfileCard` in `features/auth/components/user-profile-card/`, taking
     `user: IUser` from `@/features/auth/types/user.model`.
   - Tests: `render` or `renderWithProviders`, depending on whether it touches the store or router.
8. **Child components.** A part of one parent (`SideMenu` → `SideMenuItem`): named parent + part, file
   `{parent}-{part}.component.tsx` in the parent's folder, the same kind as its parent with the same rules (a
   reusable parent's child owns no state either), used only by its parent. Types the parent and child share go in
   `{parent}.types.ts`.
9. **Modals.** Keep the rule as written: a component that opens a modal uses the modal manager slice's actions and
   `modalStates`, never its own open/closed state. Add: the approach is decided, but the modal manager's exact
   implementation (state shape, actions) isn't confirmed yet, so ask the user before writing a component that
   opens a modal. The heading stays, so `#modals` links keep working. The Hook and App components guides already
   say the same and don't change.
10. **Tests.** Shrink to a pointer: each kind's section says which render helper to use. Keep the spec-next-to-file
    rule and the Testing guide link.
11. **Before writing a component.** Keep the checklist, updated: kind is one of reusable / shared / `_app` /
    feature / child (views → Feature guide); look first in `src/components` (the Existing components table), the
    App components guide and the feature's `components/`; item 4 (app state) notes that owning state or touching
    the store, router or API rules out reusable.

## 2. Move views to `Docs/guides/feature/README.md`

- Move "Views and the `Page` wrapper" from the component guide, keeping the heading so its anchor
  (`#views-and-the-page-wrapper`) stays the same. Add one line: a view is the top layer; it composes the feature's
  components and only the feature's routes import it (through `views/index.ts`).
- Folder structure tree: the `components/` line says one folder per component.
- Step 6 links the component guide's "Feature components" section for components and `#views-and-the-page-wrapper`
  for views.

## 3. Repoint links and indexes

| File                                       | Change                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Docs/guides/app-components/README.md`     | Line 61 link → `../feature/README.md#views-and-the-page-wrapper`. "Adding an `_app` component" step 1: "(app-wide reusable or shared)"; add that `_app` may import reusable components, never shared or feature ones.                                                                                                                                   |
| `Docs/guides/README.md`                    | Component row: "Writing an app-wide reusable, shared, feature or child component." Feature row: add "and its views".                                                                                                                                                                                                                                    |
| `Docs/guides/architecture/README.md`       | `components/` folder-map row: app-wide reusable and shared components, one folder each, link the Component guide.                                                                                                                                                                                                                                       |
| `Docs/guides/general-guidelines/README.md` | One bullet under file and folder names: a component folder is named after its component (`search-bar/` holds `search-bar.component.tsx`).                                                                                                                                                                                                               |
| `Docs/guides/getting-started/README.md`    | Line 42, "Planned work and known gaps": add `Docs/BACKLOG.yaml` next to `Docs/TODO.yml`.                                                                                                                                                                                                                                                                |
| `CLAUDE.md`                                | Guides table: Component row "Reusable, shared, feature and child components, import direction"; Feature row adds "views and `Page`". Must-follow rules: one bullet for the import direction and the reusable/shared boundary. Line 56: existing violations are in `Docs/TODO.yml` and `Docs/BACKLOG.yaml`; log newly found ones in `Docs/BACKLOG.yaml`. |

`Docs/rules/*` keep pointing at `TODO.yml`: they describe the existing tooling gaps, which stay there. CLAUDE.md
records the BACKLOG.yaml rule, so it needs no separate memory entry.

## 4. Log existing violations in `Docs/BACKLOG.yaml`

Append one sentence per line, the file's current style (Prettier keeps those lines as they are and only adds the
missing final newline):

- `src/components` folders not named after their component: `appbar` (`AppBar`), `labels` (`StatusLabel`), `table`
  (`GenericTable`), `confirm-msg` (`ConfirmDeleteModal`), `auto-complete` (two components, no main one).
- `_app` folders not named after their component: `app-bar` (`AppBarWrapper`), `utils` (`PageUnderConstruction`).
- `AutoCompleteItem` is a render function `(suggestion, onSelect) => JSX.Element`, not a `React.FC` with props.
- Handler props not named `on{Event}`: `SearchBar.searchCallback`, `SideMenuItem.setActiveItem`, `Modal.close`.
- Types callers use, declared in the component file instead of `{component-name}.types.ts`: `Column` and
  `TableStyles` (`generic-table.component.tsx`), `MenuItem` (`side-menu-item.component.tsx`).
- The modal manager's implementation (state shape, actions) isn't confirmed yet.

## 5. Save the plan

Copy this plan to `Docs/plans/component-guide.md`, as was done for `guides.md` and `test-setup.md`. Add a "Changes
made while implementing" section at the end if anything differs.

No library API beyond what the repo and guides already use (React types, Testing Library, user-event, Vitest) is
planned. If an example ends up needing one, check it with Context7 first.

## Verification

1. `npx prettier --write` on the changed `.md` files, `CLAUDE.md` and `Docs/BACKLOG.yaml`, then
   `npx prettier --check` on the same files is clean. The first four lines of `BACKLOG.yaml` read exactly as before.
2. **Links:** a node script in the scratchpad checks every relative link and `#anchor` in the changed `.md` files,
   in particular `feature/README.md#views-and-the-page-wrapper` and `component/README.md#modals`, and that nothing
   still links `component/README.md#views-and-the-page-wrapper`.
3. **Facts match the code:** grep that every component, file path, prop, action and state field the guide names
   exists in `src/`, and that the Existing components table lists every `*.component.tsx` under `src/components`
   outside `_app`.
4. **Examples compile:** copy `EmptyState`, `SideDrawerToggle`, `UserProfileCard` and the example specs into
   temporary files under `src/`. Run `npx tsc -p tsconfig.json`, `npm run lint` and `npm test`, and confirm nothing
   new beyond the one `tsc` error in `TODO.yml`. Delete the files by name and list `src/` afterwards (the repo has no
   commits, so `git status` can't show it).
5. Reread the guide against `TODO.yml` lines 59–65 and the decisions table above.

## Changes made while implementing

- **Handler-prop test example:** `EmptyState` has no handler prop, so the `vi.fn()` example tests the real
  `ConfirmDeleteModal` (`onConfirm`) instead.
- **API calls in the Shared row:** the decision list counts an API call as making a component shared, so the
  "Pick the kind" table and the Shared section's intro list API calls too.
- **`_app` imports:** step 4 of "Adding an `_app` component" says `_app` may import other `_app` components as well
  as reusable ones, matching the import table.
- **`Docs/BACKLOG.yaml` wording:** the file is one plain YAML scalar, so the new lines avoid `: `, which would break
  parsing. The `auto-complete` folder got its own line. Prettier only added the missing final newline; the four
  existing lines are unchanged.
- **Getting started:** split into two bullets: `TODO.yml` (planned work and tooling gaps) and `BACKLOG.yaml` (known
  bugs and code that doesn't follow the guides yet).
- **Verification results:**
  - Prettier is clean on every changed file.
  - 134 relative links and anchors resolve, and nothing links the old views anchor.
  - Every `*.component.tsx` under `src/components` outside `_app` is in the Existing components table.
  - With the six example files in place, `tsc` reports only the known `generic-table` error, lint is clean, and
    16/16 tests pass (14 before, plus the 2 example specs).
  - The example files and their three new folders were deleted by name, and `src/` was listed afterwards.
