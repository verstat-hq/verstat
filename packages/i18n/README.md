# @verstat/i18n

The internationalization of the [Verstat](https://github.com/verstat-hq/verstat) framework for React applications: i18next set up with the languages a product declares, the dictionaries of each namespace, and the hooks of react-i18next.

- The product declares any languages, its default and its fallback in one call, `setupI18n`.
- A language whose dictionary is missing is refused at the start, not shown as another language on the screen.
- The Verstat packages ship their dictionaries in Ukrainian, English and Russian; for another language, the product brings the dictionaries of their namespaces.

## How a project gets it

Give your agent a link to the Verstat repository and ask it to add the internationalization of Verstat to your application. The agent installs this package at an exact version and follows `docs/install.md`. It needs React 19, i18next 26 and react-i18next 17 in the application.

## Contents

- `dist/` — the code, an ES module with its types.
- `docs/i18n.md` — what the package gives and how to use it; `docs/install.md` — how the agent installs it; `docs/upgrades/` — the upgrade note of every version.
- `docs/MAP.md` — the map of the package's documents.

## License

[MIT](LICENSE)
