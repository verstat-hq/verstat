---
type: decision
description: Forms are a package, @verstat/forms, that puts one record's form together from its model — the rules of a field from the schema, the labels from the attributes, the layout in JSX; why not a library of forms and not a layout described by data; the window of a form in the package, with its ways out and what stands in it while the record is read; the way to the data as a hook of an entity or two functions; a control by its kind or as a component; one way from an error to its words, and when it is shown; selects of linked records given by a provider; one saving for one record, with nothing for several; what moved with it and what was mended at the move, a type that takes null in the JSON Schema of a newer zod among it; and what the package doesn't do. Read before changing what the forms give, how a control is derived, how a form is left, or how it reaches its data.
status: accepted
date: 2026-12-28
related: [docs/decisions/0031-code-in-layers.md, docs/decisions/0042-the-kit-in-a-product.md, docs/decisions/0043-package-boundaries.md, docs/decisions/0044-rules-a-package-brings.md, docs/decisions/0061-model-of-an-entity.md, docs/decisions/0065-moving-the-contract.md, docs/decisions/0066-data-of-a-front-end.md, docs/decisions/0079-sign-in.md, docs/decisions/0082-parts-for-showing-records.md, docs/package-boundaries.md, packages/forms/docs/forms.md, packages/forms/docs/fields.md, packages/forms/docs/server.md]
---

# 0081. A form is put together from the model of its record, and the layout stays in JSX

## Context

The rules of a field are in one place, the model of `@verstat/contract` ([0061](0061-model-of-an-entity.md)): the server checks by it, and the types come from it. A form needs the same knowledge, whether a field is required, its bounds, what to enter it with, and a form written by hand says it all again. Then the two part in silence: the form lets through what the server refuses.

There are many forms, and their mechanics are the same: to read a record, to check, to send what was changed, to lay the refusal of a server out by the fields. What differs is which fields there are and where they stand. One entity has several layouts, a short one of a creation and a whole one of a change.

The approach was decided on 2026-08-05 in the repository the framework came from, and has carried the forms of its products since. Before the move the package was mended there for projects of another kind, one without tenants and one on top of a foreign server. It moved here on the maintainer's word of 2026-12-28, and the decisions that came with the code are recorded with it. In the boundaries of the packages it was a place, "the UI by model" ([0043](0043-package-boundaries.md)).

## Options

### Where a form learns of its fields

- **Forms by hand, field by field.** Nothing to build, and it is all in sight. The rules are repeated in every form and part in silence, and the mechanics are written anew each time, each with its own slips.
- **A library of forms with a resolver of schemas,** such as react-hook-form. It gives the state and the check. It doesn't answer the main question, what a field is drawn with: the control, the label, the unit, the source of options stay handwork in every form. And it adds a second state next to the rules that would be built over it.
- **A form described by data,** a list of fields with columns, drawn by a generator. It can be stored and sent from a server. But such a language catches up with JSX, by conditions, nesting, tabs, "the whole width", and between a line of it and a field on the screen stands a generator that has to be read when something is wrong.
- **The rules from the schema, the layout in JSX.** The control, what is required, the bounds and the defaults come from the JSON Schema of the model; the labels from attributes; the place of a field is markup. The engine is code of our own, and what a JSON Schema can't tell apart, a price and a phone from any text, needs a tag in the model.

### The window of a form

- **The properties for the window, by a hook,** and the window put together by each form. Every form then repeats the buttons, the refusal and the question before leaving, and may forget one.
- **A window in the package.** The layout is left with the fields.

### The way to the data

- **The hook of an entity alone.** A form on top of a foreign server, or of an operation that has no collection, can't be written.
- **A port that keeps the state,** the waiting, the errors and the answer, as the hook of an entity does. Six fields to keep right by hand, and a mistake in any of them looks like a form that is stuck.
- **A port of two functions,** to read and to save. Returned means saved, thrown means not; the state is the form's.

### A field that the package has no control for

- **A closed list of kinds.** It is never whole: a project needs a time, a file, a list.
- **A kind or a component,** in one property of the attribute, with the props that the controls of the kit have.

### Where the select of a linked record comes from

- **An import in the attributes.** They bring JSX along, and close a circle: a select, its form of creation, the attributes, the select.
- **A registry in a variable of a module,** filled by a call at the start. It is one for the process: two applications on a page, and the tests, share it.
- **A provider in the tree,** which makes a component of the name of a collection.

## Decision

- **The rules of a field come from the schema, the labels from the attributes, the layout is JSX.** `<Field name="price" />` knows that it is money and that it is required. What isn't clear from the schema is an error and not a field of text: a list of values without its labels, a link without its collection.
- **What a JSON Schema can't tell apart is told by a tag of the value,** `DomainTag` of `@verstat/values`: it says what a value is, and not how to show it.
- **The window is in the package,** `EntityFormShell`: the buttons, the waiting, the refusal, the question before what was entered is lost, and "Try again" for a record that couldn't be read.
- **Esc, a press outside and a swipe do what "Cancel" does** (the maintainer, 2026-12-28): an untouched form closes, and a changed one asks. They used to do nothing, so that what was typed wasn't lost by accident; the form asks now, so there is nothing to bar, and a person leaves it as they leave any window. While it is being sent, nothing leaves it.
- **A record that is read has a skeleton in place of each field** (the maintainer, 2026-12-28), under its label and as high as its control. Fields that are empty and off look like an empty record. The control itself isn't on the page meanwhile, but for a select of records, which reads its list at the same time and stays out of sight.
- **The focus goes into the first field once the record has come,** and not on a phone, where the keyboard would cover what nobody has read yet. The window took it while the fields were off, and gave it to "+" beside a select, where Enter made another record.
- **The way to the data is one of two,** the hook of an entity or `FormDataPort` with `load` and `submit`. The types let through exactly one.
- **`control` takes a kind or a component.** A control of the kit with `value` and `onChange(value)` goes in as it is.
- **An error has one way to its words,** found by the form or sent by a server: those of the field, those of the package, a common phrase. The package has a dictionary of its own, as sign-in does, in the languages of the framework.
- **A wrong value is told of when the field is left, an empty one after "Save",** as `choosing.md` of the kit says, and a saving that didn't pass puts the focus into the first field with an error and opens its tab.
- **The selects are given by `FormsProvider`.**
- **A form is one record and one saving.** Several records on one screen are several forms. What puts their bodies into one request isn't here: the maintainer left it out on 2026-12-27, as one product alone has it.
- **A creation that goes on as a change is an option of the form,** `editAfterCreate`, and not an intention that the place that opens a form has to read.
- **What the package gives is what a form is written with.** The registry of fields, the putting together of a body, the maps of controls and of values stay inside.
- **It stands on the fourth level,** beside sign-in: it takes the kit and the data of a front end. The name says what it does; the showing of records is packages of its own, [0082](0082-parts-for-showing-records.md).
- **The styles are one line of the project's CSS,** `@import "@verstat/forms/styles.css"`, as with the screens of sign-in ([0079](0079-sign-in.md)).
- **`zod` is a peer dependency,** as in the other packages: a form reads the schemas of the project, and they have to be of one copy.
- **`EMPTY_MARK`, the dash of an empty value, is in `@verstat/values`,** since a table and a list need the same one. The forms give it too.
- **Its digest has three rules,** which the maintainer accepted on 2026-12-28: the window of a form is `EntityFormShell`; a rule of a field is in the model, and not in a prop; a refusal is thrown out of a port, and the hook of an entity isn't called in one ([0044](0044-rules-a-package-brings.md)).
- **It is first published in 0.5.0,** on the maintainer's word; until then it was private: [the first publication of a package](../releasing.md#the-first-publication-of-a-package).

### What the move changed

The names, the properties and the signatures are those the package had. Both sources were built by one compiler with the comments left out, and the declarations came out the same but for the paths of the files and one function inside the package; every case of the tests moved, and is counted. After that comparison these were mended, each with a test:

- **An optional field of a plain type had no control under a newer zod.** `z.number().nullish()` was written as `anyOf` with a `null` by zod 4.4, and is written as `type: ["number", "null"]` by 4.6. The form knew the first alone, and threw for a number and for a yes or a no that may be empty. A project may have either, so both are read.
- **The hint inside an empty control reached some of the controls.** `placeholder` of an attribute was lost in a phone, a date, a duration and a color, with no word about it.
- **A record created by a "+" was lost for the field when its list couldn't be read again,** and a choice of several made during that reading was undone.
- **A status shown among the values lost its tone,** and was gray: the kit had got tones, and the badge of a value still took the color alone.
- **A phone among the values was one row of digits,** `+380501234567`. It is shown in the groups of its field, by `formatPhone` of the kit, and the link still calls the number that is stored.
- **The type of what `useQuickCreate` gives had no name outside,** so an application that exports a hook over it couldn't build its declarations.
- **A number is rounded by the model alone.** The kit rounded a typed number to the step of its field, so the form gave it the precision of the number itself; the kit stopped, in the same release, and that went. A whole number and money name their precision now: without it 10.374 stayed in a field of money while 10.37 was sent.
- **An exception that isn't an answer of a server is named in the console** in development, when `submit` of a port throws it: the common words on the screen don't tell a mistake in the port from a failure of the network.

### What it doesn't do

- **A check of the whole object isn't run by a form.** The fields are checked one by one, and a check of a pair on `createSchema` answers from the server, at the field its `path` names. To run it in a form, its answer has to be told from those of the fields that nobody has filled in yet; that is work of its own.
- **There are no paths into nested objects.** An object in one field has a control of the project's own.
- **The "+" of a linked record and the main button of a creation have one name, "Create".** An eye tells them apart by the place, and a screen reader doesn't. A known defect: mending it takes a new text in the dictionary, such as "Create: Customer", and the button has no label of its field at hand.

## Consequences

- A rule that changes in a model reaches every form of it, and nobody has to remember them.
- How a field is declared in a schema decides what it is drawn with, so an odd control is mended in the model, which the server shares.
- The engine is the framework's own code, with its tests, and not a library's.
- A front end on top of a foreign server writes two functions for a form, and no state.
- The JSON Schema that zod writes is an interface the package stands on, and it changes between minor versions. The forms are tested with the version in the lock file, and a test holds both ways of writing `null`.
- The attributes are those of a form, and no other package takes them. What shows records in a table or a list describes the fields by its own means, `defineFields` of `@verstat/dataset`, which knows nothing of the forms ([0082](0082-parts-for-showing-records.md)).

## History

- 2026-12-28: the maintainer went through the look and the behavior of the forms, the filters and the collections as a part of the design system, point by point. Of the forms: the ways out, the skeleton and the focus, above; the list of names and values went into the kit, `ValueList`, and `@verstat/forms` gives it as before; the search for the first field with an error became one with that of the kit. Until then Esc, a press outside and a swipe did nothing in a form.
- 2026-12-28: the showing of records moved with a description of the fields of its own ([0082](0082-parts-for-showing-records.md)). Until then this record said that it would take the attributes of the forms.
