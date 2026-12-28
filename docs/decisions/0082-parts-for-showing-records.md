---
type: decision
description: Whatever shows records is put together from shared parts that know nothing of it, @verstat/dataset — a table, a board, a map and a chart are components of their own and not views of one; a projection apart from the component; one description of what a field can do, with its own types and not the attributes of forms; two floors of filters, on the server and over what was read; everything read in the memory of the browser, with a server that pages by itself left out; numbers of options and results of a choice from one index; the types of filters as a closed list, and in what form their instruction came along; the search over many options and who orders them; the look of a button that only closes; the address, the previews and the selects given by a provider, with React Router as an entry apart; the entry of data for tests; why the package is named so; and what was mended at the move. Read before changing what the parts give, adding a type of filter, or building another way to show records.
status: accepted
date: 2026-12-28
related: [docs/decisions/0031-code-in-layers.md, docs/decisions/0043-package-boundaries.md, docs/decisions/0044-rules-a-package-brings.md, docs/decisions/0066-data-of-a-front-end.md, docs/decisions/0081-forms-from-a-model.md, docs/decisions/0083-collection-of-records.md, docs/package-boundaries.md, docs/adding-a-filter-type.md, packages/dataset/docs/dataset.md, packages/dataset/docs/own-view.md]
---

# 0082. Whatever shows records is put together from parts that don't know it

## Context

A screen of records needs the same things whatever it looks like: a name in place of an identifier, a period that is read, a search, filters with the number of records beside each option, an order, groups, a record that opens. A table was the first to need them, and the parts were written inside of it. Then came a board, a map and a chart of time, which aren't tables.

The approach was decided on 2026-10-09 in the repository the framework came from, after the first table and before the second way to show records, and has carried the lists of its products since. It moved here on the maintainer's word of 2026-12-28, and the decisions that came with the code are recorded with it. The boundaries of the packages had it as a place, "the showing of collections" ([0043](0043-package-boundaries.md)).

## Options

### One component with views, or components of parts

- **One component with a switch of its contents,** a table, a list, a board, a map. There is one frame, one set of filters, one state. But a board may want the whole screen laid out otherwise, and a map is another thing altogether. The common frame turns into limits: this can't be done here, as it would break there.
- **Components of their own, out of shared parts.** Each is designed for itself, and has no question of which view to show. The parts don't name those who use them.

### Where a record is joined with others

- **On the server,** by an answer made for the screen. Every screen then has an answer of its own, and a saving of a customer changes many of them.
- **In a cell,** when it is drawn. Then nothing can be sorted or searched by the name of the customer.
- **In a projection,** declared once for an entity and built in the browser out of the collections that were read.

### Where the filters, the sorting and the groups work

- **On the server, page by page.** Any size of a set. A page of 50 records out of 10,000 knows neither the numbers beside the options, nor the totals, nor the groups, and every one of them becomes a request of its own, which a foreign server doesn't have.
- **In the browser, over everything read.** Exact numbers and an answer at once, with a bound of the size: it was measured on 20,000 records.

### Who describes the fields

- **The attributes of the forms,** which have the labels already. A form says how a value is entered, and a list what can be done with it: a customer of an order is a select in the one, and a filter, a group and a text of the search in the other. And a derived field, such as the number of payments, has no attribute at all.
- **The model.** One entity is shown by several components, and the search of a table isn't that of a board.
- **A description of the component's own,** by factories named by the type of a value.

### The name

- **`projection`,** by the part that joins the records.
- **`dataset`,** by what a component gets: a set of records with all that is done to it before it is drawn.

### The types of filters

- **A project adds its own** by a definition given to the package. A type touches what the engine gathers from the data, how the numbers are counted and which component of the kit draws it: that would make the insides of the engine a public contract.
- **A closed list,** which grows by the package.

## Decision

- **A way to show records is a component of its own,** out of shared parts, and `@verstat/dataset` is the parts. A table and a list are ready, `@verstat/collection` ([0083](0083-collection-of-records.md)). A board, a map and a chart of time will be packages beside it, or components of a project, and not views of it.
- **The parts don't know those who put them together,** by code or by name.
- **A projection stands apart from any component.** An item is one record of the main collection: there are no items that a record is split into. Values stay raw in it, and are formatted where a visible row is drawn.
- **Nothing incomplete is shown.** The projection waits for every lookup, and an error in any of them is an error of the whole: a list with a column gone in silence looks as if it worked. A reading that failed over a base that is there leaves the base, since it is whole.
- **One description of the fields, `defineFields`,** says what each can do, to be searched, filtered, sorted, grouped and totalled, and what a table needs to place it. It belongs to the component, and holds no labels, as it is a constant and knows no translations.
- **It has types of its own, and doesn't take the attributes of the forms.** `@verstat/dataset` and `@verstat/forms` are neighbors, and know nothing of each other.
- **There are two floors of filters.** The global ones say what is read: a component declares them, and their values go into the requests of several entities. The local ones narrow what was read.
- **Everything read is in the memory of the browser,** and a server that pages, sorts or filters by itself isn't supported. It is a decision, and not a gap: the client of the data reads all the pages first. The documents of the package say it in plain words.
- **A number and the result of a choice come from one index.** The engine writes down once which options every record has, and the filters, the numbers beside the options and the groups all read that. So "Anna, 12" leaves twelve, and the group of Anna holds the same twelve.
- **A period is kept by its meaning,** "the last 7 days", and turned into moments when it is read, in the zone of the application: a link of last week shows this week.
- **The types of local filters are a closed list,** any of a list, yes or no, a range of numbers. How one is added is an instruction for this repository, [adding a type of filter](../adding-a-filter-type.md), and not something a project gets: a project can't follow it. In the repository the code came from it was a skill of the agent; here it is a document, as the other instructions of this repository are. The document for a project says what to do when no type fits.
- **Many options have a search over them, and a choice of their order** (the maintainer, 2026-12-28): by the name, which is the default, or by the number of records. A project may start by the number, or show the options exactly as it orders them, by a comparison, and then there is nothing to choose. A comparison gets the value of an option, so that floors go by their number; an enumeration with an order of its own keeps it. Both are of the kit, `searchable` and `orders` of `CheckboxGroup`: a filter has no component of its own. They come past ten options, since fewer are seen at a glance.
- **The order by the number is made for the one open filter,** and not by `optionsOf` of its type: the numbers change at every narrowing, and to sort every filter then costs as much as to count anew. Nothing moves under the hand by it, as a filter doesn't change its own numbers.
- **The button that closes a panel of filters or of settings is a quiet one,** on a wide screen: every press is applied at once, and nothing waits for it (the maintainer, 2026-12-28). It is a rule of the kit for every panel, in `choosing.md`: where nothing is applied before the button, as in the picker of a period, it is the main one.
- **The keyboard keeps its place** when what was pressed goes away with its button, a chip, a level of a grouping, the buttons of a draft: the focus goes to the neighbour, or to what everything began with. A browser drops it to the top of the page.
- **The strip of the global filters moves nothing:** the room for its buttons is kept while they aren't seen, and the fields give way for it, from 320 to 224 px. The buttons still come only with the first change. When all of it doesn't fit into one row, the buttons go to the title, over the fields: a row kept for them alone stood empty in a window of 1024 px.
- **What is chosen in the local filters is always seen, and the search gives way for it.** The search was of one width, and the chips had what was left: on a page of 1024 px that was too little for one, and in a window of 860 px there was nothing at all. The width of the search goes by the room of the line now, and not by whether something is chosen, or the button "Filter" would move with its open popover. In less than 480 px the chips stand in a line of their own, so there the first choice moves the records down once; the other way was to take the words off the button of the settings.
- **An enumeration takes its labels from the dictionary of the kit too,** `buildEnumOptions`, so that a product describes its statuses once for a form, a badge and a list. The plain form, a label by the value, stays, and it alone is checked for a value that was forgotten: the list of the kit is built when the program runs. A value left out is called by its key.
- **What an application gives comes by a provider in the tree,** `DatasetProvider`: the previews, the selects and the hook of the address. Two applications on a page don't share it, and neither do the tests.
- **React Router is one of the ways to the address,** an entry apart, `./react-router`, with the router as an optional peer dependency. Another router is one hook of the project, and without a router the state lives in memory.
- **`./testing` is a public entry,** an invented library with its projection, fields and records. `@verstat/collection` tests by it, and so may a project that writes a way of its own to show records, as with `./testing` of the contract ([0065](0065-moving-the-contract.md)).
- **It stands on the fourth level,** beside sign-in and the forms.
- **The name is `@verstat/dataset`** (the maintainer, 2026-12-28). A projection, `defineProjection` and `useProjection`, is one part of the package, and the package is wider: the global filters with the reading, the local filters with the search, the sorting and the groups, the address of a screen. Nobody would look for these under the name `projection`.
- **Its digest has two rules,** which the maintainer accepted on 2026-12-28: everything a projection is joined with is read in `loadData`; a projection and the description of its fields are made outside of a component ([0044](0044-rules-a-package-brings.md)).
- **It is first published in 0.5.0,** on the maintainer's word; until then it was private: [the first publication of a package](../releasing.md#the-first-publication-of-a-package).

### What the move changed

The names, the properties and the signatures are those the package had. Both sources were built by one compiler with the comments left out, and the declarations came out the same but for the paths of the files and one function inside the package; every case of the tests moved, and is counted. After that comparison these were mended, each with a test:

- **An option was counted twice for a record that has it twice.** An order with the same worker in two of its lines made the number beside the worker larger than what a choice of them left.
- **Two changes of the global filters in one handler undid each other.** The second was counted from the value of the last render, so only it got into the address.
- **A natural key that is declared, and empty in every record, was refused as undeclared.** The error sent a developer to look for a mistake in the model that wasn't there.
- **A total over elements that hold no number was empty in silence.** Money is a string, and a list of links could name it as what to add up. It is an error now, and it says to count the number in the projection.
- **The error of a field without a label for the sorting or the groups named no package.**
- **The declarations didn't pass in a project that checks the types of its libraries,** without `skipLibCheck`: the types of filters were taken by the keys of a registry, which the compiler writes into the declarations as plain strings. They are taken from the definitions now, and a test compiles the built declarations of both packages by themselves.

### What it doesn't do

- **A key of a lookup that isn't a string is left out,** and the record isn't found by it. To refuse it by the types would change what the package takes.
- **A state of the filters shared by several components** can be put together by hand, `useGlobalFilters` with several `useLoader`; nothing makes it easier yet.
- **Groups with no records aren't there:** the options are the values that occur. A board that has to show an empty column takes its columns from its own list.

## Consequences

- A new way to show records takes the parts as they are, and what it lacks is added to them and not copied.
- A set that can't be narrowed to some tens of thousands of records isn't shown by this package. A project with one needs a screen of its own over its server.
- A field is described twice when it is both entered and shown, once for the form and once for the list. The labels are the project's, one text of a dictionary for both.
- The tests of a project with React Router take one line in the configuration of Vitest: Node and Vite choose different builds of the router for the package and for the project, and its context doesn't meet. `install.md` of the package gives the line, and a test runs it in a project of its own, with it and without it, so the document loses the line when it is no longer needed.
- A type of filter that a project lacks waits for the framework. Meanwhile the projection can derive a field that an existing type fits.

## History

- 2026-12-28: the maintainer went through the look and the behavior of the filters and the settings of a table, point by point: the search and the order of the options, the quiet "Done", the focus, the strip that doesn't move and the dictionary of the kit are of that day. Until then it was decided that there is no search inside of the options, since the components of the kit weren't to be changed for the filters; the buttons of the strip moved the records under them when they came; "Done" was a filled button; and the section of the name of a group was called "Group row", and stood there with nothing grouped.
- 2026-12-28: the width of the search beside the chips, after a project lost the value of a filter on a page of 1024 px.
