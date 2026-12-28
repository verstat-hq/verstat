# @verstat/collection

The rules of `@verstat/collection` in short; read the full text, at the path after each rule, when you need the details.

## The height, passed on to `CollectionShell`

- Don't put `CollectionShell` into an element that doesn't pass the height on: make it the screen itself, or give the wrapper `flex min-h-0 flex-1 flex-col`. Otherwise the table grows to all its rows, and those below the window can't be reached; with a few records of a developer it isn't seen.

Full text: `node_modules/@verstat/collection/docs/screen.md`
