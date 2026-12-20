# ESLint rules

Config: [`eslint.config.mjs`](../../../eslint.config.mjs) · ESLint 10 (flat config) · typescript-eslint 8 ·
eslint-plugin-react-hooks 7 · @vitest/eslint-plugin 1 · eslint-plugin-testing-library 7 ·
eslint-plugin-better-tailwindcss 4 · eslint-plugin-prettier + eslint-config-prettier

## Scope

Only `src/**/*.{ts,tsx}` is linted, specs included. `node_modules`, `dist`, `build` and `coverage` are ignored.
Root config files and the E2E tests in `e2e/` are not linted.

## How the config is layered

When several config objects match a file, **later objects override earlier ones**. The config relies on that:

1. **Global ignores.**
2. **The `src` object.** Its `extends` brings in the presets (`@eslint/js` recommended,
   typescript-eslint recommended, react-hooks recommended). Its own `rules` come after the presets, so they win.
   It also registers `eslint-plugin-better-tailwindcss`, without a preset (see [Tailwind classes](#tailwind-classes)).
3. **The spec object** (`src/**/*.spec.{ts,tsx}`). It adds `@vitest/eslint-plugin` recommended and
   eslint-plugin-testing-library `flat/react` on top of the `src` rules, which still apply to specs.
4. **`eslint-config-prettier/flat` last.** It turns off every formatting rule Prettier owns (indentation,
   quotes, `eol-last`, `linebreak-style`, …).

Parser: typescript-eslint with `projectService: true`, so type-aware rules can be added later. Globals:
`globals.browser`.

## Rules

| Rule                                               | Level | What to do                                                               |
| -------------------------------------------------- | ----- | ------------------------------------------------------------------------ |
| `@typescript-eslint/explicit-function-return-type` | error | Give functions a return type (see below for the exception).              |
| `@typescript-eslint/no-explicit-any`               | error | Never use `any`. Use `unknown` and narrow it, a generic, or a real type. |
| `@typescript-eslint/consistent-type-imports`       | error | Type-only imports use `import type`. Auto-fixable.                       |
| `@typescript-eslint/no-unused-vars`                | warn  | Remove unused code. Parameters starting with `_` are ignored.            |
| `no-unused-vars` (base rule)                       | off   | Replaced by the TypeScript version.                                      |
| `no-console`                                       | warn  | Fine while developing. Remove before the work is done.                   |
| `prettier/prettier`                                | error | Formatting differences are lint errors. Fix with `npm run lint:fix`.     |
| `better-tailwindcss/no-unknown-classes`            | error | Use only classes that exist. See [Tailwind classes](#tailwind-classes).  |
| react-hooks recommended                            | mixed | See below.                                                               |
| `@eslint/js` + typescript-eslint recommended       | mixed | Standard correctness rules, e.g. `prefer-const`, `no-empty`.             |

### Return types and components

A function expression typed by its variable already has a return type, so components typed with `React.FC`
pass the rule without an explicit return type:

```tsx
import type React from 'react';

type CardProps = { title: string };

export const Card: React.FC<CardProps> = ({ title }) => {
  // inner functions are not typed by a variable, so they need a return type
  const handleClick = (): void => {
    select(title);
  };
  return <button onClick={handleClick}>{title}</button>;
};
```

### React hooks rules

The recommended preset includes:

- `rules-of-hooks` (error): call hooks only at the top level of components and custom hooks.
- `exhaustive-deps` (warn): effect and memo dependency arrays list everything they use.
- React Compiler rules (mostly errors), including `purity`, `refs`, `immutability`, `set-state-in-render`,
  `set-state-in-effect`, `static-components`, `globals`. For example, don't dispatch actions or set state while
  rendering, and don't define components inside other components.

### Tailwind classes

`better-tailwindcss/no-unknown-classes` reports any class that Tailwind, a plugin (daisyUI, tailwindcss-animated)
or the stylesheet doesn't define: typos (`max-w-l`), colours that don't exist (`text-white-400`) and custom classes
nobody wrote (`inf-modal`).

- **What defines the known classes:** the `entryPoint` setting, `src/styles/css/styles.css`, and every file and
  plugin it imports.
- **Where it looks:** `className` attributes, `cn(…)` / `clsx(…)` calls, and variables named `className`,
  `classNames`, `classes`, `style` or `styles`.
- **What it misses:**
  - unquoted object keys in `cn({ … })`: `bottom: isBottom` isn't checked, `'bottom-0': isBottom` is;
  - classes kept in other variables or lookup objects and inserted with `${…}`.
- **To add a custom class**, define it with `@utility` in `styles.css` (`@utility app-bar { … }`). A plain
  `.app-bar { … }` rule, even inside `@layer components`, is still reported as unknown (checked 2026-12-21 with
  plugin 4.12.0). Check the "Custom CSS" decisions in [`Docs/styling`](../../styling/README.md#custom-css) first:
  they may say custom classes aren't allowed.

The plugin's other rules (class order, line wrapping, …) are off. Prettier already sorts classes.

### Test rules

Specs get two extra rule sets:

- **`@vitest/eslint-plugin` recommended**, e.g. `expect-expect` (every test asserts something), `no-identical-title`,
  `valid-expect` (no forgotten `await` on `.resolves` / `.rejects`).
- **eslint-plugin-testing-library `flat/react`**, e.g. `prefer-screen-queries`, `no-node-access` and `no-container`
  (query the way a user would, not through the DOM), `await-async-queries` and `await-async-utils` (await `findBy…` and
  `waitFor`), `no-unnecessary-act`.

Test callbacks passed to `it(…)` and `describe(…)` are typed by those functions, so they need no return type under
`explicit-function-return-type`. Helpers defined inside a spec still do.

## How to run

```bash
npm run lint       # eslint src
npm run lint:fix   # eslint src --fix (also applies Prettier formatting)
```

Lint runs in `npm run build`. It is **not** part of the pre-commit hook, which only runs Prettier.

## Notes

- Existing lint and type-check errors are tracked under "Tooling gaps" in [`Docs/BACKLOG.yml`](../../BACKLOG.yml).

## Changing these rules

Ask the user before changing `eslint.config.mjs` or adding an `eslint-disable` comment, and update this page in
the same change.
