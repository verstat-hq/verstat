---
type: task
description: The look and the behavior of @verstat/forms, @verstat/dataset and @verstat/collection, reviewed as a part of the design system before they are published — what the maintainer asked for, the seventeen proposals with what was approved, what waits for an answer and what goes back to an earlier decision, where each change is made, and the order of the work. Read before changing how a form, a filter or a collection looks or behaves.
branch: main
snapshot: main@ca13bdc 2026-12-28
related: [docs/decisions/0081-forms-from-a-model.md, docs/decisions/0082-parts-for-showing-records.md, docs/decisions/0083-collection-of-records.md, docs/package-boundaries.md]
---

# The look of forms and collections

## Statement

Forms, filters and collections came into the framework from a repository with products, and aren't on npm yet, so their look and their props can change without breaking anybody. They were looked at as a part of the design system: the pages of the site at four widths, in both themes and in two languages, by the keyboard, and in Safari on the simulator of an iPhone.

The maintainer decided on 2026-12-28 that everything of the design system is done in one place, whatever package it lies in, and that each proposal is discussed with them first: what is wrong, what is offered, and what it affects. They answer by the numbers below. Only what is approved is made.

## Where it stands

Proposals 1–16 were approved on 2026-12-28: 9, 12 and 14 with what the maintainer added, below, and the others as they were offered. 17 was offered to be put off, and nothing was said against it. 1–16 are made on 2026-12-28, with their tests, documents, stands and decisions. What the check has shown and what it hasn't reached is below, "The check".

## Approved

| | What | Where |
|---|---|---|
| 1 | A panel that opens beside its button is no higher than the room it has: the middle scrolls, and the title and the buttons stay. Now the buttons of a filter, of a period and of the settings of a table go past the bottom of a low window | `Popover` and `PickerWrapper` of the kit, as `MenuPanel` does already. The heights that `@verstat/dataset` gives its panels become the upper bound |
| 2 | A record opened for a change has the focus in its first field, and the button beside a select is off together with the select. Now "+" is the only thing that isn't off while the record is read, so the window puts the focus there, and Enter creates another record | `Select` of the kit; `EntityFormShell` moves the focus once the record has come |
| 3 | The keyboard keeps its place after what was pressed has gone: to the neighbour, or to the button that everything began with. Now it falls to the page after a chip is taken off, after a level or a key of sorting is added or removed, and after "Apply" of the strip | `LocalFilterChips`, `OrderingAdd`, `OrderingRow` and `GlobalFilterPanel` |
| 4 | A card and its `⋯` are called by the name of the record. Now a card is called by all its text, and every `⋯` alike | An optional name of a record in `@verstat/collection`; `⋯` of a card and of `Table` takes the `label` that `rowMenu` gives already |
| 5 | A moment in a table is written with 24 hours, as everywhere else. Now English has AM and PM in the table alone | `cellFormatsOf` of `@verstat/collection`; the short numeric date stays, and `@verstat/values` doesn't change |
| 6 | While a record is read, a form shows a skeleton of its fields, of the same height and with their labels, and says that it is reading. Now it shows empty fields that are off, as if the record were empty | `EntityFormShell` of `@verstat/forms`, by `Skeleton` and `SkeletonGroup` of the kit |
| 7 | Empty fields speak alike: a select and a time ask to choose, and a number is empty, with its unit. Now a select is silent, a time shows "00:00" and a number "0", as if it had been entered | The placeholders that `Select`, `TimePicker` and `NumberInput` of the kit have by default. A placeholder of a project's own works as before |
| 8 | The strip of the global filters doesn't move what is under it: its fields shrink from 320 to 224 px, and the room for its buttons is always kept. The buttons themselves still appear only with the first change, as decided earlier | `GlobalFilterPanel` of `@verstat/dataset` |
| 9 | "Done" of a panel on a wide screen is a `text` button, since everything chosen there is applied already and the button only closes. In the sheet of a phone it stays filled | `LocalFilterPanel` and `OrderingButton` of `@verstat/dataset` |
| 10 | Where the name of a group stands is asked only when the table is grouped. The section is called "Name of the group", with "On a line of its own" and "In a column on the left"; now it is "Group row", with "Two rows" and "Group column". Both looks of a group stay | `OrderingPanel` and the dictionaries of `@verstat/dataset` |
| 11 | A project describes an enumeration once: `valueLabels` takes what `buildEnumOptions` gives, beside its present form, which keeps working. An option with a tone is a badge in a table and in a card by itself, and `cells` still comes before it. The badge has to fit into the line of 20 px that the height of a card is counted by | `@verstat/dataset` and `@verstat/collection` |
| 12 | One list of names and values, in the kit, with two gaps: for the card that a list of a phone has by default, and for a set of attributes in a preview. Now they are drawn apart, and the figures of the card are tabular and look spaced out. The height of a card doesn't change | A component of the kit; `ValueList` and `ValueRow` of `@verstat/forms` keep their names over it, and `ItemCard` of `@verstat/collection` takes it |
| 13 | Seven small things, all of them: the hint of a search ends with an ellipsis; "Filter" is as high as the search beside it; a switch in a form isn't inset by 6 px; with only a search typed, the reset speaks of the search; the dates of a period aren't said twice in the sheet of a phone; the dash of an empty value has a contrast of 4.5 to 1; an iPhone doesn't correct what is typed into a search | `Input`, `Switch` and `ToolbarSearchField` of the kit; `LocalFilterBar`, `LocalFilterAdd`, `LocalFilterCount` and `GlobalFilterSheet` of `@verstat/dataset`; the dash of `@verstat/forms` and `@verstat/collection` |
| 14 | A filter with more than ten options has a search over them, and a choice of their order, below. The search and the button stay in place, and the list scrolls. This goes back on the decision that there is no search inside of the options: its reason was that the components of the kit weren't changed for the filters then | An ability of `CheckboxGroup` of the kit, which `LocalFilterField` of `@verstat/dataset` turns on: filters get no component of their own |
| 15 | After a change of a filter that couldn't be read, the line of the count says whose records are on the screen, with "Try again", until a reading succeeds. The former records and the message stay, as decided earlier | `@verstat/collection` |
| 16 | Esc, a press outside and a swipe do in a form what "Cancel" does: an untouched form closes, and a changed one asks. This goes back on the decision that they do nothing: its reason was that what had been typed was lost by accident, and the form asks now. The swipe has to be tried on a phone, and stays off if it closes without the question | `EntityFormShell` of `@verstat/forms` |

**The condition of proposal 9, which is a rule for every panel.** The maintainer agreed only because a press isn't needed there: were a choice to take effect only after the button, the button would have to look important. So the look of the button that closes a panel says whether it has to be pressed: `text` where each press is applied at once, and the main one, `filled`, where nothing is applied before it, as "Apply" of the picker of a period, which doesn't change. The rule goes into `packages/ui/docs/choosing.md`, beside "One filled button", with the code.

**The order of options, which the maintainer added to proposal 14.** A person chooses it: by the name, which is the default, or by the number of records. A project may show a filter exactly as it orders it, and then there is no choice. As drawn:

- The button of the order stands beside the search, with a menu of the two, and its icon and its name say which is on. It comes and goes with the search: ten options or fewer are seen at a glance, and have neither.
- By the number, equal ones stand by the name. The numbers are those of now, narrowed by the other filters, and the order is taken when the panel opens: a filter doesn't change its own numbers, so nothing moves under the hand. "Not specified" stays the last.
- The choice lives as long as that of the filter does, while the component is on the screen.
- An enumeration with `order: "declared"` has an order of its own already, so it gets the search and no button. A link has none now, its options always stand by the name, so the declaration of the filter has `order`: `"label"`, `"count"`, or a comparison of two options, after which there is no button.
- `optionsOf` in `any-of.ts` sorts once for a reading, since to sort costs as much as to count anew. The order by the number is made for the one open filter alone, and not for all of them at every narrowing.

**What proposal 12 is not.** The list is a brick for a set of attributes, and not the look of a preview or of a card. A preview is drawn so that it answers the questions a person opens it with, and a card of a list is most often drawn by the project too; the pairs are what a card is by default, and one of the parts of a preview. The documents push the other way now, and change with the code:

- `packages/forms/docs/values.md` opens with a preview that shows the same fields as its form: say first what a preview is for, and then what the list is taken for;
- `packages/collection/docs/values.md` has a card of one's own as an exception, "when a record reads better otherwise": it is the usual way, and the pairs are the start;
- `packages/ui/docs/choosing.md` says that the kit has no component for a name and its value: name the new one, and what a preview is built around.

With proposal 2 goes a change that nobody sees: `focus-first-error.ts` of `@verstat/forms` and `useFocusFirstError` of the kit become one, in the kit. The first of them can do more: it opens a folded section and knows several forms.

## The check

On 2026-12-28, on the pages of the site and in the demo.

- **In Chrome:** at 1280, 1024, 768 and 375 px, in both themes, in English and Ukrainian, and the demo in Russian; by the keyboard; a reading that failed, a form that is read, a changed form left by each way.
- **On the simulator of an iPhone 17 with iOS 27,** by the real gesture: a changed form asks after a swipe, with the keyboard open too, and the sheet comes back whole under the question; an untouched one closes; a third of the way down goes back. The search in a filter and the choice of its order work over the keyboard.
- **Not seen:** a real phone, VoiceOver by ear, Windows.

Found by the check and mended with the rest: a form that was swiped stayed half out of the screen under its own question; "00:00" of a period ended with an ellipsis for want of a pixel; at 1024 px the row kept for the buttons of the strip stood empty, so there they stand by the title; at 768 px "Filter" went under "Table settings", and the search gives way now.

Then the code was read by an agent that hadn't written it, and six more were mended: in the panel of a chip "Clear" and "Done" went under its edge, since Chrome doesn't shrink the middle of a `<fieldset>`; a long filter had one scroll inside another, and its last options couldn't be seen; a value of an enumeration without a tone lost its ellipsis; the search of a group didn't read labels from `getItemLabel`; it took the id and the error of the field around it; and the focus was lost after "Try again" in the line of the count.

## Put off

17: a field that only a filter needs has no column, and a form that stands on a page without a window. Both only add, so they break nothing after a release.

## The order of the work

1. The code, a package at a time from the bottom: the kit, then forms and dataset, then the collection. Proposals 1, 9 and 14 touch the same panels and are made together; 2 and 6 touch the same opening of a form, and are made together.
2. The decisions go into [0081](../../docs/decisions/0081-forms-from-a-model.md), [0082](../../docs/decisions/0082-parts-for-showing-records.md) and [0083](../../docs/decisions/0083-collection-of-records.md), and into the documents of the packages, in the commits of the code, with changesets for the kit, the only one of the packages here that is on npm.
3. The check: the same pages, widths, themes and languages, the keyboard, the simulator of an iPhone.

<a id="before-deletion"></a>
## Before the directory is deleted

- [x] Every proposal is made, or refused with a reason; 17 is put off.
- [x] Each decision is in `docs/decisions/`, and the documents of the packages say how it works.
- [ ] A real phone and a screen reader by ear have seen the result, or the gap is named.
