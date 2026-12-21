# Hook guide

The hooks this app uses, where new hooks go and how to write them. Hook files are the only source files that aren't
kebab-case: they're named after the hook, `use{HookName}.ts` (see
[File and folder names](../general-guidelines/README.md#file-and-folder-names)).

## Where hooks live

| Kind                              | File                                          | Import from                                 |
| --------------------------------- | --------------------------------------------- | ------------------------------------------- |
| App-wide hooks the app writes     | `src/hooks/use{HookName}.ts`                  | `@/hooks/use{HookName}`                     |
| Hooks only one feature uses       | `features/{feature}/hooks/use{HookName}.ts`   | `@/features/{feature}/hooks/use{HookName}`  |
| Provider hooks, app-wide contexts | `src/providers/{provider}/use{Provider}.ts`   | `@/providers` (re-exported from `index.ts`) |
| Provider hooks, feature contexts  | `features/{feature}/context/use{Name}.ts`     | `@/features/{feature}/context/use{Name}`    |
| Library hooks                     | [`@uidotdev/usehooks`](https://usehooks.com/) | `@uidotdev/usehooks`                        |

Import library hooks straight from the package. Don't wrap them or re-export them from `src/hooks`.

## Global hooks

| Hook                                  | Source                        | Use it to                                               |
| ------------------------------------- | ----------------------------- | ------------------------------------------------------- |
| [`useAppSelector`](#useappselector)   | `src/hooks/useAppSelector.ts` | Read Redux state.                                       |
| [`useAppDispatch`](#useappdispatch)   | `src/hooks/useAppDispatch.ts` | Dispatch slice actions.                                 |
| [`useLocalStorage`](#uselocalstorage) | `@uidotdev/usehooks`          | Keep a value in `localStorage`, in sync across the app. |
| [`useBattery`](#usebattery)           | `@uidotdev/usehooks`          | Read the device's battery status.                       |
| [`useClickAway`](#useclickaway)       | `@uidotdev/usehooks`          | Run a callback when the user clicks outside an element. |
| [`useMediaQuery`](#usemediaquery)     | `@uidotdev/usehooks`          | Know whether a CSS media query matches right now.       |

### `useAppSelector`

**What it is.** react-redux's `useSelector` with the app's `RootState` applied
(`useSelector.withTypes<RootState>()`), so the selector's `state` argument is typed.

**How to use it.** Pass a selector that returns the value you need:

```tsx
import { useAppSelector } from '@/hooks/useAppSelector';

const title = useAppSelector((state) => state.appData.appBar.title);
const isOpen = useAppSelector((state) => state.appData.sideDrawer.isOpen);
```

After every dispatched action, the component re-renders only if the selected value changed, compared with `===`.
So select single values, one call each, as above. A selector that builds a new object or array (`(state) => ({ …
})`) returns a new value every time and re-renders the component on every action.

**When to use it.** In any component or hook that reads the store. Never use react-redux's plain `useSelector`.

### `useAppDispatch`

**What it is.** react-redux's `useDispatch` typed with the store's `AppDispatch` (`useDispatch.withTypes<AppDispatch>()`),
so thunks type-check too.

**How to use it.** Dispatch slice actions from event handlers or effects:

```tsx
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { setSideDrawerClose } from '@/store/app/app-data.slice';

const dispatch = useAppDispatch();

const handleClose = (): void => {
  dispatch(setSideDrawerClose());
};
```

Never dispatch while rendering. The React hooks lint rules forbid updating state during render (see
[React hooks rules](../../rules/eslint/README.md#react-hooks-rules)).

**When to use it.** In any component or hook that changes store state. Never use react-redux's plain `useDispatch`.

### `useLocalStorage`

```ts
useLocalStorage<T>(key: string, initialValue?: T): [T, React.Dispatch<React.SetStateAction<T>>]
```

**What it is.** State kept in `localStorage` under `key`:

- Values are stored as JSON, so keep them JSON-safe: no functions, and a `Date` comes back as a string.
- Every component that uses the same key gets the new value when it changes, in this tab and in other tabs.
- When the key isn't in `localStorage` yet, the hook writes `initialValue` there.
- Setting `null` or `undefined` removes the key.

**How to use it.** Always pass `initialValue`. The return type is `T` even when you leave it out, but the value is
`undefined` until something is stored.

```tsx
import { useLocalStorage } from '@uidotdev/usehooks';

const [pageSize, setPageSize] = useLocalStorage<number>('orders.pageSize', 20);
```

**When to use it.** For a value that should survive a page reload in this browser and that only the UI reads, such
as a page size or a collapsed panel.

### `useBattery`

```ts
useBattery(): {
  supported: boolean;
  loading: boolean;
  level: number | null; // 0 (empty) to 1 (full)
  charging: boolean | null;
  chargingTime: number | null; // seconds
  dischargingTime: number | null; // seconds
}
```

**What it is.** The browser's Battery Status API (`navigator.getBattery`), updated as the battery changes. It
starts with `loading: true` and every other field `null`. In a browser without the API, `supported` and `loading`
both become `false`.

**How to use it.** Check `loading` and `supported` before reading the other fields:

```tsx
import { useBattery } from '@uidotdev/usehooks';

const battery = useBattery();
const isLow = !battery.loading && battery.supported && battery.level !== null && battery.level < 0.2;
```

**When to use it.** Only for UI that depends on the battery, such as a warning before a long upload. Handle the
unsupported case: not every browser has the API.

### `useClickAway`

```ts
useClickAway<T extends Element>(cb: (e: Event) => void): React.MutableRefObject<T>
```

**What it is.** It returns a ref. Attach the ref to an element, and `cb` runs on every `mousedown` or `touchstart`
outside that element.

**How to use it.** Pass the element type, attach the ref, and close the element in the callback:

```tsx
import { useState } from 'react';
import { useClickAway } from '@uidotdev/usehooks';

const [isOpen, setIsOpen] = useState(false);
const ref = useClickAway<HTMLDivElement>(() => {
  setIsOpen(false);
});

return <div ref={ref}>{isOpen && <ul>…</ul>}</div>;
```

**When to use it.** To close a dropdown, popover or menu when the user clicks elsewhere. A modal keeps its open state
in the store, not in `useState` (see [Modals](../component/README.md#modals)), so its callback dispatches the
close action instead.

### `useMediaQuery`

```ts
useMediaQuery(query: string): boolean
```

**What it is.** Whether `query` matches, through `window.matchMedia`. The component re-renders when the answer
changes, such as when the window is resized across a breakpoint. It's client-only: it throws during server rendering.

**How to use it.** Pass a media query. To match a Tailwind breakpoint, use its value (Tailwind 4's `lg` is 64rem), and
keep the query in one constant when more than one component needs it:

```tsx
import { useMediaQuery } from '@uidotdev/usehooks';
import { sideDrawerPushQuery } from '@/components/_app/side-drawer/side-drawer.utils';

const isPushing = useMediaQuery(sideDrawerPushQuery); // '(min-width: 64rem)'
```

**When to use it.** Only when behaviour, not looks, changes with the screen size, such as whether Escape closes the
side drawer. For styles, use Tailwind's responsive prefixes (`lg:sticky`) instead. Specs: jsdom has no
`matchMedia`, so see [Testing](../testing/README.md) for the stub.

## Provider hooks

A provider hook is how components read a context. Components never call `useContext(SomeContext)` themselves:
they call the hook, which also fails clearly when its provider is missing.

No provider hooks exist yet. The example below uses a `Theme` provider to show the pattern. It isn't a planned
feature.

### The three files

Each provider is a folder: `src/providers/{provider}/` for an app-wide context, or
`features/{feature}/context/` for a feature context. Each file starts with the copyright header, left out below.

**1. `theme.context.ts`** creates the context. The type of the value it holds is a `type` named
`{Name}ContextValue`. The context defaults to `null`, which means "no provider above".

```ts
import { createContext } from 'react';

export type Theme = 'light' | 'dark';

export type ThemeContextValue = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

export const ThemeContext = createContext<ThemeContextValue | null>(null);
```

**2. `theme.provider.tsx`** owns the state and provides it. React 19 renders the context itself as the provider
(`<ThemeContext value={…}>`), so `.Provider` isn't needed.

```tsx
import type React from 'react';
import { useState, type ReactNode } from 'react';
import { ThemeContext, type Theme } from '@/providers/theme/theme.context';

type ThemeProviderProps = {
  children: ReactNode;
};

const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>('light');

  return <ThemeContext value={{ theme, setTheme }}>{children}</ThemeContext>;
};

export { ThemeProvider };
```

**3. `useTheme.ts`** reads the context, and throws when there's no provider above the component:

```ts
import { useContext } from 'react';
import { ThemeContext, type ThemeContextValue } from '@/providers/theme/theme.context';

export const useTheme = (): ThemeContextValue => {
  const value = useContext(ThemeContext);
  if (value === null) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return value;
};
```

### Making it available

**App-wide provider.** Nest it inside `AppProvider` (`src/providers/app/app.provider.tsx`) so the whole app is
below it:

```tsx
const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  return (
    <Provider store={store}>
      <ThemeProvider>{children}</ThemeProvider>
    </Provider>
  );
};
```

Then re-export the provider and its hook from `src/providers/index.ts`, as the
[imports rule](../../rules/imports/README.md#import-from-a-folders-indexts-where-one-exists) requires:

```ts
export { AppProvider } from '@/providers/app/app.provider';
export { ThemeProvider } from '@/providers/theme/theme.provider';
export { useTheme } from '@/providers/theme/useTheme';
```

Inside `src/providers`, import from the file (`@/providers/theme/theme.provider`), not from `@/providers`.
Otherwise `index.ts` ends up importing itself through `app.provider.tsx`.

**Feature provider.** Wrap only the components that need it, usually inside the view. Don't add it to
`AppProvider`.

```tsx
const OrderListView: React.FC = () => {
  return (
    <Page appBarTitle="Orders">
      <OrderFilterProvider>
        <OrderFilters />
        <OrderTable />
      </OrderFilterProvider>
    </Page>
  );
};
```

### Using it

Call the hook in any component below the provider:

```tsx
import type React from 'react';
import { useTheme } from '@/providers';

const ThemeToggle: React.FC = () => {
  const { theme, setTheme } = useTheme();

  const handleClick = (): void => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <button type="button" onClick={handleClick}>
      {theme}
    </button>
  );
};

export { ThemeToggle };
```

### When to use a context

See [Where state lives](../architecture/README.md#where-state-lives) in the Architecture guide.

### Testing a provider hook

Use `renderHook` from `@testing-library/react`. Pass the provider as the `wrapper`, and check that the hook throws
without it:

```ts
import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ThemeProvider } from '@/providers/theme/theme.provider';
import { useTheme } from '@/providers/theme/useTheme';

describe('useTheme', () => {
  it('returns the theme inside ThemeProvider', () => {
    const { result } = renderHook(() => useTheme(), { wrapper: ThemeProvider });
    expect(result.current.theme).toBe('light');
  });

  it('throws outside ThemeProvider', () => {
    expect(() => renderHook(() => useTheme())).toThrow('useTheme must be used inside ThemeProvider');
  });
});
```

Components that use the hook are tested inside the real provider, never with the hook mocked.

## Writing a new hook

1. **Look for a library hook first.** If [`@uidotdev/usehooks`](https://usehooks.com/) already has one that does
   the job, import it from the package.
2. **Pick the folder** from [Where hooks live](#where-hooks-live): `src/hooks/` only when more than one feature uses
   it.
3. **Write it** in `use{HookName}.ts` as a named export with an explicit return type:

   ```ts
   export const useIsDrawerOpen = (): boolean => {
     return useAppSelector((state) => state.appData.sideDrawer.isOpen);
   };
   ```

4. **Follow the rules of hooks:** call hooks only at the top level of components and other hooks, never in
   conditions or loops. ESLint enforces this (see [React hooks rules](../../rules/eslint/README.md#react-hooks-rules)).
5. **Add a spec** next to it (`use{HookName}.spec.ts`):
   - an app-wide hook: test it on its own with `renderHook`. Read `result.current`, and wrap calls that update
     state in `act`.
   - a hook that one component uses: test it through that component instead, as Testing Library recommends.
   - a hook that reads the store needs a store in its `wrapper` (`<Provider store={setupStore()}>`, with `setupStore`
     from `@/store/store`).

   See the [Testing guide](../testing/README.md).

6. **List it.** A new app-wide hook gets a row in [Global hooks](#global-hooks) and a section of its own: what it
   is, how to use it, when to use it.
