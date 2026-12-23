# Component guide

How to write a component, depending on where it lives. Two kinds have guides of their own:

- `_app` components (`src/components/_app/`): the [App components guide](../app-components/README.md).
- Views (pages): [Views and the `Page` wrapper](../feature/README.md#views-and-the-page-wrapper) in the Feature
  guide.

## How to define a component

- A component is a **named export** of a `const` typed `React.FC`, returning JSX.
- Its props are a `type` alias named `{ComponentName}Props`. Never use `any` in props.
- Import React as a type when you only use its types.

```tsx
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';

type PageHeaderProps = {
  title: string;
  subtitle?: string | undefined;
};

const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle }) => {
  return (
    <header>
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </header>
  );
};

export { PageHeader };
```

A component with no props: `const HomeView: React.FC = () => { … }`.

Names follow the [component naming conventions](../general-guidelines/README.md#component-names): PascalCase,
`{ViewName}View` for views, `on{Event}` props handled by `handle{Event}` functions.

Props are always a `type` alias (`type PageHeaderProps = { … }`), never an `interface`.

The examples below leave out the copyright header. Every real file starts with it.

## Pick the kind

| Kind              | Folder                                            | May use                                                                                                            | Examples                                |
| ----------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------- |
| App-wide reusable | `src/components/{component-name}/`                | Props, other reusable components, app-wide provider hooks. No state, effects, store, router or API.                | `Button`, `StatusLabel`, `GenericTable` |
| Shared            | `src/components/{component-name}/`                | State, effects, the app-wide store, the router, API calls, `_app` and reusable components. Nothing from a feature. | `AppBar`, `SideMenu`, `SearchBar`       |
| `_app`            | `src/components/_app/{name}/`, always             | See the [App components guide](../app-components/README.md).                                                       | `Page`, `Modal`, `SideDrawer`           |
| Feature           | `features/{feature}/components/{component-name}/` | All of the above, plus its own feature's store, context, hooks, types and API.                                     | `LoginForm`                             |
| Child             | Its parent's folder                               | What its parent's kind may use.                                                                                    | `SideMenuItem`                          |
| View (page)       | `features/{feature}/views/`                       | See [Views and the `Page` wrapper](../feature/README.md#views-and-the-page-wrapper).                               | `HomeView`, `LoginView`                 |

Decide in this order:

1. **Its job is to wrap or change app-level state** (current user, tokens, side drawer, modals, overlays, API
   calls)? It's an `_app` component, and it goes in `src/components/_app/`, never in a feature.
2. **Only one feature uses it, or it needs a feature's types, store or context?** It's a feature component.
3. **Otherwise it goes in `src/components/`.** If it owns state, runs an effect, or uses the store, the router or
   an API, it's shared. If it does none of these, it's app-wide reusable.

A part that only makes sense inside one parent component is a [child](#child-components) of that parent, whatever
the parent's kind.

### Folders

A component's folder is named after it (`search-bar/` holds `search-bar.component.tsx`), and its child components
and spec sit beside it. Related components where none is the parent of the others (`AutoCompleteContainer`,
`AutoCompleteItem`) may share one folder, named after the part their names share (`auto-complete/`). Each file is
still `{component-name}.component.tsx`, and its name starts with the folder's name. Each of them keeps its own kind
and rules.

### Existing components

Check here, in the [App components guide](../app-components/README.md#index) and in the feature's `components/`
folder before writing a new one.

| Kind                        | Component               | File (under `src/components/`)                            |
| --------------------------- | ----------------------- | --------------------------------------------------------- |
| App-wide reusable           | `Button`                | `button/button.component.tsx`                             |
| App-wide reusable           | `StatusLabel`           | `status-label/status-label.component.tsx`                 |
| App-wide reusable           | `GenericTable`          | `generic-table/generic-table.component.tsx`               |
| App-wide reusable           | `ConfirmDeleteModal`    | `confirm-delete-modal/confirm-delete-modal.component.tsx` |
| App-wide reusable           | `AutoCompleteContainer` | `auto-complete/auto-complete-container.component.tsx`     |
| App-wide reusable           | `AutoCompleteItem`      | `auto-complete/auto-complete-item.component.tsx`          |
| Shared                      | `AppBar`                | `app-bar/app-bar.component.tsx`                           |
| Shared                      | `Navbar`                | `navbar/navbar.component.tsx` (not imported anywhere)     |
| Shared                      | `RouteError`            | `route-error/route-error.component.tsx`                   |
| Shared                      | `SearchBar`             | `search-bar/search-bar.component.tsx`                     |
| Shared                      | `SideMenu`              | `side-menu/side-menu.component.tsx`                       |
| Shared, child of `SideMenu` | `SideMenuItem`          | `side-menu/side-menu-item.component.tsx`                  |

`RouteError` is the `ErrorBoundary` of every view route: it shows the error with a link home (see
[Routes](../feature/README.md#routes) in the Feature guide). The first feature component is `LoginForm`
(`features/auth/components/login-form/`). Some of the files above don't follow this guide yet (handler prop names, where
types are declared). They're listed in [`Docs/BACKLOG.yml`](../../BACKLOG.yml). Don't copy them.

When you add a component to `src/components` (outside `_app`), add its row here: its kind, name and file.

## Import direction

Components import one way:

```text
view ─▶ feature component ─▶ shared ─▶ _app ─▶ app-wide reusable
```

A component may import components from its own layer and from any layer to its right, never from its left:

| Component         | May import components from                |
| ----------------- | ----------------------------------------- |
| View              | Its own feature, shared, `_app`, reusable |
| Feature           | Its own feature, shared, `_app`, reusable |
| Shared            | Shared, `_app`, reusable                  |
| `_app`            | `_app`, reusable                          |
| App-wide reusable | Reusable only                             |

- Nothing in `src/components` imports from `src/features`.
- A feature never imports another feature's components. When a second feature needs one, it moves to
  `src/components` as a reusable or shared component. Ask the user first: it's a file move.
- Contexts follow the same direction. Components in `src/components` read only app-wide contexts (`@/providers`).
  Only a feature's own code reads its feature contexts.

## App-wide reusable components

Generic building blocks: props in, JSX out. The parent decides what they show and what happens when the user acts
on them.

**Where.** `src/components/{component-name}/{component-name}.component.tsx`, with its spec beside it. The props
type stays in the component file. Other types that callers need too (a column definition, an item shape) go in
`{component-name}.types.ts` in the same folder.

**It may:**

- render other app-wide reusable components;
- read an app-wide context through its provider hook (`use{Provider}` from `@/providers`), never with
  `useContext` directly. See [Provider hooks](../hook/README.md#provider-hooks). No app-wide provider hook exists
  yet; the Hook guide's `useTheme` shows the pattern.

**It must not:**

- own state (`useState`, `useReducer`) or run effects (`useEffect`);
- use the store (`useAppSelector`, `useAppDispatch`), the router (`Link`, `useNavigate`, …) or an API;
- use a feature's types, store or context.

A component that needs any of these is a [shared component](#shared-components).

**How to write one.**

- Data comes in through props. User actions go out through `on{Event}` props (`ConfirmDeleteModal`'s `onConfirm`
  and `onCancel`). The parent owns any state that changes.
- Content that the parent decides goes in `children` or a `ReactNode` slot prop. To render each item of a list
  the parent's way, take a render prop, as `AutoCompleteContainer`'s `render` does.
- Give optional props their default in the destructuring (`type = 'button'` in `Button`).
- Take colours, spacing and variants from the app's [styling decisions](../../styling/README.md), and follow the
  Style guide's [consistency rules](../style/README.md#consistency-rules): tokens only, and the component owns its
  variants. Where a decision says TBD, ask the user.

An illustration (not in the codebase):

```tsx
import type React from 'react';
import type { ReactNode } from 'react';

type EmptyStateProps = {
  title: string;
  message?: string | undefined;
  children?: ReactNode;
};

const EmptyState: React.FC<EmptyStateProps> = ({ title, message, children }) => {
  return (
    <section>
      <h2>{title}</h2>
      {message && <p>{message}</p>}
      {children}
    </section>
  );
};

export { EmptyState };
```

The parent fills the slot:

```tsx
<EmptyState title="No orders yet" message="Orders you place show up here.">
  <Button label="Browse products" />
</EmptyState>
```

**Testing.** Use `render` and `screen` from `@testing-library/react`. Check handler props with `vi.fn()`:

```tsx
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { ConfirmDeleteModal } from '@/components/confirm-delete-modal/confirm-delete-modal.component';

describe('ConfirmDeleteModal', () => {
  it('calls onConfirm when Yes is clicked', async () => {
    const user = userEvent.setup();
    const handleConfirm = vi.fn();
    render(<ConfirmDeleteModal itemName="Order 42" onConfirm={handleConfirm} onCancel={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Yes' }));

    expect(handleConfirm).toHaveBeenCalledTimes(1);
  });
});
```

A component that reads a context renders inside the real provider, never with the hook mocked. See also
[`button.component.spec.tsx`](../../../src/components/button/button.component.spec.tsx).

## Shared components

Components that several features or layouts use, and that hold state or logic: their own state, effects, the
app-wide store, the router, API calls.

**Where.** The same as app-wide reusable components: `src/components/{component-name}/{component-name}.component.tsx`.

**How to write one.**

- It may own state, run effects and use any hook.
- It reads app-wide state with `useAppSelector`, one value per call, and changes it only through slice actions
  dispatched with `useAppDispatch`. Never dispatch while rendering. See the [Hook guide](../hook/README.md).
- It changes app-level state by dispatching the app-wide slice actions, or by wrapping an `_app` component
  (`SideMenu` renders its menu inside `SideDrawer`).
- It reads only app-wide state (`state.appData.…`), never a feature's slice, context or types.
- It builds what it shows from reusable components where they exist (`SearchBar` renders its suggestions with
  `AutoCompleteContainer`).
- State that only it uses stays in its own `useState`. See
  [Where state lives](../architecture/README.md#where-state-lives).

An illustration (not in the codebase), which toggles the side drawer the way `AppBar` does:

```tsx
import type React from 'react';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import { setSideDrawerClose, setSideDrawerOpen } from '@/store/app/app-data.slice';

const SideDrawerToggle: React.FC = () => {
  const isOpen = useAppSelector((state) => state.appData.sideDrawer.isOpen);
  const dispatch = useAppDispatch();

  const handleClick = (): void => {
    dispatch(isOpen ? setSideDrawerClose() : setSideDrawerOpen());
  };

  return (
    <button type="button" aria-expanded={isOpen} onClick={handleClick}>
      Menu
    </button>
  );
};

export { SideDrawerToggle };
```

**Testing.** Use `renderWithProviders` from `@/test/test-utils`. Seed the store with `preloadedState`, built from
the slice, and check the store after the interaction:

```tsx
import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import appDataReducer, { setSideDrawerOpen } from '@/store/app/app-data.slice';
import { SideDrawerToggle } from '@/components/side-drawer-toggle/side-drawer-toggle.component';

describe('SideDrawerToggle', () => {
  it('closes an open side drawer', async () => {
    const { store, user } = renderWithProviders(<SideDrawerToggle />, {
      preloadedState: { appData: appDataReducer(undefined, setSideDrawerOpen()) },
    });

    await user.click(screen.getByRole('button', { name: 'Menu' }));

    expect(store.getState().appData.sideDrawer.isOpen).toBe(false);
  });
});
```

See also [`side-menu.component.spec.tsx`](../../../src/components/side-menu/side-menu.component.spec.tsx).

## Feature components

Components that only one feature uses.

**Where.** One folder per component, named after it, in the feature's `components/` folder. Its spec, its
[child components](#child-components) and its own types sit beside it:

```text
features/orders/components/
├─ order-table/
│  ├─ order-table.component.tsx
│  ├─ order-table.component.spec.tsx
│  ├─ order-table-row.component.tsx
│  └─ order-table.types.ts
└─ order-filters/
   ├─ order-filters.component.tsx
   └─ order-filters.component.spec.tsx
```

The feature's domain types stay in `features/{feature}/types/{name}.model.ts` (see
[File and folder names](../general-guidelines/README.md#file-and-folder-names)).

**How to write one.**

- It may use reusable, shared and `_app` components, and its own feature's `store/`, `context/`, `hooks/`,
  `types/` and `api/`.
- It reads the feature's slice with `useAppSelector` and changes it through the slice's actions. It reads a
  feature context through its provider hook, never with `useContext`.
- It loads server data that the store keeps by dispatching the slice's thunks, never by calling `api/` itself. It
  calls a service directly only for a one-off request whose result only it needs, and keeps that result in its own
  `useState`. See [Server data](../feature/README.md#server-data-services-and-thunks) in the Feature guide.
- It never imports another feature's components. When a second feature needs it, it moves to `src/components` as
  a reusable or shared component. Ask the user first.

An illustration (not in the codebase), in `features/auth/components/user-profile-card/`:

```tsx
import type React from 'react';
import type { IUser } from '@/features/auth/types/user.model';

type UserProfileCardProps = {
  user: IUser;
};

const UserProfileCard: React.FC<UserProfileCardProps> = ({ user }) => {
  return (
    <article>
      <h2>{user.profile.name}</h2>
      <p>{user.profile.email}</p>
    </article>
  );
};

export { UserProfileCard };
```

It holds no state, but it's a feature component all the same, because it uses the `auth` feature's `IUser` type.

**Testing.** Use `render` for a component that doesn't touch the store or router, and `renderWithProviders` for
one that does. A feature slice must be registered in `src/store/store.ts` before `preloadedState` can seed it.

## Child components

A child component is a part of one parent component, such as `SideMenuItem` in `SideMenu`.

- **Name:** the parent's name plus the part: `SideMenuItem`, `OrderTableRow`.
- **File:** `{parent}-{part}.component.tsx`, in the parent's folder: `side-menu/side-menu-item.component.tsx`.
- **Kind:** the same as its parent, with the same rules. A child of an app-wide reusable component owns no state
  either; a child of a shared component may dispatch, as `SideMenuItem` does.
- **Used by its parent only.** Other components use the parent. A part that other components use too isn't a
  child. It may still share a folder with the components it belongs with (see [Folders](#folders)).
- Types that the parent and the child share go in `{parent}.types.ts`.
- Give it a spec of its own when it has behaviour worth testing on its own. Otherwise the parent's spec covers it.

## Modals

A component that opens a modal uses the modal manager slice's actions and `modalStates`. It never keeps its own
open/closed state. See the [Store slice guide](../store-slice/README.md#modal-manager-planned).

That approach is decided, but the modal manager's implementation (its state shape and actions) isn't confirmed
yet. Ask the user before writing a component that opens a modal.

## Tests

Every component gets a spec next to it: `button.component.tsx` → `button.component.spec.tsx`. Each kind's section
above says which render helper to use. See the [Testing guide](../testing/README.md).

## Before writing a component

First check that what you need doesn't exist already: see [Existing components](#existing-components), the
[App components guide](../app-components/README.md) and the feature's `components/` folder.

Then confirm these with the user before writing code:

1. **Kind:** app-wide reusable, shared, `_app`, feature or child (see [Pick the kind](#pick-the-kind)). A view
   follows the [Feature guide](../feature/README.md#views-and-the-page-wrapper). A component whose job is to wrap
   or change app-level state is an `_app` component and goes in `src/components/_app/`, never in a feature.
2. **Name and folder:** the PascalCase name, its folder (`{component-name}/`, or a folder it shares with related
   components, see [Folders](#folders)) and its file (`{component-name}.component.tsx`).
3. **Props:** each prop's name and type, which are optional, and the `on{Event}` handlers it exposes.
4. **App state:** whether it owns state or reads or changes store state. Any of these rules out app-wide reusable.
   It changes app-level state through the slice actions or by wrapping an `_app` component. If the state or action
   doesn't exist yet, the user defines its shape (see the [Store slice guide](../store-slice/README.md)).
5. **Visual decisions:** anything the app's [styling decisions](../../styling/README.md) don't answer yet
   (colours, spacing, variants). The Style guide's [consistency rules](../style/README.md#consistency-rules) apply
   either way.
