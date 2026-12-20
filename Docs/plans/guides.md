# Plan: finish the guides listed in Docs/TODO.yml (lines 15–65)

## Context

`Docs/TODO.yml` lists six guides: general guidelines, architecture, hook, store slice, app components and component.
Four already exist under `Docs/guides/`. Two don't exist yet: the **hook guide** and the **app components guide**.
The existing four still have open TBD sections, or are missing items the TODO asks for (for example, the logic of
each app-wide store action).

What this work produces: all six guides exist, the TBDs the user approved are filled in, and the guide indexes
(`Docs/guides/README.md`, `CLAUDE.md`) list the new guides. **Docs only: no source code changes.**

Decisions from the user:

| Topic                                       | Decision                                                                                                                                     |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| App components guide scope                  | **`src/components/_app` only**                                                                                                               |
| useLocalStorage / useBattery / useClickAway | **Import straight from `@uidotdev/usehooks`**. No wrapper files. `src/hooks` holds only hooks the app writes itself.                         |
| Feature-in-layout rendering (Architecture)  | **Leave TBD**                                                                                                                                |
| Fill with proposed defaults                 | Data flow (Architecture), pre-component checklist (Component), user slice field names (Store slice), type file suffixes (General guidelines) |
| Context value type name                     | **`type {Name}ContextValue`**, a type alias like props                                                                                       |
| Provider hook called outside its provider   | **Throws**: the context defaults to `null`, and the hook throws `use{Name} must be used inside {Name}Provider`                               |
| Where `_app` components live (plan comment) | **Always in `src/components/_app/`**. State this as a rule everywhere `_app` components come up.                                             |

Conventions every guide follows: an H1 title, short sections, tables for indexes, ` ```text ` trees for
diagrams, relative links, and no copyright header (that rule covers source and config files only). Prettier
formats `Docs/**/*.md`.

## 1. New: `Docs/guides/hook/README.md`

The folder name is singular, like `component/` and `feature/`.

- **Where hooks live:** a table.
  - `src/hooks/`: app-wide hooks the app writes.
  - `features/{feature}/hooks/`: hooks used by one feature only.
  - `src/providers/{provider}/use{Provider}.ts`: provider hooks for app-wide contexts. See "Provider hooks" below.
  - `features/{feature}/context/use{Name}.ts`: provider hooks for feature contexts, same pattern.
  - `@uidotdev/usehooks`: library hooks, imported directly.
- **Global hooks index:** one entry per hook, each covering _what it is_, _how to use it_ (a short example) and
  _when to use it_.
  - `useAppSelector` (`src/hooks/useAppSelector.ts`): `useSelector.withTypes<RootState>()`. Reads app state.
  - `useAppDispatch` (`src/hooks/useAppDispatch.ts`): `useDispatch.withTypes<AppDispatch>()`. Dispatches slice
    actions. Never use the untyped `useSelector`/`useDispatch`.
  - `useLocalStorage<T>(key, initialValue?)` returns `[T, Dispatch<SetStateAction<T>>]`. It keeps state in sync with
    localStorage, across tabs too. Always pass an `initialValue`: the return type is `T` even when you leave it
    out.
  - `useBattery()` returns `{ supported, loading, level, charging, chargingTime, dischargingTime }`. Every field
    except `supported` and `loading` can be `null`. Check `supported` first.
  - `useClickAway<T extends Element>(cb)` returns a ref to attach to the element, and calls `cb(event)` on clicks
    outside it. It's for closing dropdowns and popovers.
  - The signatures above come from Context7 plus the installed `node_modules/@uidotdev/usehooks/index.d.ts`
    (v2.4.1, peer `react >=18`). Read `index.js` when writing the guide to confirm how `useLocalStorage`
    serialises values.
- **Provider hooks** (in answer to the plan comment, "explain the usage"). None exist yet, so this section explains
  the pattern with an example clearly labelled as one: a `Theme` provider that isn't a planned feature.
  - _What it is:_ the only way components read a context. Components never call `useContext(XContext)` directly.
  - _The three files_ in `src/providers/{provider}/` (or `features/{feature}/context/` for a feature context):
    1. `{provider}.context.ts`: `type {Name}ContextValue = { … }` and
       `export const {Name}Context = createContext<{Name}ContextValue | null>(null)`.
    2. `{provider}.provider.tsx`: `const {Name}Provider: React.FC<{Name}ProviderProps>` owns the state and renders
       `<{Name}Context value={value}>{children}</{Name}Context>`. That's the React 19 form; `.Provider` isn't
       needed (confirmed with Context7, react.dev `createContext`).
    3. `use{Name}.ts`: `const use{Name} = (): {Name}ContextValue => { const value = useContext({Name}Context); if
(value === null) throw new Error('use{Name} must be used inside {Name}Provider'); return value; }`.
  - _Making it available:_
    - an app-wide provider: nest it inside `AppProvider` (`src/providers/app/app.provider.tsx`) and re-export the
      provider and its hook from `src/providers/index.ts`, as the [imports rule](../rules/imports/README.md)
      requires;
    - a feature provider: wrap only the views or components that need it, and don't register it in `AppProvider`.
  - _Using it:_ `import { useTheme } from '@/providers'`, then `const { theme, setTheme } = useTheme();` in any
    component below the provider.
  - _When to use it:_ link the "Where state lives" table in the Architecture guide (§3) rather than restating it.
    No new rule about which state goes in a context.
  - _Testing:_ render the component inside its provider. The spec for the hook itself checks that it throws
    outside the provider.
- **Writing a new hook:**
  - file `use{HookName}.ts`, a named export, an explicit return type;
  - the rules of hooks (link [ESLint rules → React hooks rules](../rules/eslint/README.md#react-hooks-rules));
  - prefer a library hook before writing your own;
  - a spec next to it (`use{HookName}.spec.ts`) using `renderHook` from `@testing-library/react`. Confirm the
    `renderHook` API with Context7 before writing the example.

## 2. New: `Docs/guides/app-components/README.md`

- **Intro:** what an `_app` component is, from TODO lines 96–99. It wraps changes to core app-level state (user,
  tokens, side drawer, modals, overlays, API calls) and uses the global slice actions. Shared components that need
  to change app state wrap an `_app` component.
- **Location rule, stated up front (plan comment):** `_app` components always live in `src/components/_app/`,
  never in a feature folder or elsewhere in `src/components`. A feature that needs one imports it from
  `@/components/_app/…`.
- **Index table:** component, file, what it does and wraps, the store state it reads or writes.
  - `Page` (`_app/page/page.component.tsx`): wraps every main view and dispatches `setAppBarTitle(appBarTitle)`.
    `scrollable` adds the `inf-page` class.
  - `Modal` (`_app/modal/modal.component.tsx`): renders `children` in `.inf-modal` while `isOpen`.
  - `SideDrawer` (`_app/side-drawer/side-drawer.component.tsx`): renders `children` only while
    `appData.sideDrawer.isOpen`. `SideMenu` uses it.
  - `AppBarWrapper` (`_app/app-bar/app-bar-wrapper.component.tsx`): positions the app bar (`TOP`/`BOTTOM`) with
    `inf-app-bar`. `AppBar` uses it.
  - `PageUnderConstruction` (`_app/utils/page-under-construction.component.tsx`): a placeholder page for routes
    that aren't built yet. It has no props and doesn't touch the store.
  - Types: `IBreadcrumb` (`_app/breadcrumb/breadcrumb.types.ts`), `{ label, path }`, used by `appBar.breadcrumb`.
- **One section per component:**
  - _What it does / wraps_;
  - _How to use it_: a props table taken from the real `{Name}Props` type, and a short example;
  - _When to use it_;
  - _Known gaps_, describing the code as it is now:
    - `Page` dispatches while it renders. Its `isDataLoading` pre-loader isn't implemented (there's a TODO in the
      code). `analyticsData` is unused.
    - `Modal`'s `close` prop is unused, and it doesn't set the overlay status. The modal manager is still planned.
    - `AppBarWrapper` ignores `showBackButton` and `data`. `BOTTOM` adds the class `bottom`: check against the
      Tailwind 4 docs (Context7) whether that's a real utility before saying it isn't.
- **Adding an `_app` component:**
  - when one is needed;
  - the path, always `src/components/_app/{name}/{name}.component.tsx`;
  - it reads with `useAppSelector` and writes only through slice actions;
  - add it to this index;
  - link the [Component guide](../guides/component/README.md) and the [Store slice guide](../guides/store-slice/README.md).

Known gaps stay in this guide. `TODO.yml` doesn't change: these are bugs, not tooling-rule violations.

## 3. Update: `Docs/guides/architecture/README.md`

- Replace the **Data flow** TBD with the approved default:
  - "Where state lives" table:
    - Redux app-wide slice (`src/store`): data many features read (app bar, side drawer, overlay, user, modals);
    - Redux feature slice (`features/{feature}/store`): one domain's data;
    - feature context (`features/{feature}/context`): state shared within one subtree of a feature;
    - `useState`: state that one component owns.
  - A text diagram of the cycle: `AppProvider` provides the store → a component dispatches through
    `useAppDispatch` → a slice reducer updates the state → components that subscribe through `useAppSelector`
    re-render.
  - Real examples: `Page` → `setAppBarTitle` → `AppBar` reads `appBar.title`; `AppBar` toggles `sideDrawer` →
    `SideDrawer`/`SideMenu` read `isOpen`.
- Keep **"How a feature renders inside the layout"** TBD, as the user decided.
- Folder map:
  - the `components/_app/` row says this is the only place `_app` components live, and links the App components
    guide;
  - the `hooks/` row links the Hook guide and notes that library hooks come from `@uidotdev/usehooks`.

## 4. Update: `Docs/guides/store-slice/README.md`

- **`store/app` section:** add an actions table with action, payload and what it changes, for all 10 actions in
  `src/store/app/app-data.slice.ts` (`setAppBarData` merges a `Partial<IAppBarState>`, …,
  `setOverlayStatusFalse`). This covers TODO's "state, actions, logic for each action".
- **Slice pattern example:** it claims to come from `app-data.slice.ts`, but its `setSideDrawerOpen` takes a
  `boolean` payload and the real one takes none. Replace it with a trimmed excerpt of the real slice that has one
  payload action (`setAppBarTitle`) and one action with no payload (`setSideDrawerOpen`).
- **`store/user` section:** replace the TBD with the field names `currentUser` (`unknown`), `accessToken`
  (`string`) and `refreshToken` (`string`). Add a note that `IAppDataState.user` already exists, so where the
  current user ends up living is still to be decided when the user slice is built.

## 5. Update: `Docs/guides/component/README.md`

- Fill **"Before writing a component"** with the approved checklist. Confirm with the user:
  - the kind (shared display / `_app` / feature / view);
  - the name and folder;
  - the props;
  - whether it reads or changes app state (if so, use slice actions or wrap an `_app` component);
  - any visual decision the Style guide doesn't cover.

  Check first that the [App components guide](../guides/app-components/README.md) doesn't already have what you need.

- The `_app` row in the Kinds table says "always `src/components/_app/`, never in a feature", and links the App
  components guide. The checklist says the same: a component whose job is to wrap app-level state is an `_app`
  component and goes there.

## 6. Update: `Docs/guides/general-guidelines/README.md`

- Add two rows to the file-name table:
  - Feature domain types: `{name}.model.ts`, e.g. `user.model.ts`, in `features/{feature}/types/`;
  - Shared types: `{name}.types.ts`, e.g. `breadcrumb.types.ts`.
- Remove the "Observed in code, not yet confirmed as rules" subsection.
- In the naming table, add the row: Context value type, `{Name}ContextValue` (a `type`, never an `interface`), e.g.
  `ThemeContextValue`.
- The "Provider hook" file row links the Hook guide's "Provider hooks" section.

## 7. Indexes

- `Docs/guides/README.md`: add the rows **Hook** ("Using or writing a hook: global hooks, library hooks, where
  hooks live") and **App components** ("Using or adding an `_app` component: index of what each wraps").
- `CLAUDE.md`:
  - add the same two rows to the Guides table;
  - add `.model.ts` and `.types.ts` to the list of file suffixes in Must-follow rules;
  - add context values (`type {Name}ContextValue`) to the Names rule;
  - in the Architecture paragraph, change "`_app/` for components that change app-level state" to say they
    always live there.
- Save a copy of this plan as `Docs/plans/guides.md`, as was done for `Docs/plans/test-setup.md`.

## Verification

1. `npx prettier --write Docs CLAUDE.md`, then `npx prettier --check Docs CLAUDE.md` is clean.
2. **Links:** a short node script, run from the scratchpad, checks that every relative link target in the changed
   `.md` files exists, including the `#anchor` headings it links to.
3. **Facts match the code:** grep that every path, prop, action name and state field named in the new or changed
   sections exists in `src/`.
4. **Examples compile:** copy the guide's TS/TSX examples, including the three provider-hook files, into a
   temporary `src/guide-examples.scratch.tsx`. Run
   `npx tsc -p tsconfig.json` and `npm run lint` and confirm no new errors beyond the one listed in `TODO.yml`, then
   delete the scratch file and check that `git status` shows no `src/` changes.
5. Reread each guide against TODO.yml lines 15–65 and confirm every bullet is covered or explicitly marked TBD.
   That should leave only the feature-in-layout decision and `Page`'s back-button action.

## Changes made while implementing

- **`AppBarWrapper`'s `bottom` class:** the Tailwind 4 docs (Context7) list only suffixed inset utilities
  (`bottom-0`, `bottom-auto`, …), and no stylesheet defines `bottom`. The guide records it as a known gap.
- **`inf-page`, `inf-modal` and `inf-app-bar` aren't defined in any stylesheet.** This was found while checking the
  previous point, and the App components guide records it under "Other known gaps".
- **`useLocalStorage` details come from the installed source:** values are stored as JSON, setting `null` or
  `undefined` removes the key, and changes reach every hook with the same key through `storage` events.
- **Provider hooks:**
  - The guide adds that, inside `src/providers`, code imports from the file and not from `@/providers`, so that
    `index.ts` doesn't import itself through `app.provider.tsx`.
  - It also notes that its snippets leave out the copyright header.
- **Verification:**
  - The provider-hook spec example ran as a temporary spec, and both tests pass. The first `vitest` run after the
    temporary files were added failed in several specs with "Invalid hook call", and every run since then passes
    (16/16). That fits Vite re-optimising its dependencies on the first run. The guides aren't involved.
  - The repo has no commits yet, so `git status` can't show that `src/` is unchanged. Instead, the temporary files
    were deleted by name and `src/` was listed afterwards.
