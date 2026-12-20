# TSConfig rules

Config: [`tsconfig.json`](../../../tsconfig.json) · TypeScript 6

`tsc` only type-checks (`noEmit: true`). Vite does the bundling. Only `src/**/*.ts(x)` and `vite-env.d.ts` are
included. That covers specs (`*.spec.ts(x)`) and the shared test helpers in `src/test/`, so tests are held to the
same rules as app code. `src/test/setup.ts` brings in the jest-dom matcher types.

E2E tests have their own config, [`e2e/tsconfig.json`](../../../e2e/tsconfig.json). It extends this one and adds
`e2e/**/*.ts`, `playwright.config.ts` and Node types. Run it with `npm run test:e2e:types`.

## Settings

### Language and modules

| Option                                            | Value                | Why / what it means                                                    |
| ------------------------------------------------- | -------------------- | ---------------------------------------------------------------------- |
| `target`, `module`                                | `esnext`             | Write modern syntax; Vite handles browser output.                      |
| `moduleResolution`                                | `bundler`            | Resolution matches Vite.                                               |
| `jsx`                                             | `react-jsx`          | Automatic JSX runtime. You don't need to import React to write JSX.    |
| `isolatedModules`                                 | `true`               | Each file must compile on its own. Re-export types with `export type`. |
| `resolveJsonModule`                               | `true`               | JSON files can be imported.                                            |
| `allowJs`                                         | `false`              | TypeScript only.                                                       |
| `baseUrl`, `paths`                                | `.`, `@/*` → `src/*` | The `@/` alias. See [Imports](../imports/README.md).                   |
| `ignoreDeprecations`                              | `"6.0"`              | Silences the `baseUrl` deprecation warning (removed in TS 7).          |
| `esModuleInterop`, `allowSyntheticDefaultImports` | `true`               | Default imports from CommonJS packages.                                |
| `forceConsistentCasingInFileNames`                | `true`               | Import paths must match file-name casing exactly.                      |
| `skipLibCheck`                                    | `true`               | Dependencies' `.d.ts` files are not type-checked.                      |
| `noEmit`                                          | `true`               | No output. `rootDir` / `outDir` are informational only.                |

### Strictness

| Option                                       | Value  | What it means when writing code                                                        |
| -------------------------------------------- | ------ | -------------------------------------------------------------------------------------- |
| `strict` (+ every flag in the strict family) | `true` | No implicit `any`, strict null checks, strict function types, etc.                     |
| `useUnknownInCatchVariables`                 | `true` | `catch (error)` gives `unknown`. Narrow it before use.                                 |
| `noImplicitReturns`                          | `true` | Every code path of a function with a return value must return.                         |
| `noFallthroughCasesInSwitch`                 | `true` | Every non-empty `case` must `break`, `return` or `throw`.                              |
| `exactOptionalPropertyTypes`                 | `true` | `prop?: T` means "absent or `T`". Assigning `undefined` needs `prop?: T \| undefined`. |
| `noUncheckedIndexedAccess`                   | `true` | `arr[i]` and `record[key]` are `T \| undefined`. Check before use.                     |
| `noUnusedLocals`                             | `true` | Unused variables and imports are errors.                                               |
| `noUnusedParameters`                         | `true` | Unused parameters are errors. Prefix intentionally unused ones with `_`.               |

## Writing code under these rules

```ts
// noUncheckedIndexedAccess
const first = items[0]; // Item | undefined
if (first) {
  render(first.name);
}

// exactOptionalPropertyTypes
interface IAppBarState {
  title?: string | undefined; // allows `title: undefined` to be assigned explicitly
}

// useUnknownInCatchVariables
try {
  await save();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
}

// noUnusedParameters
const onRowClick = (_event: MouseEvent, row: IRow): void => select(row);

// noUnusedLocals + react-jsx: don't import React just for JSX.
import type React from 'react'; // only when you use React types such as React.FC
```

## How to run

```bash
npx tsc -p tsconfig.json   # type-check only (app code and specs)
npm run test:e2e:types      # type-check e2e/ and playwright.config.ts
npm run build               # format → lint → tsc → vite build
```

## Known gaps

- Existing type errors are listed under "Tooling gaps" in `Docs/BACKLOG.yml`.

## Changing these rules

Ask the user before changing `tsconfig.json`, and update this page in the same change.
