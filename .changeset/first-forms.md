---
"@verstat/forms": patch
---

The first release: a form of a record, put together from the model that the server checks by.

**What changes.** The package is published for the first time. `useEntityForm` holds the values, the check, what was changed and what is sent, and puts the errors of a server under their fields; `EntityFormShell` is the window, with "Save" and "Cancel", the refusal, the question before what was entered is lost, and a second try. `Field` draws the control that the type of a field asks for, or one of the project's own. Beside them are tabs that show their errors, the selects of linked records with a "+", and `Value`, which shows a field to be read with the same label and unit. The way to the data is the hook of an entity of `@verstat/api-client`, or two functions over any server. A form is one record and one saving, and where a field stands is JSX of the project. Its digest holds three rules: the window of a form is `EntityFormShell`; a rule of a field is in the model; a refusal is thrown, and not returned.

**Where to find it.** Nowhere in a project yet: this is the first version on npm. No other package needs it, so a project that doesn't take it has nothing to add.

**What to do.** Nothing, unless the user asks to add forms. Then bring the project's other `@verstat` packages to this version first, since all of them stay at one, add this one at the same exact version, and follow `node_modules/@verstat/forms/docs/install.md`. It stands on `@verstat/ui`, `@verstat/i18n`, `@verstat/api-client` and `@verstat/contract`. The forms that a project has already work as before, and live beside the new ones: don't rewrite them in the installation, as their order is the user's decision.

**How to check.** As the last section of that procedure says; and, where `@verstat/method` is installed, `verstat check` finds the import of the digest.
