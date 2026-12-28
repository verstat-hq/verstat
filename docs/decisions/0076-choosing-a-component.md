---
type: decision
description: A project is told which component of the kit to take and how a screen is put together by one document of the package, by the question a person building a screen has, and by two rules of the digest. It settles what no document answered — one filled button, "Cancel" as a text, tabs for what is shown and segments for a value, errors of a form at its save and not before, an undo rather than a question, a toast for what is done and an alert for what lasts. Read before you change packages/ui/docs/choosing.md or the digest of the kit, or add a component that could be taken for another.
status: accepted
date: 2026-12-26
related: [packages/ui/docs/choosing.md, docs/research/kit-audit.md, docs/writing-rules.md, docs/kit/making-a-component.md, docs/decisions/0046-navigation.md, docs/decisions/0074-toast-and-menu.md, docs/decisions/0075-empty-state-and-skeleton.md, work/2026-12-24-refresh-of-the-kit/README.md]
---

# 0076. A project is told which component to take, by one document and two rules of the digest

## Context

The audit of the kit found that the agent of a project is told how to call a component, and seldom which one to choose ([what the documents tell](../research/kit-audit.md)). Which window to open and which button to take was written, but in the documents of the components, which an agent opens after it has chosen. When an error of a form shows, what follows a save, whether to ask or to give an undo, how a page is laid out: no document said. Two said different things: "Cancel" was `outlined` in the document of `Button`, and a text in every window of the kit.

The maintainer agreed to a document on choosing and to a few rules in the digest, as a part of the refresh of the kit, and on 2026-12-26 told to write them.

## Options

**One document, or a section in each component's.** A section in each is next to its details, and an agent that hesitates between `Select` and `RadioGroup` has to open both. One document by the question is read once, before the choice. The components keep what concerns them alone.

**How much goes into the digest.** It is loaded into every session of every project. The whole table of components there would cost each of them; nothing but a path would leave the choice to habit. In the research on rules for agents, every rule that helped by itself was a prohibition ([agents](../research/agent-roles-and-consent.md)), so the digest has prohibitions, of what is easy to do by habit and changes how a whole screen works.

**A check in place of words.** A lint rule holds better than prose. Two filled buttons in one screen, or a question before what can be undone, can't be told from the code of one file. The rules of colors and radii, which can, are another matter, and aren't taken up here.

**When a form shows its errors.** On every key, on leaving a field, or on the save. An empty field marked as wrong before a person has come to it blames them for nothing; an error of the form of a value, such as of a phone, is best told while they remember what they typed.

**A save that is disabled until everything is filled in.** Usual, and it hides the reason: in a long form on a phone the field that is missing is out of sight.

## Decision

- **`packages/ui/docs/choosing.md`** goes by questions: a page, records, what opens, buttons, a choice, forms, what to say after an action, what isn't there, a small word. The design of a product wins over it.
- **The digest of the kit** has two rules of it, "Which component to take" and "What a person is told", three lines each, as a rule of a digest takes.
- **Settled by it, where nothing was said, or two things were:**
  - One `filled` button to a page and to a window. "Cancel" is `text`, as the windows draw it; `outlined` is an ordinary action beside others.
  - Tabs change what is shown, segments choose a value: which records of one list are shown is a choice.
  - Six is where a list of radio buttons ends and `Select` begins, which has its search from the seventh item.
  - A `Switch` for a setting or a property, and always for what takes effect at once; a `Checkbox` for a yes to what a sentence says, and for a mark on a row.
  - What destroys is the last in the menu of its record; where there is no record, an `outlined` button in the last panel of the settings, with a question.
  - In settings, what waits for a save and what takes effect at once stand in different panels.
  - A window for a form of one sitting, a page for one with tables or tabs, or that people come back to.
  - The save of a form is never disabled for a missing field; the errors show after it is pressed, and the focus goes to the first.
  - The button of a panel says by its look whether it has to be pressed (the maintainer, 2026-12-28): where every choice takes effect at once, it only closes, and is `text`; where nothing takes effect before it, it is `filled`. A button that is needed and looks quiet is passed by.
  - A preview answers the questions a person opens it with, and a card of a list what they look for in it; a list of names and values, `ValueList`, is for the attributes under that (the maintainer, 2026-12-28).
  - An undo rather than a question; a toast for what is done, and an `Alert` for what lasts.
- **A component that is added gets its line there,** under its question ([making a component](../kit/making-a-component.md)).

## Consequences

- The digest is read in every session of a project with the kit, and is longer by about 950 characters.
- The demo is an example for whoever builds on the kit, so it follows the document: its settings and its purchase told of a success by an `Alert`, the clients were filtered by tabs, and a save was disabled until the form was right. A client opened in a `DialogShell` in the middle of the screen; the maintainer, asked, chose the `PreviewShell` the document gives to a record.
- The kit has no part for the filters, a panel on a wide screen and a sheet on a phone: a product chooses between `SideDrawer` and `BottomSheet` itself.
- The focus goes to the first error by `useFocusFirstError`; a group of radio buttons, checkboxes or segments has no `aria-invalid` to be found by.
- **Tried once before it was finished:** an agent that knew nothing of it built a small application of three sections by the documents alone. Where the document answers, it took what the document means. It had to decide by itself about an extra in an order, a button that destroys and has no record, and a few places of the layout; these are answered now. It also found that `Button` with `asChild`, which the document recommends, threw when it was drawn, in 0.2.0 too: it is mended, with its first test.
- What it found in the kit and isn't mended: a `SegmentedControl` without a `label` has no name for a screen reader; `Select` doesn't take items typed by an `interface`; an action of `FloatingToolbar` or of a preview can't say why it is disabled.
- Nothing holds the rules but reading. Whether agents follow them is seen only in projects.

## History

- 2026-12-26: made, as the part of [the refresh of the kit](../../work/2026-12-24-refresh-of-the-kit/README.md) that the maintainer told to do next.
- 2026-12-26: a client of the demo opens in a `PreviewShell`, on the maintainer's word.
- 2026-12-28: the button of a panel, and what a preview and a card are for, from the review of the forms and the collections with the maintainer ([0081](0081-forms-from-a-model.md), [0082](0082-parts-for-showing-records.md), [0083](0083-collection-of-records.md)).
