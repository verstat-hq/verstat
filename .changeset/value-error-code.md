---
"@verstat/values": minor
---

Rename the enum of the codes of values, `ValidationErrorCode`, to `ValueErrorCode`.

**What changes.** The enum with the codes that the schemas of the package give, `InvalidDuration`, `InvalidWeek` and `InvalidMoney`, is exported as `ValueErrorCode`. The old name, `ValidationErrorCode`, is gone, with no alias. The members and their strings, `INVALID_DURATION`, `INVALID_WEEK` and `INVALID_MONEY`, are the same, and so is everything the schemas return: the dictionaries, the answers of an API and the data already stored don't change.

**Where to find it.** Files that take `ValidationErrorCode` from `@verstat/values`: by an import, by an import under another name, by `import * as`, or by a re-export. Search the project's code, `node_modules` left out, for `ValidationErrorCode`, and look where each file takes it from. An enum of the same name that comes from elsewhere, such as the project's own, isn't this one, and stays.

**What to do.** If no file takes it from `@verstat/values`: nothing. Otherwise, in each of those files:

1. In the import or the re-export from `@verstat/values`, write `ValueErrorCode` in place of `ValidationErrorCode`. An import under another name, `ValidationErrorCode as Name`, becomes `ValueErrorCode as Name`; if `Name` was there only to tell it from another `ValidationErrorCode`, it isn't needed any more, and you may take `ValueErrorCode` by its own name.
2. Rename the uses of that import in the file: `ValidationErrorCode.InvalidMoney` becomes `ValueErrorCode.InvalidMoney`, and after `import * as values`, `values.ValidationErrorCode` becomes `values.ValueErrorCode`. In a file that also uses an enum `ValidationErrorCode` from elsewhere, leave the uses of that one.
3. Where the project re-exports the enum, by its name or by `export *`, rename it in the files that import it from there too.

Don't touch the strings of the codes, nor the keys of the dictionaries made of them, such as `validation.INVALID_MONEY`.

**How to check.** Run the type check of the project: it names every place where the old name is left. In code that isn't checked by types, search for `ValidationErrorCode` again, and see that none of what is left comes from `@verstat/values`. Then run the project's tests, and give a form an amount that isn't one, such as `abc`: the text under the field is the same as before.
