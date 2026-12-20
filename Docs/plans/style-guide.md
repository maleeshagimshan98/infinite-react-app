# Plan: style guide as a framework template, Tailwind upgrade, and a class lint rule

## Context

`infinite-react-app` is a starting framework. Each app built on it needs its own visual decisions, but the
styling _mechanics_ should be the same everywhere. Right now [Docs/guides/style/README.md](../guides/style/README.md)
is a flat list of `_TBD_` bullets. It has no fixed consistency rules, no way to choose a design system (TODO lines
66–73: "follow a given design system by the user (material, ant, other)"), and no question bank for the interview
that getting-started and the README already promise.

What the code shows:

- Raw palette classes everywhere: `bg-blue-600`, `text-gray-700`, and the same input class string copied about 20
  times. Auth views and `StatusLabel` set `style={{ fontFamily: 'Segoe UI' }}`. None of daisyUI's semantic tokens
  are used.
- `tailwind.config.js` is dead. Tailwind 4 loads a JS config only through `@config` (Context7, Tailwind upgrade
  guide), and nothing references the file. So `tailwindcss-animated`, which is registered only there, is inactive.
- Tailwind versions are split. The Vite plugin builds with 4.3.1, but the root `tailwindcss` (read by Prettier's
  class sorter) and `@tailwindcss/cli` are 4.1.4. The latest release is **4.3.5**.
- Invalid classes:
  - `inf-page`, `inf-modal` and `inf-app-bar` (not defined in any stylesheet);
  - `bottom` in `AppBarWrapper`;
  - `text-white-400` and `hover:text-white-800` in `AppBar`;
  - `max-w-l` and a stray `shadow-lg"` in `SearchBar`.

Outcome:

1. A guide in three parts:
   - **A. Framework rules**, fixed for every app;
   - **B. App decisions**, left `_TBD_`;
   - **C. An interview script**, which fills in Part B in plan mode.
2. Tailwind and its plugins on their latest versions, with the dead config removed.
3. A lint rule that catches unknown classes.

User decisions:

| Topic               | Decision                                                                                                                                                                         |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scope               | Framework template. Part B values stay `_TBD_`.                                                                                                                                  |
| Design system       | **Swap the component library.** The interview may pick daisyUI, MUI, Ant Design or another one; the guide gives the setup for each.                                              |
| Consistency rules   | Fixed for every app. **Plain `black`/`white` are allowed**; shaded palette classes aren't.                                                                                       |
| Existing violations | Logged, not migrated (apart from the config clean-up below).                                                                                                                     |
| Upgrade             | `tailwindcss`, `@tailwindcss/vite`, `@tailwindcss/cli` → `^4.3.5`; `daisyui` → `^5.8.3`; `tailwindcss-animated` → `^2.1.0`, loaded in `styles.css`; delete `tailwind.config.js`. |
| Lint                | **Approved.** Only `better-tailwindcss/no-unknown-classes`, as `error`. Existing hits are logged in `TODO.yml`.                                                                  |
| Interview           | **No assumptions.** Ask as many questions and rounds as needed.                                                                                                                  |

## 1. Upgrade Tailwind and its plugins

Keep each package in its current `package.json` section:

- `npm install tailwindcss@^4.3.5 @tailwindcss/vite@^4.3.5 @tailwindcss/cli@^4.3.5`
- `npm install -D daisyui@^5.8.3 tailwindcss-animated@^2.1.0`

Then:

- `src/styles/css/styles.css`: add `@import 'tailwindcss-animated';` right after `@import 'tailwindcss';`. That's the
  v4 form from the v2.1.0 README. The daisyUI `@plugin` block stays as it is.
- Delete `tailwind.config.js` (nothing references it).
- `npm ls tailwindcss` must show a single deduped 4.3.5.

## 2. Lint rule for unknown classes (`eslint.config.mjs`)

Use `eslint-plugin-better-tailwindcss` (`npm install -D eslint-plugin-better-tailwindcss@^4.12.0`). Its peer
dependencies are ESLint 10 and `tailwindcss ^4.1.17`, which is why step 1 comes first. Its Node engine is ^22.12,
and the project already needs 22.13+.

In the existing `src/**/*.{ts,tsx}` object (no preset; the plugin's stylistic rules stay off):

```js
plugins: { prettier: prettierPlugin, 'better-tailwindcss': eslintPluginBetterTailwindcss },
settings: { 'better-tailwindcss': { entryPoint: 'src/styles/css/styles.css' } },
rules: { …, 'better-tailwindcss/no-unknown-classes': 'error' },
```

By default the rule reads `className` attributes and `cn(…)` calls, which is how this project imports
`classnames` (Context7). Then:

- Run `npm run lint`.
- Record the new hits per file under "Tooling gaps" in `Docs/TODO.yml`, the same way the tsc error is recorded.
- Update `Docs/rules/eslint/README.md`: the version line, a row in the rules table, and a short "Tailwind classes"
  section covering `entryPoint`, what the rule catches, and how to define a custom class so it passes.

## 3. Rewrite `Docs/guides/style/README.md`

Header: a **Status** line (`Not filled in` → later `Filled in on {date}`) and a paragraph explaining the three
parts.

### Part A: Framework rules (fixed)

1. **How styling works:**
   - Tailwind 4.3 CSS-first config. `src/styles/css/styles.css` is the only entry, holding `@import`, `@plugin` and
     `@theme`.
   - No JS config.
   - `cn` for conditional classes.
   - Prettier sorts classes.
2. **Consistency rules:**
   - **Tokens only.** Colour, font, radius, shadow and spacing values come from the design system's theme.
     - Not allowed: shaded palette classes (`bg-blue-600`), arbitrary values (`p-[13px]`), hex or rgb in TSX, and
       `style={{…}}` with literal values.
     - Allowed: `black`, `white` and their opacity forms (`bg-black/50`), and inline style for values computed at
       runtime.
   - Tokens are defined in one place: the design system's theme.
   - **Visual variants belong to reusable components** in `src/components/`. Features and views compose them and add
     only layout classes. A new look means a new prop on the shared component.
   - **Theming goes through the design system's theme switch**, never per-component `dark:` colour overrides.
   - **Every class used in TSX exists.** Lint enforces this (`no-unknown-classes`). The other rules are followed by
     hand.
   - **One icon library**, one size scale.
3. **Design system recipes.** For each option: what to install or remove, where the theme lives, how components read
   tokens, how it sits alongside Tailwind, and how to expose its tokens as Tailwind classes (`bg-primary`) so that
   the rules above hold. Any new provider goes in `AppProvider` (`src/providers/app/app.provider.tsx`).
   - **daisyUI 5** (installed, the default): `@plugin "daisyui/theme" { name; default; prefersdark; --color-*; --radius-*; … }`
     in `styles.css`. Token classes are built in (`btn-primary`, `bg-base-100`).
   - **MUI:**
     - `createTheme({ cssVariables: true, palette, typography, shape })` with `ThemeProvider`.
     - `StyledEngineProvider enableCssLayer` plus `GlobalStyles styles="@layer theme, base, mui, components, utilities;"`.
     - `styles.css` maps tokens with `@theme inline { --color-primary: var(--mui-palette-primary-main); … }`.
     - Remove daisyUI.
   - **Ant Design:**
     - `StyleProvider layer` around `ConfigProvider theme={{ token, cssVar: {…} }}`.
     - `styles.css` starts with `@layer theme, base, antd, components, utilities;` before `@import 'tailwindcss'`.
     - `@theme inline { --color-primary: var(--ant-color-primary); … }`.
     - Remove daisyUI.
   - **Other:** Claude looks the library up in Context7 and writes its recipe the same way.
   - All recipes were checked against Context7 on 2026-12-21. The guide says to check them again at setup time.

### Part B: App decisions (`_TBD_`)

Each section is a `Decision | Value` table:

1. **Design system:** library, reference look, whether Tailwind stays for layout utilities.
2. **Colour and themes:** primary, secondary, accent, neutral and base colours; semantic colours; which themes ship;
   how the user switches theme.
3. **Typography:** families and where they come from, the scale, weights.
4. **Shape and elevation:** radius, border width, shadows.
5. **Spacing and layout:** spacing scale, page padding, breakpoints, content widths, density.
6. **Components:** buttons, forms, tables, modals, toasts (`react-toastify`), badges, and empty, loading and error
   states.
7. **Icons:** `lucide-react` or `react-icons` (pick one), sizes, stroke.
8. **Motion:** when to animate, durations, `tailwindcss-animated` usage, `prefers-reduced-motion`.
9. **Custom CSS:** whether `@apply`, Sass or Less are allowed, and where those files go.
10. **Accessibility:** contrast target, focus styles, keyboard support, target size.
11. **Text:** sentence case or title case.

### Part C: Filling in this guide

1. Claude enters plan mode.
2. Design system comes first, because it decides the token vocabulary for every later question.
3. **No assumptions.** Ask as many questions and rounds as needed. `AskUserQuestion` holds up to 4 per call, so
   Claude makes as many calls as it takes.
   - Options are suggestions only. A value is written only after the user picks it or types it.
   - An unclear answer gets a follow-up question.
   - If the user says "you choose", Claude proposes a concrete value and asks the user to confirm it.
4. The question bank: section → questions → typical options.
5. **The plan Claude writes after the interview:**
   - the filled-in Part B;
   - the recipe changes for the chosen system (theme, provider, dependencies);
   - updates to the BACKLOG and TODO lists.
6. When the user approves, Claude writes the guide, sets the Status line, applies the recipe, and runs
   `npm run lint`, `npm test`, `npx vite build` and the dev server.
7. Changing one decision later uses the same process for that section only.

## 4. Indexes, cross-links, logs

- `Docs/guides/getting-started/README.md`, "Fill in the style guide": design system comes first, the interview
  has no question limit, and the plan covers both the guide and the setup. Link to Part C.
- `README.md`: one sentence saying the interview starts with picking a design system.
- `Docs/guides/README.md` and the `CLAUDE.md` Guides table: change the Style row to "Styling rules, design-system
  setup, and the app's visual decisions (filled in by interview)".
- `CLAUDE.md`:
  - Must-follow rules: add one bullet on tokens only and shared-component variants, linking the Style guide;
  - Rules table, ESLint row: add "Tailwind unknown-class check".
- `Docs/guides/component/README.md`, "Before writing a component", item 5: link to Style guide → Consistency rules.
- `Docs/BACKLOG.yaml`: add the hand-checked violations (lint doesn't catch these):
  - raw palette classes (list the files);
  - the copy-pasted input and label strings;
  - inline `fontFamily`.

  The two existing lines about the `inf-*` classes and `bottom` stay, and note that lint now flags them.

- `Docs/TODO.yml`:
  - add the `no-unknown-classes` hits under "Tooling gaps";
  - add `- OK` to the `style guide` item;
  - add nothing about the dead config, since this work deletes it.
- Save a copy of this plan as `Docs/plans/style-guide.md`.

## Verification

1. `npm ls tailwindcss daisyui tailwindcss-animated eslint-plugin-better-tailwindcss` shows the target versions and
   a single deduped `tailwindcss`.
2. **CSS compiles, and the recipe works:**
   - Create a temporary `src/styles/css/_scratch.css` containing a copy of `styles.css`, the guide's example
     `@plugin "daisyui/theme"` block, and `@source inline("animate-fade bg-primary btn");`.
   - Run `npx @tailwindcss/cli -i src/styles/css/_scratch.css -o <scratchpad>/out.css`.
   - Confirm `.animate-fade`, `.btn` and the custom `--color-primary` are in the output, then delete the scratch
     file.
3. `npx vite build` succeeds. It's run directly because `npm run build` stops at lint and tsc until the logged
   violations are fixed.
4. `npm run lint`: the only errors are the ones logged in `TODO.yml`. `npx tsc -p tsconfig.json` still shows only
   the one known error. `npm test` passes.
5. `npm run dev`: open `/` and `/auth/login` and check they look the same as before the upgrade.
6. Run `npx prettier --write` on `Docs`, `CLAUDE.md` and `README.md`, then confirm `--check` is clean. A node script
   in the scratchpad checks the relative links and `#anchors` in the changed `.md` files.
7. Reread the guide against `TODO.yml` lines 66–73, and confirm every path, class and package it names exists.

## Changes made while implementing

- **Violations went into `Docs/BACKLOG.yaml`, not `TODO.yml`.** While this work ran, "Tooling gaps" moved from
  `TODO.yml` to `BACKLOG.yaml`, and `CLAUDE.md` now says to log newly found gaps in `BACKLOG.yaml`. The 7 lint
  errors went under its "Tooling gaps" heading and the hand-checked violations into its main list. `TODO.yml` only
  got `- OK` on the style guide item.
- **Custom classes need `@utility`.** A probe against plugin 4.12.0 showed that `no-unknown-classes` accepts a class
  defined with `@utility` but still reports one defined as a plain rule inside `@layer components`. The ESLint doc
  and the Style guide say `@utility`.
- **What the lint rule misses:** unquoted object keys in `cn({ … })`, so `AppBarWrapper`'s `bottom` isn't reported
  (it stays in BACKLOG), and classes kept in other lookup objects (`StatusLabel`'s colour map). Both are in the
  ESLint doc.
- **daisyUI custom themes:** the recipe says to set `themes: false;` when the app ships only its own themes
  (Context7, daisyUI config docs).
- **Verification:**
  - No screenshots exist from before the upgrade. After it, `/` and `/auth/login` render with their Tailwind styles
    and the E2E test passes.
  - The login page's white background is expected: `AuthLayout` (`bg-teal-500`) isn't used by any route.
  - Lint errors went from 0 to the 7 logged ones. tsc still shows the one known error, and the 14 unit tests pass.
- **Already there before this work:** `Docs/BACKLOG.yaml` isn't valid YAML (a list follows the free-text lines), so
  `prettier --check` fails on it, and so does the `format` step of `npm run build`. The new lines don't add another
  parse error. Fixed afterwards, at the user's request: every entry is now a list item, each tooling-gap group is a
  key with its own list, and a header comment says when an entry needs quotes.
