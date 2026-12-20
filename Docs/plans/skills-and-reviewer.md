# Plan: component, hook, store-slice and feature skills, plus a code-reviewer agent

## Context

`Docs/TODO.yml` (lines 279–296) asks for:

- four skills, **component**, **hook**, **store** and **feature**, that sit beside the guides and don't refer to
  them. The component skill must cover the component types ("display only" and "with logic"), how each one is
  created, and the inputs and permissions to get from the user before writing one;
- a **code-reviewer subagent** that checks two things: that code follows the rules and guides, and that it does what
  the user asked.

What exists today: the guides (`Docs/guides/{component,hook,store-slice,feature}`) already hold every rule and every
"confirm with the user" checklist. `.claude/` holds only `settings.local.json`: no skills and no agents. `.claude/`
isn't git-ignored, so the new files get committed with the repo. The repo has no commits yet, so the reviewer can't
use `git diff` to find what changed.

Format, checked with Context7 (code.claude.com docs):

- **Skill:** `.claude/skills/{name}/SKILL.md`. Its frontmatter has `name`, `description`, `when_to_use` (the two
  together are capped at 1,536 characters) and `argument-hint`. `$ARGUMENTS` in the body receives the user's text.
  Supporting files sit beside `SKILL.md` and load only when the skill needs them. Keep `SKILL.md` under 500 lines.
- **Subagent:** `.claude/agents/{name}.md`. Its frontmatter has `name`, `description` and `tools` (a comma list),
  and the Markdown body becomes its system prompt.

**Docs and config only: no `src/` changes.**

## Decisions from the user

| Topic              | Decision                                                                                                                                                                                                                                                                                       |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Skill scope        | **Any location.** `component`, `hook` and `store-slice` each handle their unit wherever it lives, in `src/` or in `features/{feature}/`. `feature` designs the feature, writes its views and routes, and hands each component, hook and slice to its unit skill. Each rule lives in one skill. |
| Reviewer use       | **Only when asked.** CLAUDE.md lists the agent but doesn't require it.                                                                                                                                                                                                                         |
| Skill ↔ guide sync | **Update together.** Each skill carries its own copy of the rules it uses. CLAUDE.md lists which guide each skill mirrors and says a change to one updates the other in the same change. The reviewer flags it when only one side changed.                                                     |
| Style decisions    | **Move Style guide Part B out of the guides, into `Docs/styling/`** ("stylling" in the answer, read as `styling`, kebab-case like the other folders). The Style guide and the component skill both read it as data.                                                                            |
| Reviewer powers    | Default: **report only.** It may read and run checks that don't write files (lint, tsc, tests, `prettier --check`). It never edits.                                                                                                                                                            |

How skills and docs connect:

- Skills never link to `Docs/guides/**` or `Docs/rules/**`, and guides never mention skills.
- Skills may read data files: `Docs/styling/README.md`, `Docs/BACKLOG.yaml`, `Docs/TODO.yml` and `Docs/plans/`.
- Skills may name other skills (the feature skill hands units to the others).
- `CLAUDE.md` is the only file that names both skills and guides. It isn't a guide.

**Files are changing under us.** Another session rewrote the Style guide and moved the tooling gaps into
`BACKLOG.yaml` while this plan was being written. Re-read each file just before editing it.

## 1. Move the app's visual decisions to `Docs/styling/README.md`

- **New `Docs/styling/README.md`:**
  - H1 "Styling decisions" and the **Status** line, moved from the Style guide;
  - one paragraph: "This app's visual choices. The user makes them. Every `_TBD_` is undecided: ask the user. They
    are filled in by the interview in the Style guide (Part C)." Linking to the guide from here is fine, because
    this file isn't a skill;
  - Part B's tables moved word for word: Design system, Colour and themes, Typography, Shape and elevation, Spacing
    and layout, Components, Icons, Motion, Custom CSS, Accessibility, Text.
- **`Docs/guides/style/README.md`:**
  - Keep the "Part B: App decisions" heading, so its anchor and the "Part B picks…" sentences still work. Its body
    becomes two lines: the decisions live in `Docs/styling/README.md`, a data file kept outside the guides so that
    any tool can read it.
  - Remove the Status line (it moved).
  - Part C steps 4 and 5: "the filled-in tables for `Docs/styling/README.md`" and "writes them there and sets its
    Status line".
- **Repoint the references** to Part B or "the Style guide's decisions":
  - `Docs/guides/component/README.md`, lines 147–149 and 381–382;
  - `Docs/guides/feature/README.md:134`;
  - `Docs/guides/general-guidelines/README.md:118`;
  - `Docs/guides/getting-started/README.md`, lines 46–59, plus a "Where things are" bullet for the decisions file;
  - `Docs/rules/eslint/README.md:87` (custom classes: that's the "Custom CSS" table);
  - `README.md`, lines 9–13.

  In each one, decisions point to `Docs/styling/README.md`, and Part A's consistency rules stay linked to the
  Style guide.

- `Docs/plans/style-guide.md` stays as it is: it's a record.

## 2. Skills: `.claude/skills/{component,hook,store-slice,feature}/`

Names match their guides (`component` ↔ Component guide, and so on), which makes the sync rule easy to follow. Each
skill is auto-invocable and also a slash command (`/component`, `/hook`, `/store-slice`, `/feature`).

**Every `SKILL.md` has the same sections:**

1. **Look first.** List the folders where one may already exist, and grep for similar names. Prefer reusing or
   extending (a new prop or variant) over writing a new one. Don't copy the guides' "Existing components" table: it
   would go stale.
2. **Decide** the kind and location, using a decision list plus a table.
3. **Ask the user**, the TODO's "inputs and permissions". Use one `AskUserQuestion` round where possible, with the
   recommended answer first. Skip what the request already answers, and say what was taken from it.
   - _Inputs_ are listed per skill below.
   - _Permissions_ (always ask): moving or renaming existing files, changing code other files use (list the
     callers), any new state shape or action, a TBD rule, a `_TBD_` styling decision, a new dependency, a config
     change, disabling a rule.
4. **Write**, following the rules copied from the guide, with templates in `examples.md`.
5. **Spec**: where it goes, which render helper, which queries, MSW for HTTP.
6. **Check**: `npm run lint`, `npx tsc -p tsconfig.json`, `npm test`. Nothing new beyond the gaps listed in
   `Docs/BACKLOG.yaml`, and new gaps found elsewhere get logged there.
7. **Done when**: a checklist.

**`examples.md`** holds compiling templates that include the copyright header (they get copied into real files),
reusing the guides' illustrations (`EmptyState`, `SideDrawerToggle`, `orders`, `Theme`) so that guide and skill
stay easy to compare.

### 2a. `component` (source: Component guide, App components guide's "Adding an `_app` component", Style Part A, Testing)

- Frontmatter:
  - `description`: write or change a component of any kind, plus its spec;
  - `when_to_use`: add, build, split out, move or restyle a UI part. A whole page or route goes to `feature`;
  - `argument-hint: [what the component does]`.
- **Component types.** The TODO's terms map onto the guide's kinds:

  | TODO term    | Kind                    |
  | ------------ | ----------------------- |
  | display only | app-wide reusable       |
  | with logic   | shared, `_app`, feature |
  | (either)     | child                   |

  For each kind: its folder, what it may use, what it must not, and the decision order (`_app` → feature →
  `src/components`, reusable vs shared → child). It also covers the import-direction table and the rule that `_app`
  components always live in `src/components/_app/`.

- **Inputs:**
  1. kind and folder (a recommendation, with the reason);
  2. PascalCase name and `{component-name}/{component-name}.component.tsx`;
  3. props: names, types, which are optional, defaults, `on{Event}` handlers, `children` and slots;
  4. state: owns any, reads or changes the store, which actions (missing ones go to `store-slice`);
  5. visual decisions: read `Docs/styling/README.md`, and ask about each `_TBD_` row it needs;
  6. a modal: the modal manager isn't confirmed, so always ask.
- **Rules:**
  - file rules: header, `React.FC`, named export, `type {Name}Props`, `@/` imports, `import type`, no `any`,
    `handle{Event}`, defaults in destructuring;
  - per-kind rules;
  - styling rules (Part A): tokens only, the not-allowed and allowed lists, variants as props on reusable
    components, `cn`, no `dark:` overrides, every class must exist (`@utility` for custom classes), one icon
    library.
- **Spec:** `render` + `vi.fn()` for reusable components, `renderWithProviders` + `preloadedState` for anything that
  touches the store or router, real providers rather than mocked hooks, `getByRole` first, `user-event`, never
  `fireEvent`.
- **`examples.md`:** reusable (`EmptyState`), shared (`SideDrawerToggle`), feature (`UserProfileCard`), child
  (`OrderTableRow`), an `_app` skeleton, and both spec styles.

### 2b. `hook` (source: Hook guide, Architecture's "Where state lives", Testing)

- `when_to_use`: a custom hook, shared stateful logic, a context or provider, a hook that reads the store, or
  localStorage, battery or click-outside behaviour.
- **Look first:** the global-hooks table (`useAppSelector`, `useAppDispatch`, `useLocalStorage`, `useBattery`,
  `useClickAway`) with the key usage notes. Check `node_modules/@uidotdev/usehooks/index.d.ts` before writing one.
  Import library hooks from the package, never wrapped.
- **Decide:** the where-hooks-live table (`src/hooks` only when more than one feature uses it), and context vs slice
  vs `useState` (the where-state-lives table).
- **Inputs:**
  - the name and location;
  - its arguments and return type;
  - the state it reads or writes;
  - for a provider: the fields of the `{Name}ContextValue` (that's state, so the user confirms it), and whether it's
    app-wide (in `AppProvider`) or scoped to a feature (wrapped in the view around the sections that share it).
- **Permissions:** adding to `AppProvider`, and moving a feature hook to `src/hooks`.
- **Rules:**
  - `use{HookName}.ts`, a named export, an explicit return type;
  - the rules of hooks, and the typed Redux hooks only;
  - one value per `useAppSelector` call, and never dispatching while rendering;
  - components never call `useContext` directly;
  - the three provider files: `null` default, a hook that throws, the React 19 `<Ctx value>` form, re-export from
    `src/providers/index.ts`, and imports by file path inside `src/providers`.
- **Spec:** `renderHook` + `act`, a `Provider store={setupStore()}` wrapper, a check that the provider hook throws
  outside its provider, and a hook used by one component tested through that component.
- **`examples.md`:** a store-reading hook with its spec, the three `Theme` provider files with a spec, `AppProvider`
  nesting, and the `index.ts` re-export.

### 2c. `store-slice` (source: Store slice guide, Feature guide's "Server data", Testing)

- `when_to_use`: store or share data, add an action, load server data into the store, track loading or error
  status, or change app-wide state (app bar, side drawer, overlay, user, modals).
- **Look first:** `src/store/store.ts` (`rootReducer`), and the `appData` state and actions tables, copied. The
  planned `user` and modal-manager slices aren't confirmed, so ask.
- **Decide:** whether it belongs in the store at all. Derived data, one-off requests and one-component state don't.
  Then: app-wide (`src/store/{slice}/`) or feature (`features/{feature}/store/`).
- **Inputs, never invented:**
  - the slice;
  - every field's name, type and initial value, `status` and `error` included. A draft built from the user's own
    words may be offered as an option, but nothing is written until the user confirms every field;
  - an action table (name, payload, what it changes, logic);
  - the thunks and the service methods they call.
- **Permissions:** changing a field or action that existing code uses (list the callers), and where the current
  user lives (`appData.user` vs the planned `user` slice).
- **Rules:**
  - `{store-name}.slice.ts`, with `interface I{PropertyName}State` (state uses `interface`, props use `type`);
  - verb-first camelCase actions;
  - pure reducers that "mutate" the draft;
  - a default-exported reducer and named action exports;
  - no hand-written action types except the thunk prefix `{sliceName}/{actionName}`;
  - `extraReducers` with `builder.addCase` for `pending`, `fulfilled` and `rejected`, plus `rejectWithValue` and
    `condition`;
  - registration in `rootReducer`.
- **Spec:**
  - the reducer as a plain function;
  - `preloadedState` built from the reducer;
  - the thunk's lifecycle action creators;
  - the whole thunk on `setupStore()` with an MSW `server.use` handler.
- **`examples.md`:** a slice with reducers, the `orders` slice with thunks, the registration, and both spec styles.

### 2d. `feature` (source: Feature guide, Architecture)

- Files: `SKILL.md`, `design-template.md` (the `Docs/plans/{feature}.md` template, copied), and `examples.md`.
- `when_to_use`: a new feature, page, view, route or domain area, or a change across several layers of one
  feature.
- **Steps:**
  1. **Design, no code.** Read `src/features/*`, `src/routes/routes.tsx`, `src/store/store.ts` and
     `src/components`, then write `Docs/plans/{feature}.md` from the template.
  2. **Confirm** (the TODO's "get user inputs/verify the design"): the name and description, the pages (view, route,
     `Page` title), the sections and their components (new or reused), the slices (needed? shape and actions come
     from the user), the hooks, contexts and providers, the visual decisions (`Docs/styling`), and the E2E flow.
     Also ask about the open TBDs: the layout (each view wraps itself in `DefaultLayout` today), the API layer
     (`api/base`, `api/errors`), the modal manager, and moving another feature's component to `src/components`.
  3. **Build in this order:**
     - the folder tree, with a `.gitkeep` in each empty folder;
     - types (`{name}.model.ts`), then the service, then the slice (**use the `store-slice` skill**), then utils,
       hooks and contexts (**`hook`**), then components bottom-up (**`component`**);
     - the view: sections in `<section aria-label>` or a plain `<div>`, wrapped in `Page`, exported from
       `views/index.ts`;
     - the route: `{route-name}.route.tsx`, exported from `routes/index.ts` and spread into `src/routes/routes.tsx`.
  4. **Rules:**
     - the anatomy table (what each layer does, and what it never does);
     - when state changes (the triggers table);
     - never change state while rendering, keep reducers pure, store what you're given and derive the rest, and
       let `src/components` report through `on{Event}` only;
     - server data goes through thunks, and only a one-off request may call the service directly.
  5. **Tests:** the per-layer table, plus one Playwright test for the main flow.
  6. **Check**, then add "Changes made while implementing" to the plan file.
- **`examples.md`:** `order.model.ts`, `order-filter.utils.ts`, the `OrderListView` view, the route plus both
  `index.ts` files, and an E2E spec.

## 3. Agent: `.claude/agents/code-reviewer.md`

```yaml
name: code-reviewer
description: Reviews changes in this repo against CLAUDE.md, Docs/rules and Docs/guides, and against what the user
  asked for. Report only: it never edits files. Use only when the user asks for a review. Pass the user's request
  word for word, the plan file if there is one, and the changed files.
tools: Read, Grep, Glob, Bash
```

No `model` line, so it uses the default. The system prompt covers:

- **Inputs:** the request, the plan path and the changed files.
  - With no file list, it uses `git status --porcelain` plus `git diff --name-only HEAD` when the repo has commits.
  - With no commits, it stops and reports that it needs the list.
- **Step 1, did it do what was asked?**
  - Turn the request, and the plan's decision table if there is one, into a list of requirements.
  - Give each one a status (met, partly, not met) with `file:line` evidence.
  - Flag anything that wasn't asked for: file moves or renames, config changes, disabled rules, invented state
    shapes, a `_TBD_` decided without the user.
- **Step 2, tooling:**
  - Run `npm run lint`, `npx tsc -p tsconfig.json`, `npm test`, and `npx prettier --check` on the changed files.
  - Report only errors that aren't already listed under "Tooling gaps" in `Docs/BACKLOG.yaml`.
  - Never run commands that write: `format`, `lint:fix`, `build`, `npm install`, or any git write.
- **Step 3, guides by hand.** A routing table says which docs to read for each changed file:

  | Changed file                        | Read                                                                                   |
  | ----------------------------------- | -------------------------------------------------------------------------------------- |
  | `*.component.tsx`                   | Component guide (App components guide for `_app/`), Style guide Part A, `Docs/styling` |
  | `*.view.tsx`, routes, `features/**` | Feature guide                                                                          |
  | `use*.ts`, `providers/**`           | Hook guide                                                                             |
  | `*.slice.ts`                        | Store slice guide                                                                      |
  | specs, `e2e/`                       | Testing guide                                                                          |
  | every file                          | General guidelines, Architecture, CLAUDE.md                                            |

  It also carries a checklist of the rules most often broken: header, named export, `type` props, `any`, `@/`
  imports, `import type`, return types, file and folder names, import direction, a reusable component with
  state, dispatching while rendering, one value per selector, direct `useContext`, `I{X}State`, tokens only, the
  spec next to its file, the render helper, `getByRole`, no `fireEvent`, MSW instead of axios mocks.

- **Step 4, sync check.** When a guide, `Docs/styling` or a skill changed, check that its partner from CLAUDE.md's
  sync table changed too.
- **Known violations** listed in `Docs/BACKLOG.yaml` or `Docs/TODO.yml` aren't findings, unless the change copies
  them or makes them worse.
- **Output:**
  - a verdict (Ready or Needs changes);
  - a requirements table;
  - findings, most severe first, each as `[blocker|major|minor] path:line`, the rule (with the doc and anchor it
    comes from), and the fix;
  - the check results;
  - what wasn't checked.
- **Limits:** cite a doc for every finding, invent no rules, and treat TBD as "ask the user", not as a violation.

## 4. CLAUDE.md, indexes, TODO

- **`CLAUDE.md`:**
  - Add a section, "Skills and agents (`.claude/`)", with:
    - a table of `/component`, `/hook`, `/store-slice`, `/feature` and the `code-reviewer` agent, saying the agent
      runs only when the user asks;
    - a **sync table** of each skill and the docs it mirrors:
      - `component`: Component, App components (adding one), Style Part A, Testing;
      - `hook`: Hook, Architecture's "Where state lives", Testing;
      - `store-slice`: Store slice, Testing;
      - `feature`: Feature, Architecture;
      - the General guidelines' naming rules: every skill.
    - The rule: skills and guides don't link to each other, and when one changes, its partner changes in the same
      change.
  - Style row: "Styling rules and design-system setup". Add a line saying the app's decisions are in
    `Docs/styling/README.md`.
  - "When to ask the user": "when `Docs/styling` has no answer" (it said "the style guide").
  - **Stale pointer, fix:** tooling gaps now live in `Docs/BACKLOG.yaml`, not `TODO.yml`. Update CLAUDE.md line 67,
    `Docs/rules/README.md:21` and `Docs/guides/getting-started/README.md`, lines 42 and 63. The reviewer depends on
    these being right.
- **`Docs/guides/README.md`:** no mention of skills (the no-reference rule).
- **`Docs/TODO.yml`:** add `- OK` to the items on lines 279 and 294, as the finished guides have.
- Save this plan as **`Docs/plans/skills-and-reviewer.md`**, and add "Changes made while implementing" at the end.

## Verification

1. **Frontmatter:** a node script in the scratchpad checks each `SKILL.md` and `code-reviewer.md`:
   - the frontmatter parses;
   - `name` matches the folder or file name;
   - `description` plus `when_to_use` stays at or under 1,536 characters;
   - each `SKILL.md` is under 500 lines;
   - the agent's `tools` entries are real tool names.
2. **No cross-references:**
   - `grep -r "Docs/guides\|Docs/rules" .claude/skills` finds nothing;
   - `grep -ri "skill\|\.claude" Docs/guides` finds nothing new.
3. **Facts match the code:** grep that every path, hook, action, state field, prop and helper the skills name
   exists in `src/` (for example `setupStore`, `renderWithProviders`, `setSideDrawerOpen`, `AppProvider`,
   `@/test/msw/server`).
4. **Templates compile:** copy every code block from the `examples.md` files into temporary files under `src/`,
   back up `store.ts` and register the example reducer, then run `npx tsc -p tsconfig.json`, `npm run lint` and
   `npm test`.
   - Expect nothing beyond the gaps in `BACKLOG.yaml`.
   - Afterwards, delete the files by name, restore `store.ts` and compare it byte for byte, then list `src/`.
5. **Docs:**
   - `npx prettier --write`, then `--check`, on the changed `.md` files and `CLAUDE.md`. `BACKLOG.yaml` is left
     out: it was already invalid YAML.
   - A link script checks every relative link and `#anchor` in the changed files, and checks that nothing links to
     Part B's old content.
6. **Skills load:** the `/` menu lists the four skills. If a skill doesn't show without a restart, ask the user to
   start a new session and check there.
7. **Reviewer smoke test, run once as part of this work:**
   - Write a deliberately broken `src/components/zz-review-probe/zz-review-probe.component.tsx`: no header, a
     relative import, `any`, a default export, `interface` props, `useState` in a display-only component,
     `bg-blue-600`, and no spec.
   - Run `code-reviewer` with the request "add a display-only badge component" and that file. Expect each
     violation to be flagged, with `file:line` and a cited doc.
   - Run it again on a clean copy of the `EmptyState` template. Expect "Ready".
   - Delete the probe files and list `src/`.

## Changes made while implementing

- **More stale "tooling gaps in `TODO.yml`" pointers.** Besides the ones planned, `Docs/rules/tsconfig/README.md`
  ("Known gaps") pointed there too. It now points to `Docs/BACKLOG.yaml`.
- **`Docs/guides/README.md`:** its Style row now matches CLAUDE.md's and links `Docs/styling`. It still says nothing
  about skills.
- **`Docs/rules/eslint/README.md`** points custom-class questions at the "Custom CSS" table
  (`Docs/styling/README.md#custom-css`).
- **Doc indexes, without links.** Skills can't link to guides, but adding a component, hook or app-wide action
  should update the docs' index of it. Each skill says to grep `Docs` for a known name (`StatusLabel`,
  `PageUnderConstruction`, `useClickAway`, `setOverlayStatusFalse`) to find that table, and add a row.
- **Extra templates:**
  - the component skill has a feature component that reads and changes state (`OrderTable`, without the filter
    context) with its MSW spec, so the store-slice templates have a caller;
  - its `_app` template is an `Overlay` backdrop on the real `appData.isOverlayPresent` state;
  - the feature skill has a `filterOrders` spec, both `index.ts` files and an E2E spec.
- **The service template is signatures only**, because the API layer is TBD. Verification used a temporary axios
  stub.
- **`Page` changed while this work ran** (another session): an empty `appBarTitle` now keeps the current title, and
  a child `Page` wraps a full-page overlay. The feature skill says the same as the updated Feature guide.
- **CLAUDE.md sync table:** `store-slice` also mirrors the Feature guide's "Server data" and Architecture's "Where
  state lives", because it copies both.
- **Verification results:**
  - Frontmatter: all four skills and the agent parse; `name` matches the folder; description plus `when_to_use` is
    483–542 characters; each `SKILL.md` is 174–254 lines; the agent's tools are `Read, Grep, Glob, Bash`.
  - No skill mentions `Docs/guides`, `Docs/rules` or a guide, and no guide or rule doc mentions skills or `.claude`.
  - Every real `@/` path and identifier the skills name exists in `src/`.
  - Templates: 28 template files plus 4 stubs (service, filter provider, summary, filters) were written under
    `src/` and `e2e/`, with the reducer and the `Theme` exports registered temporarily. `tsc` showed only the
    known `generic-table` error, lint only the 7 known class errors, `test:e2e:types` was clean, all 33 tests
    passed, and Prettier was clean on the files as written. Afterwards the files and their 19 new folders were
    deleted by name, and `store.ts` and `providers/index.ts` were restored and compared byte for byte.
  - Prettier is clean on every changed `.md` file, and 205 relative links and anchors resolve.
  - **The agent can't load in the session that created `.claude/agents/`.** `code-reviewer` wasn't found as an agent
    type, because the folder didn't exist when the session started. The smoke test ran a general-purpose agent
    told to follow `code-reviewer.md` as its prompt, read-only. Loading the real agent (and the skills in the `/`
    menu) needs a new session.
  - **Reviewer smoke test, broken probe** ("add a display-only badge component"): verdict "Needs changes". It
    flagged every planted violation (missing header, relative import, `any`, default export, `interface` props,
    `useState` in a display-only component, `bg-blue-600` plus a `_TBD_` styling decision, no spec), the unmet
    requirements (not display-only, not named as a badge), and only the new lint/tsc errors. Each finding had
    `file:line` and a doc citation.
  - **Reviewer smoke test, clean `EmptyState`:** verdict "Ready", with two minor findings, both fixed:
    - the template test "leaves the message out" could never fail. It now asserts
      `queryByRole('paragraph')` is absent; it passes on the template and fails when the `<p>` always renders;
    - the skills said to add new components, hooks and app-wide actions to the docs' indexes, but the guides
      didn't. The Component guide (Existing components), Hook guide ("Writing a new hook", step 6) and Store slice
      guide (Rules) now say so too. The hook skill's sentence was narrowed to app-wide hooks, matching the Global
      hooks table.
  - **Newly found gap, logged:** no lint rule enforces the `@/` alias (the probe's relative import passed lint).
- **`Docs/BACKLOG.yaml` became `Docs/BACKLOG.yml` while this work ran** (another session, which also rewrote
  `.gitignore` to ignore `Docs/TODO.yml` and `Docs/BACKLOG.yml`, and made the backlog a YAML list). Every live
  reference (skills, agent, CLAUDE.md, guides, rules docs) now says `BACKLOG.yml`; the records in `Docs/plans/`,
  this one included, keep the old name. The new gap went in as a list item, and the file still parses.
- **Final state:** 207 relative links resolve, no skill mentions a guide and no guide mentions skills, Prettier is
  clean, and the baseline is unchanged (`tsc` 1 known error, lint 7 known errors, 19/19 tests).
