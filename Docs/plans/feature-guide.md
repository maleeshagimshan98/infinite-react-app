# Plan: write the Feature guide (`Docs/guides/feature/README.md`)

## Context

`Docs/TODO.yml` (lines 74–88) asks for a feature guide. It should explain how to implement a feature and which
design decisions to confirm with the user: the slice, its state shape and actions, and then the name, description,
components, views, routes, slices, hooks and contexts. Today's guide is a nine-step folder checklist. The user wants
it to cover the whole path:

- the feature's core concept;
- its logic and its state;
- its components, how they form page sections, and how sections form a page view;
- how and when state changes.

The code has no worked pattern to copy. `LoginView` and `SignupView` each keep their state, validation, axios
calls and markup in one view, and every `api/` folder is empty. So the guide also has to set the pattern.

**Docs only: no source code changes.**

## Decisions from the user

| Topic             | Decision                                                                                                                                                                                                                                                                                                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Page sections     | A **conceptual grouping** of a page, not a code artifact: no folder, suffix or `Section` name. In code, a section is just a wrapper in the view's JSX (a `<section>` or a `<div>`) around a composition of feature components and shared `src/components`.                                                                                                                |
| Who touches state | **Views** compose: they read route params, set the `Page` title, mount feature providers, and **may read the store** (`useAppSelector`) when the page needs it. **Feature components** may read state (store, feature context) and change it (dispatch, context setters). **Shared components** take props and report through `on{Event}`. They never read feature state. |
| Server data       | **`createAsyncThunk` in the feature slice.** The thunk calls the feature's service, and `extraReducers` record the data plus a status and error for each request. Feature components dispatch from `useEffect` or a `handle{Event}`. Route loaders and actions aren't used for server data.                                                                               |
| Layout            | **Keep TBD.** The guide shows today's pattern (each view wraps itself in `DefaultLayout`) and links the open TBD in Architecture.                                                                                                                                                                                                                                         |
| Worked example    | **`orders`**, as in the Hook and App components guides (`OrderListView`, `OrderTable`, `OrderFilterProvider`). It's labelled as an illustration whose state shapes are made up to show the pattern.                                                                                                                                                                       |
| API layer         | **TBD.** The guide says thunks call a service, describes the planned `api/base` and `api/errors` split from TODO.yml, and marks the concrete pattern TBD.                                                                                                                                                                                                                 |

Conventions as in the earlier guide work: an H1 title, short sections, tables for indexes, ` ```text ` trees,
relative links, examples that follow every repo rule, copyright headers left out of snippets (with a note saying
so), and Prettier formatting for `Docs/**/*.md`.

## 1. Rewrite `Docs/guides/feature/README.md`

Outline, in order:

1. **What a feature is**, plus the build order at a glance: design → types → service → slice → components → view →
   route → tests. Keep the existing folder tree.
2. **Anatomy of a feature.** The chain is `Route → View → sections → feature components → shared components`. A
   table gives each layer's location, what it does and what it never does (the "Who touches state" decision above).
   The `_app` row links the App components guide.
3. **Design the feature first.** The design is written to `Docs/plans/{feature}.md`, and the guide holds the
   template inline:
   - _Core concept:_ name, a one-paragraph description, who uses it and the problem it solves, the domain entities
     (→ `types/{name}.model.ts`), and the main user flows.
   - _Pages:_ for each page, its view name, route path and `Page` title.
   - _Sections:_ for each page, its sections, each one's purpose, and the components that make it up. Mark each
     component as a new feature component or an existing shared one, after checking `src/components` and the App
     components guide.
   - _State map:_ each piece of state, where it lives (link Architecture's "Where state lives") and who reads or
     changes it.
   - _Slices:_ for each slice, the user confirms the slice and gives the state shape, then the actions and thunks
     are listed with name, payload, what each changes and its logic.
   - _Logic map:_ where each piece of logic lives.
   - _Change map:_ trigger → component → action or setter → state that changes.
   - _Also:_ hooks, contexts and providers, routes, tests.
   - _Confirm with the user before code:_ a checklist that follows TODO lines 76–88. The user defines every state
     shape.
4. **Domain types and logic.** A "where logic lives" table:

   | Logic                                  | Where                      |
   | -------------------------------------- | -------------------------- |
   | validation, formatting, derived values | pure functions in `utils/` |
   | HTTP                                   | `api/{name}.service.ts`    |
   | async workflows                        | thunks in the slice        |
   | state transitions                      | reducers                   |
   | reusable stateful UI logic             | `hooks/use{Name}.ts`       |
   | subtree-shared state                   | `context/`                 |

   Also: don't store derived data. Select the raw value and derive it in the component.

5. **State.** Pick the place using the Architecture table. A feature slice is for when the feature touches a major
   domain area (the user confirms the slice, its shape and its actions). A feature context holds state that several
   sections of one view share (`OrderFilterProvider` around the filters and table sections). `useState` holds state
   that one component owns. Register the slice in `src/store/store.ts`.
6. **Server data: services and thunks.**
   - The API layer is TBD (base and errors as described in TODO.yml).
   - Show the `orders` thunk and slice example: `fetchOrders` and `cancelOrder`, with `status` and `error` set in
     `extraReducers`. It's the same shape as the profile example shown in chat.
   - Link the Store slice guide's new "Async actions (thunks)" section.
7. **Components → sections → view.** Build bottom-up: reuse shared components first, then feature components, then
   the view.
   - A section is any wrapper that groups part of the page: `<section>` (with an `aria-label` or heading, so it
     reads as a region) or a plain `<div>`. The guide shows both.
   - Orders example: `OrderListView` with three sections:
     - summary: `OrderStatusSummary`, using `StatusLabel`;
     - filters: `OrderFilters`;
     - table: `OrderTable`.
   - `OrderFilterProvider` spans the filters and table sections.
   - Include a text tree and code for one feature component (`OrderTable`) and the view.
   - Restate: one route → one view → wrapped in `Page`, plus the layout TBD note.
8. **How and when state changes.**
   - A triggers table:
     - mount or route-param change: `useEffect` dispatches a fetch thunk;
     - user event: a `handle{Event}` dispatches an action or thunk, or calls a context setter;
     - a shared component's `on{Event}`: handled by the feature component above it;
     - async results: the lifecycle actions in `extraReducers`;
     - the `Page` title.
   - The flow diagram, ending with the "Cancel order" example.
   - Rules:
     - never change state during render (link `Page`'s known gap);
     - reducers stay pure;
     - prefer one meaningful action over several setters;
     - shared components never change feature state.
9. **Routes.** Keep today's section, but drop the loaders/actions sentence, because server data goes through
   thunks. Add the layout TBD note.
10. **Tests.** A table per layer:
    - slice reducer and thunk lifecycle;
    - feature components and views with `renderWithProviders` + MSW;
    - shared or presentational components with `render`;
    - one E2E for the main flow.
11. **Checklist.** The updated build steps, ending with `npm test`, `npx tsc -p tsconfig.json` and `npm run lint`.

Confirm with Context7 while writing: the RTK 2.12 `createAsyncThunk` lifecycle action creators used in the spec
example, and React Router 7 `useParams`.

## 2. Related doc updates

- **`Docs/guides/store-slice/README.md`:** a new section, "Async actions (thunks)". It covers:
  - the `createAsyncThunk('{sliceName}/{actionName}', …)` naming;
  - `extraReducers` with `pending`, `fulfilled` and `rejected`;
  - a status union and an error field, which the user still approves as part of the state shape;
  - a link to the Feature guide.
- **`Docs/guides/component/README.md`:**
  - Kinds table: the Feature row says it may read and change state, and the Shared row says props and `on{Event}`
    only, never feature state.
  - "Views and the `Page` wrapper" gains a bullet: views compose sections and may read the store, while changes
    happen in feature components. It links the Feature guide.
- **`Docs/guides/architecture/README.md`:** one sentence under "How data moves" pointing to the Feature guide for
  server data (thunks). The layout section stays TBD.
- **`Docs/guides/README.md` and `CLAUDE.md` Guides table:** the Feature row becomes "Designing and building a
  feature: concept, state, sections, views, when state changes".
- **`CLAUDE.md` Must-follow rules:** one new bullet: in a feature, views compose and may read the store, feature
  components read and change state, shared components take props and `on{Event}` only, and server data goes through
  `createAsyncThunk` in the feature slice.
- **`Docs/TODO.yml`:** mark `feature guide - OK`, as the other finished guides are.
- **`Docs/plans/feature-guide.md`:** save a copy of this plan, as was done for `guides.md`.

## Verification

1. Run `npx prettier --write Docs CLAUDE.md`, then check that `npx prettier --check Docs CLAUDE.md` passes.
2. **Links:** a node script in the scratchpad checks that every relative link in the changed `.md` files resolves,
   `#anchors` included.
3. **Facts match the code:** grep every path, prop and name the guide cites from `src/` (`Page` props,
   `StatusLabel`, `GenericTable`, `SearchBar`, `setupStore`, `renderWithProviders`).
4. **Examples compile and run.** The repo has no commits, so restore by hand:
   1. Copy `src/store/store.ts` to the scratchpad.
   2. Add the example `orders` files under a temporary `src/features/orders-guide-scratch/`.
   3. Register the example reducer temporarily.
   4. Run `npx tsc -p tsconfig.json`, `npm run lint` and `npm test`, with a temporary spec for the thunk and slice
      example that uses MSW. Expect no new errors beyond the one listed in `TODO.yml`.
   5. Delete the scratch folder, restore `store.ts` from the copy, and diff it against the copy to confirm it's
      byte-identical.
5. Reread the guide against TODO lines 74–88 and the user's scope (concept, logic, state, components,
   sections → view, how and when state changes). Confirm every item is covered or explicitly marked TBD.

## Changes made while implementing

- **Utility file names:** the naming table had no suffix for `utils/` files. The user chose `{name}.utils.ts`
  (`order-filter.utils.ts`). Added to the General guidelines file-name table and to CLAUDE.md's suffix list.
- **The component guide rewrite (`Docs/plans/component-guide.md`) landed while this was in progress.** The Feature
  guide follows it:
  - "Views and the `Page` wrapper" now lives in the Feature guide. It keeps that heading, so
    `#views-and-the-page-wrapper` links still work, and it gains "a view may read the store" and the layout TBD.
  - One folder per component: `components/order-table/order-table.component.tsx`. `OrderRow` became the child
    component `OrderTableRow` in `order-table/`, as in the Component guide's tree.
  - The "shared components" layer is now "app-wide reusable and shared" (`StatusLabel` is reusable, `SearchBar`
    shared). Neither reads or changes feature state.
  - The Component guide's "Pick the kind" table already says feature components may use their store and context,
    so its planned Kinds-table edit wasn't needed.
- **API access:** the new Component guide let feature components use their feature's `api/` directly, which
  conflicted with "server data goes through thunks". The user decided: data the store keeps goes through thunks,
  and a one-off request whose result only one component needs may call the service directly and keep the result in
  `useState`. The Feature guide (Server data), the Component guide (Feature components) and CLAUDE.md say so.
- **Testing guide:** one paragraph under "Store slices" on testing thunks, linking the Feature guide. It wasn't in
  the plan.
- **CLAUDE.md Store slice row** mentions thunks.
- **`Docs/TODO.yml`** is in `.prettierignore` (free-form outline), so Prettier skips it.
- **Not changed:** TODO.yml's router note ("write loaders and actions for each route"). The Feature guide now says
  server data goes through thunks, not loaders.
- **Verification results:**
  - The examples were written as real files under `src/features/orders/` (instead of a scratch folder name) so the
    guide's imports could be copied verbatim. `store.ts` was backed up and the reducer registered temporarily.
  - A script compared the guide's code blocks with those files: every full-file block matches exactly, and the
    spec blocks were written over the spec files before the last run.
  - With the guide's code in place: `tsc` reports only the known `generic-table` error, lint is clean, Prettier is
    clean, and 17/17 tests pass (14 before, plus the guide's 2 slice tests and 1 component test).
  - 146 relative links and anchors in the guides and CLAUDE.md resolve.
  - Afterwards `src/features/orders/` was deleted, `store.ts` was restored and compared byte for byte with the
    backup, and the baseline (14/14 tests, one known `tsc` error, clean lint) was confirmed.
