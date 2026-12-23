# Guides

Guides describe how code in this project is written and organised. Unlike [Rules](../rules/README.md), tooling
does not enforce them, so follow them by hand and check them in review.

Sections marked **TBD** are not decided yet. Ask the user before filling one in.

| Guide                                                | Use it when                                                                                                                         |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| [Getting started](./getting-started/README.md)       | Setting up the project, learning the scripts and where everything lives.                                                            |
| [General guidelines](./general-guidelines/README.md) | Writing any code: coding and naming conventions, when to ask the user.                                                              |
| [Architecture](./architecture/README.md)             | Deciding where code goes and how the app is composed.                                                                               |
| [Component](./component/README.md)                   | Writing an app-wide reusable, shared, feature or child component.                                                                   |
| [App components](./app-components/README.md)         | Using or adding an `_app` component: what each one does and wraps.                                                                  |
| [Hook](./hook/README.md)                             | Using or writing a hook: global, library and provider hooks.                                                                        |
| [Store slice](./store-slice/README.md)               | Adding or changing Redux state, app-wide or per feature.                                                                            |
| [Feature](./feature/README.md)                       | Designing and building a feature: concept, state, sections, views, when state changes.                                              |
| [Testing](./testing/README.md)                       | Writing unit, component and E2E tests, and mocking HTTP.                                                                            |
| [Mock server](./mock-server/README.md)               | Building the mock API from a Postman collection, for the dev app (`npm run dev:mock`) and every spec.                               |
| [Style](./style/README.md)                           | Styling rules and design-system setup; filling in the app's visual decisions ([`Docs/styling`](../styling/README.md)) by interview. |
