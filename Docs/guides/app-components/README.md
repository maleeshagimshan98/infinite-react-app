# App components guide

`_app` components hold the app's core, app-level behaviour: the current user, access and refresh tokens, the side
drawer, modals, overlays and API calls. They read and change that state through the app-wide store slices
(`src/store`).

- **`_app` components always live in `src/components/_app/`**, one folder each:
  `src/components/_app/{name}/{name}.component.tsx`. Never put one in a feature folder or anywhere else in
  `src/components`. A feature that needs one imports it from `@/components/_app/…`.
- A shared or feature component that changes app-level state, directly or as a side effect, either wraps an `_app`
  component or dispatches the app-wide slice actions itself.
- How to write any component, `_app` ones included: [Component guide](../component/README.md).

## Index

| Component                                         | File (under `src/components/_app/`)                             | What it does and wraps                                            | Store state                       |
| ------------------------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------- | --------------------------------- |
| [`Page`](#page)                                   | `page/page.component.tsx`                                       | Wraps the content of every main view and sets the app bar title.  | Writes `appData.appBar.title`     |
| [`Modal`](#modal)                                 | `modal/modal.component.tsx`                                     | Renders its children as a modal while `isOpen` is `true`.         | None yet                          |
| [`SideDrawer`](#sidedrawer)                       | `side-drawer/side-drawer.component.tsx`                         | Animates its children open and closed with the side drawer.       | Reads `appData.sideDrawer.isOpen` |
| [`AppBarWrapper`](#appbarwrapper)                 | `app-bar-wrapper/app-bar-wrapper.component.tsx`                 | Positions the app bar at the top or bottom and wraps its content. | None                              |
| [`PageUnderConstruction`](#pageunderconstruction) | `page-under-construction/page-under-construction.component.tsx` | A placeholder page for routes that aren't built yet.              | None                              |

Types:

| Type          | File                             | Shape                             | Used by                     |
| ------------- | -------------------------------- | --------------------------------- | --------------------------- |
| `IBreadcrumb` | `breadcrumb/breadcrumb.types.ts` | `{ label: string; path: string }` | `appData.appBar.breadcrumb` |

## `Page`

`@/components/_app/page/page.component`

**What it does and wraps.** It wraps the whole content of a view and dispatches `setAppBarTitle(appBarTitle)`, so
the `AppBar` shows the page's title. When `appBarTitle` is `''` it dispatches nothing, and the current title stays.

**How to use it.**

| Prop            | Type        | Default | Notes                                                             |
| --------------- | ----------- | ------- | ----------------------------------------------------------------- |
| `appBarTitle`   | `string`    | `''`    | Title shown in the app bar. `''` keeps the current title.         |
| `isDataLoading` | `boolean`   | `false` | Meant to show a pre-loader while data loads. Not implemented yet. |
| `scrollable`    | `boolean`   | `false` | Not implemented yet.                                              |
| `analyticsData` | `unknown`   | —       | Not used yet.                                                     |
| `children`      | `ReactNode` | —       | The page content.                                                 |

```tsx
import type React from 'react';
import { Page } from '@/components/_app/page/page.component';

const OrderListView: React.FC = () => {
  return (
    <Page appBarTitle="Orders">
      <OrderTable />
    </Page>
  );
};
```

**When to use it.** Around the content of every main view (`{ViewName}View`): one outer `Page` per view, with the
view's `appBarTitle`. Inside it, a child `Page` wraps a full-page overlay, which advanced apps need, such as the
Google Cloud or AWS consoles. Give the child an `appBarTitle` to change the title while it shows, or leave it out to
keep the view's. See [Views and the `Page` wrapper](../feature/README.md#views-and-the-page-wrapper).

**Known gaps.**

- It dispatches `setAppBarTitle` while rendering, on every render.
- `isDataLoading` does nothing: the pre-loader is still a TODO in the code.
- `scrollable` and `analyticsData` are accepted but unused.
- The back-button behaviour (hide active modals) needs the modal manager, which doesn't exist yet.

## `Modal`

`@/components/_app/modal/modal.component`

**What it does and wraps.** It renders `children` inside a `div` while `isOpen` is `true`, and nothing otherwise.
It has no styling yet: how modals and overlays look is still `_TBD_` in [`Docs/styling`](../../styling/README.md).

**How to use it.**

| Prop       | Type         | Required | Notes                     |
| ---------- | ------------ | -------- | ------------------------- |
| `isOpen`   | `boolean`    | yes      | Show or hide the modal.   |
| `close`    | `() => void` | no       | Accepted, not called yet. |
| `children` | `ReactNode`  | yes      | The modal content.        |

```tsx
<Modal isOpen={isOpen}>
  <h2>Order 42</h2>
  <p>…</p>
</Modal>
```

**When to use it.** For any modal. Its open state belongs in the modal manager slice once it exists, never in the
opening component's `useState`. See [Modals](../component/README.md#modals) and the
[modal manager](../store-slice/README.md#modal-manager-planned).

**Known gaps.**

- `close` is never called, and the component doesn't set the overlay status (`isOverlayPresent`).
- It isn't connected to the modal manager yet.

## `SideDrawer`

`@/components/_app/side-drawer/side-drawer.component`

**What it does and wraps.** It reads `appData.sideDrawer.isOpen` and renders `children` in the drawer panel. How the
panel opens depends on the screen width (Tailwind's `lg`, 64rem, kept in `sideDrawerPushQuery` in
`side-drawer.utils.ts`):

| Screen     | Mode    | Behaviour                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ---------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lg` up    | Push    | The panel sits in the page flow (`sticky`, full viewport height) and the page column shrinks beside it. Escape doesn't close it, and focus and page scroll are left alone.                                                                                                                                                                                                                                                                                                                                           |
| Below `lg` | Overlay | The panel is `fixed` over the page, with a `bg-black/50` backdrop. Clicking the backdrop or pressing Escape closes it. `DefaultLayout` makes the page column `inert` and `aria-hidden` while the overlay is open. Opening it moves focus to the drawer's first focusable element (the panel itself when there is none); closing it gives focus back to what had it before. The page doesn't scroll while it's open: `body` gets `overflow: hidden`, and padding in place of the scrollbar so the page doesn't shift. |

The panel stays mounted while it's closed, so its width can transition: it is `w-75` open and `w-0` closed, and closed
it is `inert` and `aria-hidden`, so its content can't be focused, clicked or read by assistive tech. Don't wrap it in
`isOpen && …`: unmounting it skips the transition.

**How to use it.**

| Prop       | Type        | Required | Notes                 |
| ---------- | ----------- | -------- | --------------------- |
| `children` | `ReactNode` | no       | The drawer's content. |

Open and close it with `setSideDrawerOpen()` and `setSideDrawerClose()` from `@/store/app/app-data.slice`. `AppBar`
does this from its toggle button.

```tsx
<SideDrawer>
  <ul>{/* menu items */}</ul>
</SideDrawer>
```

**When to use it.** For content that belongs in the side drawer. `SideMenu` (`src/components/side-menu`) renders the
app's menu in it.

## `AppBarWrapper`

`@/components/_app/app-bar-wrapper/app-bar-wrapper.component`

**What it does and wraps.** It wraps the app bar's content in a `sticky` `div` (`z-30`) with a shadow, stuck to the
top of the viewport (`top-0`) for `TOP` or its bottom (`bottom-0`) for `BOTTOM`.

**How to use it.**

| Prop             | Type                      | Required | Notes          |
| ---------------- | ------------------------- | -------- | -------------- |
| `position`       | `'TOP' \| 'BOTTOM'`       | yes      | Where it sits. |
| `showBackButton` | `boolean`                 | yes      | Not used yet.  |
| `data`           | `Record<string, unknown>` | no       | Not used yet.  |
| `children`       | `ReactNode`               | no       | The bar.       |

```tsx
<AppBarWrapper position="TOP" showBackButton={true}>
  <nav>…</nav>
</AppBarWrapper>
```

`sticky` keeps it in the page flow, so it takes its own space and is only as wide as the column it's in.
`DefaultLayout` renders `AppBar` in the page column, above `main` for `TOP` and below it for `BOTTOM`, so the bar
narrows with the page when the side drawer pushes it aside and the tab order matches where it shows. `sticky bottom-0`
only works when the bar comes after the content, which is why `DefaultLayout` moves it rather than the wrapper.

**When to use it.** Only to build the app bar. `AppBar` (`src/components/app-bar`) already uses it, so views never
render it directly. They set the title through `Page`. `AppBar` passes `appData.appBar.position` as `position`, so
`setAppBarPosition` moves the bar.

**Known gaps.**

- `showBackButton` and `data` are ignored.

## `PageUnderConstruction`

`@/components/_app/page-under-construction/page-under-construction.component`

**What it does and wraps.** It renders a centred "Page Under Construction" card. It has no props and doesn't touch
the store.

**How to use it.**

Use it as a route's `Component`. As a child of a layout route it keeps the side menu and app bar. The sample
`/under-construction` route in `src/features/home/routes/home.route.tsx`, a child of the `/` route
(`DefaultLayout`), does this:

```tsx
{
  path: 'under-construction',
  Component: PageUnderConstruction,
  ErrorBoundary: RouteError,
},
```

No `Page` wraps it, so the app bar keeps the last title that was set.

**When to use it.** As the element of a route whose view isn't built yet, so the link works in the meantime.

## Other known gaps

- Only `Page` has a spec. The other `_app` components have none yet.

## Adding an `_app` component

1. **Check it's an `_app` component.** It's one when its job is to wrap or change app-level state: user, tokens,
   side drawer, modals, overlays, API calls. Anything else goes in `src/components/` (app-wide reusable or shared)
   or `features/{feature}/components/` (one feature).
2. **Create it in `src/components/_app/`**, always: `src/components/_app/{name}/{name}.component.tsx`. Types it
   shares go in `src/components/_app/{name}/{name}.types.ts`.
3. **Read app state with `useAppSelector` and change it only through slice actions** dispatched with
   `useAppDispatch` (see the [Hook guide](../hook/README.md)). If the state or action it needs doesn't exist, ask
   the user for its shape first (see the [Store slice guide](../store-slice/README.md)).
4. **Follow the [Component guide](../component/README.md)** (named export, `{Name}Props` type, spec next to it).
   An `_app` component may import other `_app` components and app-wide reusable ones, never shared or feature ones (see
   [Import direction](../component/README.md#import-direction)).
5. **Add it to the [Index](#index)** above, with a section that says what it does and wraps, how to use it and when.
