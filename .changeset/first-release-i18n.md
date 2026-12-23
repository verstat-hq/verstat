---
"@verstat/i18n": patch
---

The first release: i18next set up with the languages a product declares, the dictionaries of each namespace, and the hooks of react-i18next.

**What changes.** The package is published for the first time. It gives a React application its languages in one call, `setupI18n`: the product declares any set of languages, the default one and the fallback, and a language whose dictionary is missing is refused at the start instead of showing as another language on a screen. Its digest holds two rules: text only through the dictionary, and keys in camelCase, each in one namespace.

**Where to find it.** Nowhere in a project yet: this is the first version on npm. `@verstat/method` doesn't need it, so a project that uses the method alone has nothing to add. The kit, `@verstat/ui`, does need it, and its procedure of installation leads here.

**What to do.** Nothing, unless the user asks to add the package or the kit. Then bring the project's other `@verstat` packages to this version first, since all of them stay at one, add this one at the same exact version, and follow `node_modules/@verstat/i18n/docs/install.md`. It needs i18next 26, react-i18next 17 and React 19 from the application, not a later major of the first two.

**How to check.** As the last section of that procedure says: the application starts, a screen shows its text in each language of the set, and `verstat check` finds the import of the digest.
