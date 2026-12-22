# @verstat/i18n

The rules of `@verstat/i18n` in short; read the full text, at the path after each rule, when you need the details.

## Text through the dictionary

- Don't write the text a person sees as a string in the code, in the markup or in a property such as `label` or `title`: write the key of a dictionary, such as `t("save")`.
- Add a new key in every language of the product's set at once, and register the dictionary of a namespace in `setupI18n` before a component uses it.

Full text: `node_modules/@verstat/i18n/docs/i18n.md`

## Keys in camelCase, each in one namespace

- Write a key in camelCase, such as `searchPlaceholder` or `calendar.prevMonth`.
- Put a key that every module shares, such as `save` or `cancel`, into the namespace `common`.
- Don't repeat a key in another namespace: reuse the one there is, such as `t("common:save")`.

Full text: `node_modules/@verstat/i18n/docs/i18n.md`
