# @verstat/i18n

The rules of `@verstat/i18n` in short. The full text is in the package, at the path given from the project root; read it when you need the details. All documents of the package: `node_modules/@verstat/i18n/docs/MAP.md`.

## Text through the dictionary

- Don't write the text a person sees as a string in the code, in the markup or in a property such as `label` or `title`: write the key of a dictionary, such as `t("save")`.
- Add a new key in every language of the product's set at once, and register the dictionary of a namespace in `setupI18n` before a component uses it.

Full text: `node_modules/@verstat/i18n/docs/i18n.md`
