# Hook templates

Copy the template you need, then rename it. Each one follows every rule in [SKILL.md](SKILL.md). The hooks and the
`Theme` provider are illustrations: none of them is in the codebase, and `Theme` isn't a planned feature.

## A hook that reads the store

`src/hooks/useIsDrawerOpen.ts`:

```ts
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { useAppSelector } from '@/hooks/useAppSelector';

/** Whether the side drawer is open. */
export const useIsDrawerOpen = (): boolean => {
  return useAppSelector((state) => state.appData.sideDrawer.isOpen);
};
```

Spec, `src/hooks/useIsDrawerOpen.spec.tsx` (`.tsx` because the wrapper is JSX). The wrapper gives the hook a real
store; `act` wraps the dispatch that changes it.

```tsx
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import type { ReactNode } from 'react';
import { act, renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, expect, it } from 'vitest';
import { setupStore, type AppStore } from '@/store/store';
import appDataReducer, { setSideDrawerOpen } from '@/store/app/app-data.slice';
import { useIsDrawerOpen } from '@/hooks/useIsDrawerOpen';

type WrapperProps = {
  children: ReactNode;
};

/** A wrapper that provides `store` to the hook under test. */
const createWrapper = (store: AppStore): React.FC<WrapperProps> => {
  const StoreWrapper: React.FC<WrapperProps> = ({ children }) => <Provider store={store}>{children}</Provider>;
  return StoreWrapper;
};

describe('useIsDrawerOpen', () => {
  it('follows the side drawer state', () => {
    const store = setupStore();
    const { result } = renderHook(() => useIsDrawerOpen(), { wrapper: createWrapper(store) });

    expect(result.current).toBe(false);

    act(() => {
      store.dispatch(setSideDrawerOpen());
    });

    expect(result.current).toBe(true);
  });

  it('reads seeded state', () => {
    const store = setupStore({ appData: appDataReducer(undefined, setSideDrawerOpen()) });
    const { result } = renderHook(() => useIsDrawerOpen(), { wrapper: createWrapper(store) });

    expect(result.current).toBe(true);
  });
});
```

## A provider and its hook

An app-wide provider in `src/providers/theme/`. A feature provider has the same three files in
`src/features/{feature}/context/`.

**1. `theme.context.ts`** creates the context. It defaults to `null`: no provider above.

```ts
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { createContext } from 'react';

export type Theme = 'light' | 'dark';

export type ThemeContextValue = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

export const ThemeContext = createContext<ThemeContextValue | null>(null);
```

**2. `theme.provider.tsx`** owns the state and renders the context as the provider (React 19).

```tsx
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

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

**3. `useTheme.ts`** reads the context, and throws when there's no provider above the component.

```ts
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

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

**Spec, `useTheme.spec.ts`:** the provider is the `wrapper`, and the hook throws without it.

```ts
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ThemeProvider } from '@/providers/theme/theme.provider';
import { useTheme } from '@/providers/theme/useTheme';

describe('useTheme', () => {
  it('returns the theme inside ThemeProvider, and changes it', () => {
    const { result } = renderHook(() => useTheme(), { wrapper: ThemeProvider });

    expect(result.current.theme).toBe('light');

    act(() => {
      result.current.setTheme('dark');
    });

    expect(result.current.theme).toBe('dark');
  });

  it('throws outside ThemeProvider', () => {
    expect(() => renderHook(() => useTheme())).toThrow('useTheme must be used inside ThemeProvider');
  });
});
```

### Making it available

**App-wide:** nest it inside `AppProvider` (`src/providers/app/app.provider.tsx`), importing from the file, not from
`@/providers`:

```tsx
import { ThemeProvider } from '@/providers/theme/theme.provider';

const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  return (
    <Provider store={store}>
      <ThemeProvider>{children}</ThemeProvider>
    </Provider>
  );
};
```

Then re-export the provider and its hook from `src/providers/index.ts`:

```ts
export { AppProvider } from '@/providers/app/app.provider';
export { ThemeProvider } from '@/providers/theme/theme.provider';
export { useTheme } from '@/providers/theme/useTheme';
```

**Feature:** wrap only the sections that share it, inside the view, and leave `AppProvider` alone:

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

Any component below the provider calls the hook:

```tsx
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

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
