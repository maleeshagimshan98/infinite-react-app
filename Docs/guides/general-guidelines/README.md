# General guidelines

Applies to all code. The tooling rules in [Docs/rules](../../rules/README.md) come first; this guide covers what
tooling can't check.

## Coding conventions

- **Copyright header.** Every source and config file starts with exactly this block:

  ```ts
  /**
   * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
   */
  ```

  The one exception is a generated file that must not be edited: `public/mockServiceWorker.js` (see the
  [Mock server guide](../mock-server/README.md)).

- **TypeScript only.** Never use `any`. Use `unknown` and narrow it, a generic, or a real type.
- **Components are named exports.** No `export default` for components (see [Component guide](../component/README.md)).
  Other modules may keep a default export. A store slice default-exports its reducer.
- **Imports** use the `@/` alias and `import type`. See [Import rules](../../rules/imports/README.md).
- **Return types** on every function except ones typed by their variable (`const X: React.FC = () => …`).
- **No `console`** in finished code.
- **Formatting** is Prettier's job. Don't hand-format.

## Naming conventions

| What                                      | Convention             | Example                     |
| ----------------------------------------- | ---------------------- | --------------------------- |
| Classes, components, types, interfaces    | PascalCase             | `GenericTable`, `PageProps` |
| Props, variables, functions               | camelCase              | `isDataLoading`             |
| Component props (`type`, not `interface`) | `{ComponentName}Props` | `type PageProps = { … }`    |
| Store state interfaces                    | `I{PropertyName}State` | `IAppBarState`              |
| Context value (`type`, not `interface`)   | `{Name}ContextValue`   | `ThemeContextValue`         |
| Hooks (React requirement)                 | `use{HookName}`        | `useAppDispatch`            |

### Component names

Common React conventions, adopted here:

| Component            | Name                                | Example                       |
| -------------------- | ----------------------------------- | ----------------------------- |
| Any component        | PascalCase noun for what it renders | `SearchBar`, `StatusLabel`    |
| View (page)          | `{ViewName}View`                    | `HomeView`, `LoginView`       |
| Layout               | `{Name}Layout`                      | `DefaultLayout`, `AuthLayout` |
| Provider / context   | `{Name}Provider` / `{Name}Context`  | `AppProvider`, `AppContext`   |
| Child of a component | Parent name + part                  | `SideMenu` → `SideMenuItem`   |

- React requires component names to start with a capital letter.
- The name is the PascalCase form of its file name: `search-bar.component.tsx` exports `SearchBar`.
- Qualify generic words: `AutoCompleteContainer`, not `Container`.
- Event handler props are `on{Event}` (`onSearch`, `onRowClick`). The functions that handle them are
  `handle{Event}` (`handleSearch`). These are React's own conventions.

### Store action names

Actions are the `reducers` keys in `createSlice`. Name them in **camelCase, verb first, imperative**:

| Intent                | Pattern                                          | Example                                               |
| --------------------- | ------------------------------------------------ | ----------------------------------------------------- |
| Replace a value       | `set{Property}`                                  | `setAppBarTitle`                                      |
| Add / remove an item  | `add{Thing}` / `remove{Thing}`                   | `addModal`, `removeModal`                             |
| Toggle a UI state     | `open{Thing}` / `close{Thing}` / `toggle{Thing}` | `openModal`, `closeModal`                             |
| Back to initial state | `reset{Thing}`                                   | `resetAppBar`                                         |
| Async (thunk)         | `fetch{Thing}`, `save{Thing}`, …                 | `fetchUser` (`createAsyncThunk('user/fetchUser', …)`) |

- `createSlice` builds the action type as `{sliceName}/{actionName}` (`appdata/setAppBarTitle`). Never write
  action type strings by hand, except the `{sliceName}/{actionName}` prefix of `createAsyncThunk`.
- Prefer one meaningful action over several setters dispatched together.

> The Redux style guide recommends past-tense event names (`modalOpened`) over setters. This project uses
> verb-first names because the existing slice and the modal manager spec already do.

### File and folder names

**Folders are kebab-case:** `side-menu`, `auto-complete`, `search-bar`. The one exception is the underscore
prefix of `components/_app`, which marks app-level components.

**Files are kebab-case with a type suffix**, except hooks:

| File               | Pattern                          | Example                                                  |
| ------------------ | -------------------------------- | -------------------------------------------------------- |
| Component          | `{component-name}.component.tsx` | `button.component.tsx`                                   |
| View (page)        | `{view-name}.view.tsx`           | `login.view.tsx`                                         |
| Hook               | `use{HookName}.ts`               | `useClickAway.ts`                                        |
| Layout             | `{layout-name}.layout.tsx`       | `default.layout.tsx`                                     |
| Store slice        | `{store-name}.slice.ts`          | `app-data.slice.ts`                                      |
| Route              | `{route-name}.route.tsx`         | `home.route.tsx`                                         |
| API service        | `{service-name}.service.ts`      | `user.service.ts`                                        |
| Mock API handlers  | `{service-name}.handlers.ts`     | `order.handlers.ts` (beside `order.service.ts`)          |
| Mock API data      | `{service-name}.fixtures.ts`     | `order.fixtures.ts` (beside `order.service.ts`)          |
| Feature types      | `{name}.model.ts`                | `user.model.ts` (in `features/{feature}/types/`)         |
| Shared types       | `{name}.types.ts`                | `breadcrumb.types.ts`                                    |
| Utilities          | `{name}.utils.ts`                | `order-filter.utils.ts` (in `features/{feature}/utils/`) |
| Error class        | `{name}.error.ts`                | `http.error.ts` (in `src/app/errors/`)                   |
| Provider context   | `{provider}.context.ts`          | `app.context.ts`                                         |
| Provider component | `{provider}.provider.tsx`        | `app.provider.tsx`                                       |
| Provider hook      | `use{Provider}.ts`               | `useApp.ts`                                              |
| Spec (test)        | `{source-file-name}.spec.ts(x)`  | `button.component.spec.tsx`, `useClickAway.spec.ts`      |

- **Hook files are named after the hook** (`use{HookName}.ts`, matching the exported hook). They are the only
  files that aren't kebab-case. Provider hooks follow the same rule and live next to their provider
  (`src/providers/{provider}/use{Provider}.ts`). See [Provider hooks](../hook/README.md#provider-hooks) for how to
  write and use them.
- **Component folders are named after their component:** `search-bar/` holds `search-bar.component.tsx`, with its
  child components and spec beside it. Related components where none is the parent of the others
  (`AutoCompleteContainer`, `AutoCompleteItem`) may share one folder, named after the part their names share
  (`auto-complete/`). Each file still starts with the folder's name. See the
  [Component guide](../component/README.md#folders).
- **Provider components render JSX**, so they use `.tsx`.
- **API services** live in `features/{feature}/api/`, and call the API through `httpClient`
  (`src/app/http/http-client.ts`).
- **Error classes** extend `InfiniteReactAppError` (`src/app/errors/infinite-react-app.error.ts`), one class per
  `{name}.error.ts` file. App-wide ones live in `src/app/errors/`, a feature's own in `features/{feature}/api/errors/`.
- **`src/app/`** holds app-level code that isn't UI (error classes, the HTTP client). A file there that no suffix
  in the table fits is plain kebab-case: `http-client.ts`.
- **Mock API files:** a service's handlers and fixtures sit beside it (`order.handlers.ts`, `order.fixtures.ts`). The
  files in `src/mocks/` that merge and serve them have plain kebab-case names (`handlers.ts`, `browser.ts`). See the
  [Mock server guide](../mock-server/README.md).
- **Views** live in `features/{feature}/views/`. The file is the kebab-cased view name: `LoginView` →
  `login.view.tsx`.
- **Specs** sit next to the file they test. Shared test helpers live in `src/test/` with plain kebab-case names
  (`test-utils.tsx`, `msw/server.ts`). See the [Testing guide](../testing/README.md).
- **Types:** a feature's domain types go in `features/{feature}/types/{name}.model.ts`. Types shared outside a
  feature go in `{name}.types.ts` next to the code that owns them (`components/_app/breadcrumb/breadcrumb.types.ts`).

## When to ask the user

Stop and ask before going further when:

- two naming rules conflict, or the rule you need is marked TBD;
- a store slice needs state whose shape the user hasn't defined (the user defines state shapes);
- the work needs a config change or a rule disabled (`eslint-disable`, `@ts-ignore`, …);
- the app's [styling decisions](../../styling/README.md) have only a placeholder for the decision you need;
- the work would rename or move existing files beyond what was asked.
