---
type: decision
description: A collection is a table on a wide screen and a list of cards on a phone, @verstat/collection, put together from the parts of @verstat/dataset by one hook and one component — why it is a package apart from the parts, the manager that reads and the shell that draws, one place with all the readings, the columns and the cards out of one description of the fields, two frames chosen once by the layout of the application, what is kept in the address and what goes with the screen, why there are no records and what a failed reading leaves and says, one message for one failure, a badge by the tone of a value, the card that a project draws and the pairs it begins with, what was mended at the move, and what it doesn't do. Read before changing the manager, the shell or what a collection says.
status: accepted
date: 2026-12-28
related: [docs/decisions/0043-package-boundaries.md, docs/decisions/0044-rules-a-package-brings.md, docs/decisions/0042-the-kit-in-a-product.md, docs/decisions/0066-data-of-a-front-end.md, docs/decisions/0081-forms-from-a-model.md, docs/decisions/0082-parts-for-showing-records.md, docs/package-boundaries.md, packages/collection/docs/collection.md, packages/collection/docs/manager.md, packages/collection/docs/screen.md, packages/collection/docs/values.md]
---

# 0083. A collection is a table and a list, out of one hook and one component

## Context

Most screens of an application are the records of one entity. Written by hand, each repeats the same: a hook for the data, a period in the address, a table and something else for a phone, the filters, an empty place, a failure, a record that opens. The kit has a table and a virtual list, which draw rows and know no data ([0042](0042-the-kit-in-a-product.md)), and the parts for joining and narrowing records are in `@verstat/dataset` ([0082](0082-parts-for-showing-records.md)). What puts them together was worked out from 2026-08-30 to 2026-10-18 in the repository the framework came from, and moved here on the maintainer's word of 2026-12-28.

## Options

### Where it lives

- **In one package with the parts.** One installation. But whoever builds a board gets the table, its frames and its words along, and what is of a table finds its way into the parts.
- **A package on top of the parts,** which takes them as a project would. What it lacks in them is seen at once.

### Who puts the screen together

- **The parts, by each component of a project.** Freedom, and the same lines with the same slips on every screen.
- **One component with everything in its properties.** It reads and draws, and there is no place to stand between: a button beside a collection can't know what was read.
- **A hook and a component.** The hook reads and keeps, the component draws, and what is between them is in the hands of the project.

### A phone

- **One layout that adapts.** Every part asks about the width by itself, and the question comes back with each new one.
- **Two frames, chosen in one place.** Each lays out all of its own.

### The columns

- **A list of columns apart from the description of the fields.** A column may differ from a filter in its label, by a slip, and nobody sees it.
- **The columns out of the description.** One label, one text of a value, one place where a field is added.

## Decision

- **A collection is a table on a wide screen and a list on a phone,** and nothing else is its view.
- **`useCollectionManager` reads and keeps, `CollectionShell` draws.** The manager has the global filters, the reading, the projection, the overlays, the columns and the cards; the shell has the local filters, the sorting and the groups, while it is on the screen.
- **`loadData` is the one place with every reading.** It gives the promises, and the manager calls it on every occasion with the present values. After a change everything is read again: a lookup that somebody added to is as old as the records.
- **The columns and the lines of a card come from the description of the fields,** every one, in its order. What the type of a value doesn't tell, a currency, a picture, is `cells`, by a text that the totals take too, or by markup.
- **A value of an enumeration is a badge when its option has a tone** (the maintainer, 2026-12-28), in a cell and in a card, out of the dictionary that the forms of the product take. A project used to write that markup for every status. A value without a tone stays a text, and `cells` comes before it.
- **The card of a phone is mostly drawn by the project** (the maintainer, 2026-12-28), with a height promised beforehand: it shows what a person looks for in that very list. Without one there are the pairs of a name and a value, `ValueList` of the kit, the same brick that a set of attributes in a preview is made of. The brick is common, and the look of a card or of a preview isn't: each answers its own questions.
- **A record has a name for a screen reader,** `itemName`, or the label of its menu. A card was called by everything written on it, and every `⋯` alike.
- **There are two frames, and the layout of the application chooses,** the same by which the shell of an application takes a bottom navigation. A bound of the width of its own would part with it on a tablet. The frames keep no state, so a turn of a tablet loses nothing.
- **What is read is in the address, and what was read is narrowed on the screen.** A period and an open record live through a refresh and go with a link; the search, the local filters, the sorting and the groups go when the screen is left.
- **It says why there are no records:** the filters left none, there are none by what was asked for, or there are none yet. A new collection with a filter to start with used to say "Nothing found", and a person looked for a filter they had never set.
- **A reading that failed over records that are there leaves them,** and says so by a message with "Try again"; when the filter was changed, it says that these are the records by the former one. A refusal by a permission leaves nothing.
- **The line of the count says whose records these are,** until a reading succeeds (the maintainer, 2026-12-28): "“Last month” didn't load, this is “Last 30 days”". A message can be closed, and the records of one period stayed under the name of another. A filter that was cleared has nothing to be called by, and then the line has no names.
- **A time has twenty-four hours in every language,** as in the fields of the kit: English had AM and PM in the table alone.
- **One failure is told once.** The hooks of the data tell the application of each, one for every lookup. The collection remembers which readings are its own, and the application asks it, `isCollectionRead`.
- **A record opened by a link is found in the list and highlighted,** and one opened by a press isn't moved to: it is before one's eyes.
- **It stands on the fifth level,** above the parts. It knows neither the forms nor tenants.
- **Its digest has one rule,** which the maintainer accepted on 2026-12-28: an element around `CollectionShell` passes the height on ([0044](0044-rules-a-package-brings.md)).
- **It is first published in 0.5.0,** on the maintainer's word; until then it was private: [the first publication of a package](../releasing.md#the-first-publication-of-a-package).

### What the move changed

The names, the properties and the signatures are those the package had. Both sources were built by one compiler with the comments left out, and the declarations came out the same; every case of the tests moved, and is counted. The dash of an empty value is `EMPTY_MARK` of `@verstat/values`, one with the forms. After that comparison these were mended, each with a test:

- **Another owner of the data was read for twice.** The readiness of the global filters went out only after the render in which the owner changed, so one reading went by the options of the former one, and a second after the new ones came. The readiness knows whose it is now.
- **When the language changed together with the owner, the filters weren't prepared anew before the reading,** as if only the language had.
- **A failure to load the options again for another language took the working filters off,** with no button to bring them back. They stay, with the former labels, and the console says why.
- **A global filter changed and applied in one handler wasn't applied,** without a word: `apply` counted from the last render. A button "Last year" is written so.

### What it doesn't do

- **No editing in a cell, and no marks on rows** for an action over several.
- **A person can't hide, move or widen a column,** and nothing of a table is kept on a server.
- **A field can't be described and not shown:** whatever is filtered or searched is a column too. The visibility of columns was put off, and is to be of the table alone.
- **Two failures at once may be told as one.** A collection knows its readings by the names of entities: when another part of the screen reads the same entity at that very time and fails, its failure isn't told apart.

## Consequences

- A component of a collection is a page of code: what an item is made of, what its fields can do, what to read.
- A change of how a table looks or what an empty place says is made once, and reaches every screen by a release.
- A screen that wants more than a table and a list doesn't get a property here; it gets a component of its own, out of the parts.
- `CollectionShell` stands on the shell of an application for its height and its scroll. Where there is none, the project gives them.

## History

- 2026-12-28: the maintainer went through the look and the behavior of a collection, point by point: the badge by a tone, the card, the name of a record, the line of the former records and the twenty-four hours are of that day. Until then the record called a card of a project's own an exception, and said of a failed reading only that there is a message.
