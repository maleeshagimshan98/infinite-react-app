# Fix the selected backlog items (Docs/BACKLOG.yml lines 3–11)

## Context

`Docs/BACKLOG.yml` lists known violations. The user picked nine of them. This plan fixes the ones the user marked
for fixing, logs and defers the two the user chose to leave for now, and records an agreed change to the folder
rule. Decisions from the Q&A:

| Item                                      | Decision                                                                                                                                                                                                                     |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `inf-page` / `inf-modal` / `inf-app-bar`  | Remove them.                                                                                                                                                                                                                 |
| `bottom` in `AppBarWrapper`               | Remove it.                                                                                                                                                                                                                   |
| Page dispatches while rendering           | **Deferred.** Rewrite the backlog entry with what was found: a plain `useEffect` isn't enough, because a child's effect runs before its parent's.                                                                            |
| Modal never calls `close`                 | **Deferred.** The entry stays, with the open decision added to it.                                                                                                                                                           |
| Folder renames (`src/components`, `_app`) | Rename them.                                                                                                                                                                                                                 |
| `auto-complete/` folder                   | **Change the rule rather than the code.** A parent and its children share a folder. Related components where none is the parent of the others may also share one. `auto-complete/` then follows the rule, so its entry goes. |
| `/under-construction`                     | Add it to the home feature's routes, wrapped in `DefaultLayout`.                                                                                                                                                             |
| `LogoutView`                              | Wrap its content in `Page`, with no title, like the other auth views.                                                                                                                                                        |

Not in scope: renaming `Modal.close` to `onClose` (backlog line 15), and anything else in the backlog. Nothing gets
committed unless the user asks.

## Steps

### 1. Remove the undefined classes and `bottom`

- [page.component.tsx](src/components/_app/page/page.component.tsx): render a plain `<div>`. Drop the `cn` import.
  Stop destructuring `scrollable`, which would otherwise be an unused variable. It stays in `PageProps` but does
  nothing, like `isDataLoading` and `analyticsData`.
- [modal.component.tsx](src/components/_app/modal/modal.component.tsx): `<div className="inf-modal">` becomes
  `<div>`.
- [app-bar-wrapper.component.tsx](src/components/_app/app-bar/app-bar-wrapper.component.tsx): use
  `cn('shadow-lg', { 'top-0': position === 'TOP' })`. Both `inf-app-bar` and the `bottom` key go.

### 2. Rename the folders (`git mv`, then fix the imports)

| From                           | To                                             |
| ------------------------------ | ---------------------------------------------- |
| `src/components/appbar/`       | `src/components/app-bar/`                      |
| `src/components/labels/`       | `src/components/status-label/`                 |
| `src/components/table/`        | `src/components/generic-table/`                |
| `src/components/confirm-msg/`  | `src/components/confirm-delete-modal/`         |
| `src/components/_app/app-bar/` | `src/components/_app/app-bar-wrapper/`         |
| `src/components/_app/utils/`   | `src/components/_app/page-under-construction/` |

File names inside the folders stay the same. Only two imports in `src` change:
[default.layout.tsx](src/layouts/default.layout.tsx) (`AppBar`) and `app-bar.component.tsx` (`AppBarWrapper`).

### 3. Revise the folder rule

The new wording, written once and copied where the rule is stated:

> A component's folder is named after it (`search-bar/` holds `search-bar.component.tsx`), and its child
> components and spec sit beside it. Related components where none is the parent of the others
> (`AutoCompleteContainer`, `AutoCompleteItem`) may share one folder, named after the part their names share
> (`auto-complete/`). Each file is still `{component-name}.component.tsx`, and its name starts with the folder's
> name.

Where it goes:

- [General guidelines](Docs/guides/general-guidelines/README.md), the "Component folders are named after their
  component" bullet. Also change the folder examples on line 74 from `confirm-msg` to `search-bar`.
- [Component guide](Docs/guides/component/README.md): a short note in "Pick the kind" (the Folder column) and in
  "Child components".
- [component SKILL.md](.claude/skills/component/SKILL.md), step 3 item 2. This is the copy the skill keeps of the
  rule.
- [CLAUDE.md](CLAUDE.md) line 45: "One `{component-name}/` folder each" gets the exception.
- [code-reviewer.md](.claude/agents/code-reviewer.md) line 86: "a component folder named after its component (or
  its family of related components)".

The architecture guide, the feature guide and the feature skill say "one `{component-name}/` folder each". That
is still the default, so they stay as they are.

### 4. Add the `/under-construction` route

- [home.route.tsx](src/features/home/routes/home.route.tsx): add
  `{ path: '/under-construction', element: <DefaultLayout><PageUnderConstruction /></DefaultLayout> }`, importing
  from `@/layouts/default.layout` and
  `@/components/_app/page-under-construction/page-under-construction.component`. No `Page` wraps it, so the app bar
  keeps the last title that was set.
- New `e2e/under-construction.spec.ts`, with the copyright header and in the style of `e2e/home.spec.ts`. It goes
  to `/under-construction` and expects the heading "Page Under Construction" inside `main`.

### 5. Wrap `LogoutView` in `Page`

[logout.view.tsx](src/features/auth/views/logout.view.tsx): wrap the `ToastContainer` and its text in `<Page>`,
imported from `@/components/_app/page/page.component`. It has no `appBarTitle`, like `LoginView` and the other
auth views.

### 6. Update the docs that name changed paths or behaviour

- [App components guide](Docs/guides/app-components/README.md):
  - In the index, the `AppBarWrapper` and `PageUnderConstruction` paths.
  - In the sections, the import paths, and `src/components/appbar` becomes `src/components/app-bar`.
  - `Page`: drop the `inf-page` sentences, and the `scrollable` row says "Not implemented yet".
  - `Modal`: no `div.inf-modal`.
  - `AppBarWrapper`: no `div.inf-app-bar`, and remove the `bottom` known gap. Say instead that `BOTTOM` adds no
    class yet.
  - Remove the `inf-*` bullet under "Other known gaps".
  - The `PageUnderConstruction` example shows the real `/under-construction` route.
- [Component guide](Docs/guides/component/README.md):
  - In the Existing components table, the `StatusLabel`, `GenericTable`, `ConfirmDeleteModal` and `AppBar` paths.
  - The `ConfirmDeleteModal` import in the spec example.
  - Drop "folder names" from the "don't follow this guide yet" note.
- [Feature guide](Docs/guides/feature/README.md) line 316, and
  [component examples.md](.claude/skills/component/examples.md) lines 88 and 334: the import paths.
- Leave the `Docs/plans/*.md` files alone: they record past work. The `inf-modal` example in
  `Docs/rules/eslint/README.md` also stays, because it illustrates what the lint rule catches.

### 7. Update `Docs/BACKLOG.yml`

- Remove lines 3, 4, 7, 8, 9, 10 and 11.
- Rewrite line 5 (Page) without `': '`, or quote it. Say that Page dispatches `setAppBarTitle` while it renders.
  Moving the dispatch into a `useEffect` isn't enough, because a child's effect runs before its parent's: when a
  view and a child Page mount together, the view's title wins, and the view's title doesn't come back when the
  child closes. A fix needs Page to know how deeply it's nested. For example, the outermost Page could track the
  titled Pages under it and show the deepest one's title. Note that it was deferred on 2026-12-21.
- Line 6 (Modal): add the open decision. What should call `close` isn't settled (the Escape key, a backdrop click
  or a close button), and how modals and overlays look is `_TBD_` in `Docs/styling`.
- Line 21: replace the old folder paths with the new ones.
- Tooling gaps: the `tsc` error is now at `src/components/generic-table/…`. Lint errors drop from 7 to 4: remove
  the three `inf-*` lines, and `appbar/` becomes `app-bar/`.

### 8. Save the plan

Copy this plan to `Docs/plans/backlog-fixes.md`, as was done for earlier plans.

## Verification

1. `npm run lint` shows only the 4 remaining known errors (`text-white-400`/`hover:text-white-800`, `max-w-l`,
   `shadow-lg"`).
2. `npx tsc -p tsconfig.json` shows only the known `generic-table.component.tsx:45` error, at its new path.
3. `npm test` passes. The `Page` spec is unchanged, and Page's behaviour is unchanged too.
4. `npm run test:e2e:types` is clean, and `npm run test:e2e` passes for `home.spec.ts` and the new
   `under-construction.spec.ts`.
5. A grep for `components/(appbar|labels|table|confirm-msg)/|_app/(app-bar|utils)/|inf-(page|modal|app-bar)`
   outside `Docs/plans` and `node_modules` finds only the ESLint doc's `inf-modal` example.
6. `npx prettier --check` on every changed file, `BACKLOG.yml` included.
7. In `npm run dev`: `/under-construction` shows the card with the side menu and app bar, and `/auth/logout` still
   renders its toast and text.

## Changes made while implementing

- The Component guide's rule went into a new "Folders" subsection under "Pick the kind", not into the Folder
  column. "Child components" and "Before writing a component" (item 2) link to it.
- The `AppBarWrapper` known gaps now also say that `top-0` has no effect, because the wrapper isn't positioned.
- While this work was in progress, the user added a backlog entry about a `schema` folder for each feature. It was
  kept as it is.
- `Docs/BACKLOG.yml` is in `.gitignore`, so its changes don't show in `git status`.
- Results: lint shows the 4 known errors; `tsc` shows the 1 known error at its new path; `npm test` passes 19 of 19;
  `npm run test:e2e` passes 2 of 2 (`home`, `under-construction`); `test:e2e:types` is clean.
