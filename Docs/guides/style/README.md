# Style guide

This guide has three parts:

- **[Part A: Framework rules](#part-a-framework-rules)** apply to every app built on this framework, whatever it
  looks like. They are fixed. Follow them now.
- **[Part B: App decisions](#part-b-app-decisions)** are this app's visual choices: design system, colours, type,
  spacing, components. They live in [`Docs/styling/README.md`](../../styling/README.md). The user makes them. Every
  `_TBD_` there is a decision nobody has made yet. Don't make it in code: ask the user.
- **[Part C: Filling in this guide](#part-c-filling-in-this-guide)** is the interview Claude runs, in plan mode, to
  fill in Part B.

## Part A: Framework rules

### How styling works

- **Tailwind CSS 4.3, configured in CSS.** [`src/styles/css/styles.css`](../../../src/styles/css/styles.css) is the
  only stylesheet entry. Every `@import`, `@plugin`, `@theme` and custom class goes in it or in a file it imports.
  There is no `tailwind.config.js`: Tailwind 4 doesn't load one unless `@config` names it, and this project doesn't
  use `@config`.
- **Plugins loaded in `styles.css`:**
  - daisyUI 5, as `@plugin 'daisyui'` with the `light` theme;
  - tailwindcss-animated 2, as `@import 'tailwindcss-animated'`.
- **Conditional classes** use `classnames`, imported as `cn`: `cn('flex', { 'hidden': !isOpen })`.
- **Class order** is Prettier's job ([Prettier rules](../../rules/prettier/README.md#tailwind-class-order)).
- **Unknown classes are lint errors** ([ESLint rules](../../rules/eslint/README.md#tailwind-classes)).
- **Icons:** `lucide-react` and `react-icons` are both installed. Part B picks one.

### Consistency rules

These hold in every app, whatever design system it uses.

1. **Tokens only.** Colours, fonts, radius, shadows and spacing come from the design system's theme tokens, used as
   classes (`bg-primary`, `text-base-content`, `rounded-box`).
   - **Not allowed:**
     - shaded palette classes (`bg-blue-600`, `hover:text-gray-700`);
     - arbitrary values (`bg-[#1e40af]`, `p-[13px]`);
     - hex or rgb values in TSX;
     - `style={{ … }}` with literal values (`fontFamily: 'Segoe UI'`).
   - **Allowed:**
     - `black` and `white`, including opacity forms (`bg-black/50` for an overlay);
     - Tailwind's spacing, sizing and layout scale (`p-4`, `gap-2`, `max-w-md`);
     - inline `style` for values computed at runtime (``style={{ width: `${percent}%` }}``).
2. **Tokens are defined in one place:** the design system's theme (see [Design system recipes](#design-system-recipes)).
   Components never define colours or fonts of their own.
3. **Visual variants belong to reusable components.** How a button, input, card or badge looks is decided once, in
   its component in `src/components/`. Features and views use those components and add only layout classes (flex,
   grid, gap, margin, width). A new look is a new prop on the shared component (`variant="danger"`), never a
   restyle where the component is used. Don't copy a class string from one input to the next: make an `Input`
   component.
4. **Themes change through the design system's theme switch** (daisyUI's `data-theme`, MUI's colour scheme, Ant's
   `algorithm`). Never add per-component `dark:` colour overrides.
5. **Every class used in TSX exists**: Tailwind defines it, a plugin defines it, or `styles.css` defines it with
   `@utility`. Lint checks this (`better-tailwindcss/no-unknown-classes`). Rules 1 to 4 and 6 are checked by hand,
   in review.
6. **One icon library and one icon size scale**, as Part B decides.

Code written before these rules is listed in [`Docs/BACKLOG.yml`](../../BACKLOG.yml): the hand-checked rules
in the main list, the lint errors under "Tooling gaps". Don't copy it.

### Design system recipes

Part B picks the design system. Each recipe says what to install, where the theme lives, how components use tokens,
and how the system sits next to Tailwind. Whatever the system, its tokens become Tailwind classes, so rule 1 works
the same way in every app. A design-system provider goes in `AppProvider`
([`src/providers/app/app.provider.tsx`](../../../src/providers/app/app.provider.tsx)), like every global provider.

These recipes were checked against each library's docs (Context7) on 2026-12-21. Check them again when you set a
system up: APIs change.

#### daisyUI 5 (installed, the default)

- **Install:** nothing. daisyUI is already loaded in `styles.css`.
- **Theme:** a `@plugin 'daisyui/theme'` block in `styles.css`. Make the theme in the
  [daisyUI theme generator](https://daisyui.com/theme-generator/) and paste it in. If the app uses only its own
  themes, set `themes: false;` in the `@plugin 'daisyui'` block.

  ```css
  @plugin 'daisyui/theme' {
    name: 'app';
    default: true;
    prefersdark: false;
    color-scheme: light;
    --color-primary: oklch(55% 0.2 250);
    --color-primary-content: oklch(98% 0.01 250);
    /* … every --color-*, --radius-*, --size-*, --border, --depth and --noise variable */
  }
  ```

- **Tokens in components:** daisyUI's classes already are tokens: `btn btn-primary`, `input`, `card`, `badge`,
  `bg-base-100`, `text-base-content`, `text-error`, `rounded-box`.
- **Themes:** add a second `@plugin 'daisyui/theme'` block (for example with `prefersdark: true`). Switch theme by
  setting `data-theme` on `<html>`.

#### MUI (Material UI)

- **Install:** `@mui/material`, `@emotion/react` and `@emotion/styled`. Remove `daisyui`, and its `@plugin` block
  from `styles.css`.
- **Theme:** `createTheme({ cssVariables: true, palette, typography, shape })` in its own provider
  (`src/providers/theme/`), rendering `ThemeProvider`.
- **Next to Tailwind:** wrap the app in `StyledEngineProvider enableCssLayer` and set the layer order with
  `<GlobalStyles styles="@layer theme, base, mui, components, utilities;" />`, so Tailwind utilities can override
  MUI styles.
- **Tokens as classes:** in `styles.css`, map MUI's CSS variables into Tailwind:

  ```css
  @theme inline {
    --color-primary: var(--mui-palette-primary-main);
    --color-error: var(--mui-palette-error-main);
    --color-background-paper: var(--mui-palette-background-paper);
    /* … one line per token the app uses */
  }
  ```

  Classes like `bg-primary` then use MUI's palette. MUI components take tokens directly (`color="primary"`,
  `sx={{ color: 'text.secondary' }}`).

#### Ant Design

- **Install:** `antd` (and `@ant-design/cssinjs` for `StyleProvider`). Remove `daisyui`, and its `@plugin` block
  from `styles.css`.
- **Theme:** `<ConfigProvider theme={{ token: { colorPrimary, … }, cssVar: { prefix: 'ant' } }}>` in its own
  provider. Dark mode and density are `algorithm`s (`darkAlgorithm`, `compactAlgorithm`).
- **Next to Tailwind:** wrap `ConfigProvider` in `<StyleProvider layer>` (antd 5.17 or later), and start
  `styles.css` with the layer order:

  ```css
  @layer theme, base, antd, components, utilities;
  @import 'tailwindcss';
  ```

- **Tokens as classes:** `@theme inline { --color-primary: var(--ant-color-primary); … }` in `styles.css`. In
  components, `theme.useToken()` reads tokens in TypeScript.

#### Another library

Claude looks it up in Context7 and writes a recipe in the same shape (install, theme, next to Tailwind, tokens as
classes) into this section before setting it up.

## Part B: App decisions

This app's visual decisions live in [`Docs/styling/README.md`](../../styling/README.md), a data file kept outside
the guides so that any tool can read it. Its Status line says whether it has been filled in. Fill it in through
[Part C](#part-c-filling-in-this-guide), never by guessing. Until a row is filled in, ask the user before making
that decision in code.

## Part C: Filling in this guide

Start it by asking Claude to "fill in the style guide". The same steps change a single decision later: run them for
that section only.

1. **Claude enters plan mode.** Nothing changes until the user approves the plan.
2. **The design system comes first.** The library decides the token names every later question uses.
3. **No assumptions.** Claude asks as many questions, over as many rounds, as it takes to fill in every row.
   - Claude asks with `AskUserQuestion`, which holds up to four questions per call, so it makes as many calls as it
     needs.
   - Options are suggestions. Claude writes a value only after the user picks it or types it.
   - An unclear or partial answer gets a follow-up question.
   - If the user says "you choose", Claude proposes one concrete value and asks the user to confirm it.
   - A decision the user wants to leave open stays `_TBD_`.
4. **The plan.** After the interview, Claude writes a plan with:
   - the filled-in tables for `Docs/styling/README.md`;
   - the recipe for the chosen system: theme tokens, provider, packages to install or remove;
   - updates to `Docs/BACKLOG.yml` for code that now breaks the guide.
5. **After approval**, Claude:
   - writes the tables into [`Docs/styling/README.md`](../../styling/README.md);
   - sets its Status line to `Filled in on {date}`;
   - applies the recipe;
   - runs `npm run lint`, `npx tsc -p tsconfig.json`, `npm test` and `npx vite build`;
   - opens the app with `npm run dev` to check it.

### Question bank

| Section             | Ask                                                                                     | Typical options                                                                 |
| ------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Design system       | Which design system or component library? Which reference look? Is there a brand guide? | daisyUI (installed), MUI, Ant Design, other                                     |
|                     | What does Tailwind do next to it?                                                       | Layout utilities only; utilities and token classes                              |
| Colour and themes   | Primary, secondary and accent colours?                                                  | Brand hex or oklch values; the library's default palette                        |
|                     | Neutral and surface colours?                                                            | Cool grey, warm grey, pure neutral                                              |
|                     | Status colours?                                                                         | The library's defaults; custom values                                           |
|                     | Which themes, and how is one chosen?                                                    | Light only; light + dark following the system; light + dark with a toggle       |
| Typography          | Which fonts, and where do they come from?                                               | Inter, Roboto, system UI stack; self-hosted or a CDN                            |
|                     | Sizes for page title, section heading, body, caption?                                   | Tailwind's scale (`text-3xl`, `text-xl`, `text-base`, `text-sm`); the library's |
| Shape and elevation | Corner radius?                                                                          | Sharp (0), subtle (0.25rem), rounded (0.5rem), pill                             |
|                     | Shadows?                                                                                | None (flat), subtle on cards and menus, strong                                  |
| Spacing and layout  | Page padding and the spacing steps to use?                                              | `p-4` / `p-6`; steps 2, 4, 6, 8                                                 |
|                     | Breakpoints and content widths?                                                         | Tailwind's defaults; the library's; a max width for forms (`max-w-md`)          |
|                     | Density?                                                                                | Comfortable, compact                                                            |
| Components          | Button variants and sizes?                                                              | Primary, secondary, ghost, danger; small, medium, large                         |
|                     | Form labels and validation?                                                             | Labels above or beside; message below the field; `*` or "(optional)"            |
|                     | Tables, modals, toasts, badges?                                                         | Striped or plain rows; modal sizes; toast position and duration; badge styles   |
|                     | Empty, loading and error states?                                                        | Spinner, skeleton; illustration or text only; retry button                      |
| Icons               | Which library, which sizes?                                                             | `lucide-react` or `react-icons`; 16 / 20 / 24 px                                |
| Motion              | What animates, how fast, and does reduced motion turn it off?                           | Only state changes; 150 / 300 ms; yes                                           |
| Custom CSS          | Are custom classes, `@apply`, Sass or Less allowed?                                     | Utilities only; custom classes in `styles.css`; Sass partials in `src/styles/`  |
| Accessibility       | Contrast target, focus style, keyboard support, touch target size?                      | WCAG AA; visible focus ring; every action by keyboard; 44 px                    |
| Text                | Sentence case or title case for headings and buttons?                                   | Sentence case, title case                                                       |
