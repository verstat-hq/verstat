---
"@verstat/ui": patch
---

An application with `declaration: true` compiles when it exports a type inferred from `DateTimeRangeValue`.

**What changes.** `DateTimeRangeValue` was a second name of a type of an inner file. TypeScript writes the first name into a declaration, and an application that exported something inferred from the type, with no annotation, failed with TS2742 — "cannot be named without a reference to `@verstat/ui/dist/primitives/pickers/internal/range-draft`" — or with TS2883 in TypeScript 7. Now the type is declared under its public name, and the declaration imports it from `@verstat/ui`. The same goes for what `useDateTimeRangeText` and `useDateTimeRangeParts` return. The type itself is the same.

**Where to find it.** An application in TypeScript with a period of `DateTimeRangePicker` in what it exports, such as the filters of a page, that went around the error: `declaration: false` in a `tsconfig.json`, or an annotation written only for it.

**What to do.** Take the way around away: put `declaration` back as the rest of the project has it. An annotation may stay. If there is none, nothing.

**How to check.** Run the type check and the build of the application: no TS2742 and no TS2883.
