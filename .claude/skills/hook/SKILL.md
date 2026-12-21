---
name: hook
description: Use or write a React hook in this app - an app-wide hook in src/hooks, a hook only one feature uses, a provider hook with its context and provider (app-wide or feature), or a library hook from @uidotdev/usehooks. Says where it goes, what to confirm with the user, and how to write and test it.
when_to_use: The user asks for a custom hook, stateful logic several components share, a context or provider, a hook that reads or changes the Redux store, or behaviour such as localStorage, battery status or clicking outside an element.
argument-hint: '[what the hook does]'
---

# Hook

Use or write one hook. The request: $ARGUMENTS

Work through the steps in order. Write no code until step 3 is settled.

## 1. Look first

**The hooks the app already uses:**

| Hook              | Import from              | Use it to                                                                                  |
| ----------------- | ------------------------ | ------------------------------------------------------------------------------------------ |
| `useAppSelector`  | `@/hooks/useAppSelector` | Read Redux state. Never react-redux's plain `useSelector`.                                 |
| `useAppDispatch`  | `@/hooks/useAppDispatch` | Dispatch slice actions and thunks. Never react-redux's plain `useDispatch`.                |
| `useLocalStorage` | `@uidotdev/usehooks`     | Keep a value in `localStorage` that survives a reload, in sync across components and tabs. |
| `useBattery`      | `@uidotdev/usehooks`     | Read the battery status, for UI that depends on it.                                        |
| `useClickAway`    | `@uidotdev/usehooks`     | Run a callback when the user clicks outside an element (close a dropdown or popover).      |
| `useMediaQuery`   | `@uidotdev/usehooks`     | Know whether a CSS media query matches; re-renders when it changes.                        |

- `useAppSelector`: select one value per call (`(state) => state.appData.appBar.title`). The component re-renders
  when that value changes, compared with `===`, so a selector that builds a new object or array re-renders it on
  every action.
- `useAppDispatch`: dispatch from event handlers or effects, never while rendering.
- `useLocalStorage<T>(key, initialValue)`: always pass `initialValue` (without it the value is `undefined` until
  something is stored, although the type says `T`). Values are stored as JSON, so keep them JSON-safe: no
  functions, and a `Date` comes back as a string. Setting `null` or `undefined` removes the key.
- `useBattery()`: starts with `loading: true` and every other field `null`. Check `loading` and `supported` before
  reading `level` or `charging`, and handle browsers without the API.
- `useClickAway<T extends Element>(cb)`: returns a ref; attach it to the element. A modal doesn't keep its open
  state in `useState`, so a modal's callback dispatches the close action instead.
- `useMediaQuery(query)`: returns whether `query` matches; client-only. Use it only when behaviour changes with the
  screen size (for styles use Tailwind's `lg:` prefixes). For a Tailwind breakpoint use its value (`lg` is 64rem) and
  share the query in one constant (`sideDrawerPushQuery`). jsdom has no `matchMedia`: `setup.ts` stubs a small screen,
  and a spec calls `stubMatchMedia(true)` from `@/test/match-media` for a large one.

**Then look for more:**

- `@uidotdev/usehooks` has many more hooks (`useDebounce`, `useMediaQuery`, `useToggle`, `usePrevious`, …). Check
  `node_modules/@uidotdev/usehooks/index.d.ts` before writing your own. Import library hooks straight from the
  package: never wrap them or re-export them from `src/hooks`.
- List `src/hooks/`, `src/providers/` and the feature's `hooks/` and `context/` folders. Grep `src` for a hook with a
  similar name.

## 2. Decide where it goes

| Kind                            | File                                            | Import from                                 |
| ------------------------------- | ----------------------------------------------- | ------------------------------------------- |
| App-wide hook the app writes    | `src/hooks/use{HookName}.ts`                    | `@/hooks/use{HookName}`                     |
| Hook only one feature uses      | `src/features/{feature}/hooks/use{HookName}.ts` | `@/features/{feature}/hooks/use{HookName}`  |
| Provider hook, app-wide context | `src/providers/{provider}/use{Provider}.ts`     | `@/providers` (re-exported from `index.ts`) |
| Provider hook, feature context  | `src/features/{feature}/context/use{Name}.ts`   | `@/features/{feature}/context/use{Name}`    |

- A hook goes in `src/hooks/` only when more than one feature uses it.
- **Is a context the right place for the state?** Put each piece of state in the narrowest place every reader can
  reach:

  | State                                                                     | Where                                              |
  | ------------------------------------------------------------------------- | -------------------------------------------------- |
  | Data many features read: app bar, side drawer, overlay, user, modals      | App-wide Redux slice (use the `store-slice` skill) |
  | One domain's data (orders, cart, settings)                                | Feature Redux slice (use the `store-slice` skill)  |
  | State shared by components in one subtree of a feature (a form, a wizard) | Feature context: a provider and its provider hook  |
  | State only one component uses (an input's text, a hover)                  | `useState` in that component, no hook needed       |

## 3. Ask the user

Settle these before writing. Ask them together with `AskUserQuestion` where you can, with your recommendation first
and the reason in its description. Skip what the request already answers, and say what you took from it.

**Inputs**

1. **Name and location:** `use{HookName}`, and which row of the table in step 2.
2. **Signature:** its arguments and its return type.
3. **State:** what it reads or writes. Store state it needs that doesn't exist yet is a new state shape: the user
   defines it (use the `store-slice` skill).
4. **For a provider:**
   - the fields of its `{Name}ContextValue`. That's state, so the user confirms every field;
   - whether it's app-wide (nested in `AppProvider`, so the whole app is below it) or a feature provider (wrapped
     only around the sections that share it, usually inside the view).

**Permissions: always ask first**

- Adding a provider to `AppProvider` (it changes what wraps the whole app).
- Moving a feature hook to `src/hooks/` when a second feature needs it (a file move).
- A new state field, action or slice.
- A new dependency, a config change, or turning off a lint or type rule.

## 4. Write it

Templates are in [examples.md](examples.md).

### Every hook

- The file is named after the hook, `use{HookName}.ts`. Hook files are the only source files that aren't
  kebab-case.
- It starts with the copyright header, exactly:

  ```ts
  /**
   * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
   */
  ```

- A **named export** with an **explicit return type**: `export const useIsDrawerOpen = (): boolean => { … };`.
- Never `any`: use `unknown` and narrow it, a generic, or a real type.
- Imports from `src` use `@/…`, never a relative path. Type-only imports use `import type`.
- **The rules of hooks:** call hooks only at the top level of components and other hooks, never in conditions,
  loops or callbacks. ESLint enforces this.
- Use the typed Redux hooks only. Never dispatch or call a state setter while rendering: do it in an effect or an
  event handler.

### Provider hooks

A provider hook is how components read a context. Components never call `useContext(SomeContext)` themselves:
they call the hook, which also fails clearly when its provider is missing. A provider is three files in
`src/providers/{provider}/` (app-wide) or `src/features/{feature}/context/` (feature):

1. **`{provider}.context.ts`** creates the context. Its value type is a `type` (never an `interface`) named
   `{Name}ContextValue`. The context defaults to `null`, which means "no provider above".
2. **`{provider}.provider.tsx`** is a component, `{Name}Provider`, that owns the state and renders the context
   itself as the provider: `<{Name}Context value={…}>{children}</{Name}Context>`. That's React 19's form, so
   `.Provider` isn't needed. It follows the component rules (named export, `type {Name}ProviderProps`).
3. **`use{Name}.ts`** reads the context and throws when there's no provider above:
   `throw new Error('use{Name} must be used inside {Name}Provider')`.

Making it available:

- **App-wide:** nest the provider inside `AppProvider` (`src/providers/app/app.provider.tsx`), then re-export the
  provider and its hook from `src/providers/index.ts`. Code outside `src/providers` imports them from
  `@/providers`. Inside `src/providers`, import from the file (`@/providers/theme/theme.provider`), not from
  `@/providers`, or `index.ts` ends up importing itself through `app.provider.tsx`.
- **Feature:** wrap only the components that need it, usually inside the view. Don't add it to `AppProvider`.

## 5. Write the spec

The spec sits next to the hook: `use{HookName}.spec.ts` (`.spec.tsx` only when it contains JSX). It starts with the
copyright header and imports the test API from `vitest` explicitly.

- **An app-wide hook:** test it on its own with `renderHook` from `@testing-library/react`. Read `result.current`,
  and wrap calls that update state in `act`.
- **A hook that reads the store:** give `renderHook` a `wrapper` with a real store:
  `<Provider store={setupStore()}>`, with `setupStore` from `@/store/store`. Seed it with `setupStore(preloadedState)`,
  built from the slice's reducer. Never mock the store or the typed hooks.
- **A provider hook:** pass the provider as the `wrapper`, and check that the hook throws without it.
- **A hook only one component uses:** test it through that component's spec instead.
- Components that use a provider hook are tested inside the real provider, never with the hook mocked.

## 6. Check

Run all three:

```bash
npm run lint
npx tsc -p tsconfig.json
npm test
```

- Nothing new may appear beyond the "Tooling gaps" already listed in `Docs/BACKLOG.yml`. Fix what you caused.
- A violation you find in code you didn't touch goes in `Docs/BACKLOG.yml`, one line each.
- A new app-wide hook: the docs list the app's global hooks. Grep `Docs` for `useClickAway` to find the list, and add
  a row and a section for the new one (what it is, how to use it, when to use it).

## Done when

- [ ] A library hook was checked first, and library hooks are imported straight from `@uidotdev/usehooks`.
- [ ] The name, location, signature and any state or context value were confirmed (or taken from the request, and
      said so).
- [ ] The file is `use{HookName}.ts` in the right folder, with the header, a named export and a return type.
- [ ] A provider has its three files, a `null` default, a hook that throws, and is mounted in the right place
      (`AppProvider` plus `index.ts`, or around the sections that share it).
- [ ] The spec sits next to it (or the one component that uses it covers it).
- [ ] Lint, tsc and tests report nothing new.
