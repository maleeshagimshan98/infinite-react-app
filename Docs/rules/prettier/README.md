# Prettier rules

Config: [`.prettierrc.json`](../../../.prettierrc.json) · Prettier 3 · prettier-plugin-tailwindcss

`.prettierrc.json` is the single source of formatting options. ESLint reads it through `prettier/prettier`, so
never repeat options anywhere else.

## Settings

| Option               | Value                         | Effect                                          |
| -------------------- | ----------------------------- | ----------------------------------------------- |
| `semi`               | `true`                        | Statements end with semicolons.                 |
| `singleQuote`        | `true`                        | Single quotes in TS/JS strings.                 |
| `trailingComma`      | `"all"`                       | Trailing commas wherever valid.                 |
| `printWidth`         | `120`                         | Lines wrap at 120 characters.                   |
| `tabWidth`           | `2`                           | Two-space indentation.                          |
| `endOfLine`          | `"lf"`                        | LF line endings.                                |
| `plugins`            | `prettier-plugin-tailwindcss` | Sorts Tailwind classes into a consistent order. |
| `tailwindStylesheet` | `./src/styles/css/styles.css` | The Tailwind v4 entry the class sorter reads.   |

Defaults that also apply: JSX attributes use **double quotes** (`jsxSingleQuote: false`), arrow function
parameters always have parentheses (`arrowParens: "always"`), and objects have spaces inside braces
(`bracketSpacing: true`).

## Tailwind class order

Class strings in `className` are re-ordered automatically. Don't hand-sort them and don't fight the sorter.
Existing files are re-sorted the next time they are formatted.

## Line endings

LF is enforced in three places that must stay in sync: `.prettierrc.json` (`endOfLine`), `.editorconfig`
(`end_of_line = lf`) and `.gitattributes` (`* text=auto eol=lf`).

## Ignored paths

`.prettierignore`: `node_modules`, `dist`, `build`, `coverage`, `*.min.js`, `*.bundle.js`, `*.log`, `*.lock`.

## How to run

```bash
npm run format                 # prettier --write . (whole repo)
npx prettier --check <path>    # check without writing
```

- **Pre-commit:** husky runs lint-staged, which runs `prettier --write` on staged `*.{js,ts,jsx,tsx}` and JSON
  files. That is all it runs.
- **Build:** `npm run build` starts with `npm run format`.

## Changing these rules

Ask the user before changing `.prettierrc.json`, `.prettierignore` or the lint-staged setup, and update this page
in the same change.
