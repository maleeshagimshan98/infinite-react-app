# Import rules

## Always use the `@/` alias for code in `src`

`@/` resolves to `src/`. It is configured in two places that must stay in sync:

| Where             | Setting                                                          |
| ----------------- | ---------------------------------------------------------------- |
| `tsconfig.json`   | `"paths": { "@/*": ["src/*"] }`                                  |
| `vite.config.mjs` | `resolve.alias['@'] = path.resolve(…, 'src')` (Vitest reuses it) |

Specs and shared test helpers follow the same rule: `import { renderWithProviders } from '@/test/test-utils'`.

```ts
// ✅ do
import { store } from '@/store/store';
import { HomeView } from '@/features/home/views';

// ❌ don't
import { store } from '../../store/store';
import { HomeView } from './views';
```

This applies to sibling files and `index.ts` re-exports too. The codebase has no relative imports today. Keep it
that way.

## Use `import type` for type-only imports

Enforced by `@typescript-eslint/consistent-type-imports` (error, auto-fixable).

```ts
import { createSlice, type PayloadAction } from '@reduxjs/toolkit'; // mixed
import type { IBreadcrumb } from '@/components/_app/breadcrumb/breadcrumb.types'; // type only
import type React from 'react'; // only React types (React.FC, React.ReactNode) are used
```

With the automatic JSX runtime you don't import React to write JSX. Import it only for its types or APIs.

## Import from a folder's `index.ts` where one exists

Feature `views/` and `routes/` folders and `src/providers/` re-export through `index.ts`. Import from the folder:

```ts
import { homeRoutes } from '@/features/home/routes';
import { AppProvider } from '@/providers';
```

## Changing these rules

Ask the user first. If the alias changes, update both configs and this page together.
