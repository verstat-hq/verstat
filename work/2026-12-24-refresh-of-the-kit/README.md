---
type: task
description: The refresh of the kit, @verstat/ui, which the maintainer opened on 2026-12-24 — what they asked, what the audit and the measurements of the kit found, the parts of the work with a proposed order, what a project should be told about building on the kit, and when the finished look goes into `main`. The answer to a press is released, and so is the look, in 0.4.0, on 2026-12-26. Read before working on the look of the kit, its answer to a press, its missing components or its guidance for projects.
branch: main
snapshot: main@cdeb99e 2026-12-24
related: [docs/research/design-systems/README.md, docs/research/press-feedback.md, docs/research/kit-audit.md, docs/research/look-of-the-kit.md, docs/decisions/0045-design-system.md, docs/decisions/0048-input-and-gestures.md, docs/kit/making-a-component.md]
---

# The refresh of the kit

**Goal.** Decide what of the kit is refreshed after the research into design systems, and what a project that builds on the kit is told; then do it in parts.

## Statement

The maintainer's words of 2026-12-24, retold:

- Record the research first. Then look, as a separate step, at what the kit has now, which approaches are written down, whether a project that builds on the kit needs guidance, and what in the kit has to be refreshed.
- This is not a decision to make everything anew, though large changes are possible: that is to be seen.
- The first thing they don't like is the answer to a press. They like the ripple of Vuetify: at every press it is clear what was pressed, at once. The kit has nothing like it. It is one example; the analysis has to go deep.
- After trying the answers to a press by hand: each of them has a right to exist. And a card has to be among what is tried, since it matters much: with a picture, a text and buttons of its own, such as three dots and actions below, while the whole card is clickable too and leads somewhere, to a passport or a preview.

- After the trial, of the answer to a press: all three ways in the kit, a wave by default, of medium strength by default.

- Of the defects of finding 3: fix the focus that is lost after a window closes, the disabled picker that can be cleared, the button in a cell that opens the row, and the sheet that tells of its end before its animation. A form with no way out but saving is the mistake of who uses the kit, so it goes into the rules for projects, not into the code. The pickers that don't open from the keyboard and by their icons, and `required`, are to be shown first. Shown, they were to be fixed too. A release comes next, and the rest after it.

- Of 2026-12-25, of what comes after the release: begin with the look. First an analysis of the decisions there are, what in them is outdated and what has to change; and everything it finds is shown, in a browser or in another way, not only told.
- Of the same day, after the analysis: go through its sections one by one. They approve each, or ask for changes; a change is made in the sketch at once, and what is approved is marked.
- Of the same day, with the look and the demo done: the branch goes to `origin`, and isn't merged yet, since other packages are on their way into the framework. **The look goes out before the UI by model moves here:** first the branch is merged and released, then the repository the framework came from updates to it, and only then the UI by model is moved, on top of the new kit.
- Of 2026-12-26, after the toast and the menu: go on with the sketch of an empty state and a skeleton, for now without a selection of rows.
- Of the same day, of that sketch: it is fine as a whole, and can be made. How a skeleton moves has to be a parameter, with all three of the ways, and breathing by default. In an empty state the icon stands in a circle. They agree with the rest.
- Of the same day, after that: do the fifth part, the document for projects on which component to choose when, with short rules in the digest, and then stop.
- Of the same day, after the fifth part: bring `main` into the branch, solve the conflicts, and check that the documentation of the packages keeps the boundary between what is internal and what a consumer reads.
- Of the same day, after that: prepare the release of the new version. Of the preparation they agreed to begin with what is done in the branch, without a push to `main`: the notes, the rehearsal of the update, and a guide to updating an application.
- Of the same day, after the preparation: the branch goes into `main`, and `@verstat/server` goes out in the same version, 0.4.0. Proposed with it, and not refused: if a trial installation shows a defect that isn't quickly mended, the server waits for the next version, and the kit doesn't.
- Of the same day, once it had joined: this work keeps to the design system, and the server and the publication are led elsewhere. Of what is left in the kit they chose the small defects first, before the missing components and the libraries under the kit: a name for a choice without a visible label, items of an interface, the reason of a disabled action in a toolbar and in a preview, the name of the preview's menu, and a button beside a strip of segments. All five are mended the same day; the last by a word in the document, since the row decides who is narrowed ([0077](../../docs/decisions/0077-small-choices-in-components.md)). Two more, noticed on the way, are mended after them, for the version after 0.4.0: `aria-label` of `Select` was dropped without an error, and on a phone `…` of a preview with three long actions stood alone in a second line.

Out of this task until the maintainer decides: any change of the code of the kit but the answer to a press, with the clickable card, and the defects named above.

## Where it stands

The research and the audit are done, and the first part of the work, the answer to a press, is in the kit since 2026-12-24 ([0060](../../docs/decisions/0060-answer-to-a-press.md)). The second part, the defects of finding 3, is done the same day; the form that can only be saved became a rule for projects. The other parts wait for the maintainer. In force are [0045](../../docs/decisions/0045-design-system.md), a design system after Material Design 3, and [0048](../../docs/decisions/0048-input-and-gestures.md).

Both parts are released in 0.2.0, on 2026-12-24. From 2026-12-25 to 2026-12-26 the work went on in the branch `refresh-ui`, in a working copy of its own beside the repository, because other packages were moved into the framework in `main` at the same time. The maintainer decided so, and joined it to `main` on 2026-12-26.

The third part, the look, was analysed on 2026-12-25: [the look of the kit](../../docs/research/look-of-the-kit.md) holds each decision against the code of that day, with what to keep, what was outdated and what was proposed. Each finding was shown to the maintainer as a pair, "now" and "proposed", on the kit's own components, with a working screen in both looks. They approved every section, and then asked for the whole of it at once: to carry out every change gradually, checking each again, to hold the kit against the approved page, and to build a test project that uses every component, if possible with a switch between the old kit and the new one. So the groups are no longer shown one by one, and the project shows them together.

The kit is held against the approved page by building that page, and its working screen, once more on the kit alone, without the styles of the sketch, and comparing pictures of every sample in both themes. What differs, on purpose:

- The track of segments under a finger is 44 px high, as a control, and not 52: section 12 says "as high as a control", and the sketch hadn't followed it.
- The title of a message has 14 px and the weight of an emphasis, not 16 px: the six roles of the text have no such size but for the title of a card.
- The buttons of a preview stand on the line of its title, and not 14 px to the right of it.
- A number of a module that calls to look, `badgeTone: "signal"`, is red by its name too, on a desktop, and not only on its icon: else it would call only on a phone. It is a property the product turns on.
- The records of a phone in one panel, with hairlines between them, are a layout of the page and not a component: a product makes it, or the test project shows how.

The defects seen while those of finding 3 were fixed are gone with the look: the label of a group of choices is its name for a screen reader; an open `BottomSheet` takes the focus; a search in `Select` no longer lays rows of different heights over one another.

The test project, now the demo of the kit, `demo/`, showed what the stands couldn't: the cards of a choice that covered the next field, a row of totals without its line over a pinned column, pale days of another month inside a period. That was of the look, and is fixed. What it met that is older than the look was fixed after it, on 2026-12-25, by the maintainer's word:

- `Card.Media` took `children` by its type and didn't draw them. They lie over the picture, or are the media where there is none.
- `defaultTheme` of `ThemeProvider` won over the theme a person has chosen, at every reload. The choice wins, and only a choice is kept.
- A `Table` with totals and `insets.bottom` showed rows under its row of totals. The ground of that row goes down to the edge.
- The numbers and the unit of an axis of `TimeSeriesChart` took the color of its line, and two of the colors were too pale for a text: 4.4:1 and 2.8:1. They are a quiet text, with a mark of the color beside the unit.
- `RadioGroup` found the label and the value of an option by themselves, and dropped its description without a word when `itemDescription` wasn't given. It finds that too.
- `Popover` wrapped its trigger in an `inline-flex` box, so a row as wide as its place couldn't open it. Nothing is around it now. The public menu came with part 4.
- `onChange` of `Select` and `SegmentedControl` gave `any`. It gives a value of the type of the state, and `RadioGroup` does the same.

- The research: [design systems](../../docs/research/design-systems/README.md), with the trial of three looks, and [the answer to a press](../../docs/research/press-feedback.md), with the measurements of the kit.
- The state of the kit, element by element: [the audit](../../docs/research/kit-audit.md).
- The decisions about the look, held against the code: [the look of the kit](../../docs/research/look-of-the-kit.md).

**The trial of the answer to a press,** made on 2026-12-24 for the maintainer to press on a phone: one screen, with buttons, rows, chips, switches, a calendar, a bottom navigation and clickable cards with buttons of their own, that answers in four ways, each in three strengths, 10, 17 and 25 % of `currentColor`. The ways are the kit as it is, a wave from the finger, an even layer, and the layer with separate buttons shrinking to .97. The page is outside the repository. The maintainer chose all of the three new ways, as a setting of a product. What its mechanism showed, in Chrome with the emulation of a phone and in Safari of iOS 27.0 on the simulator:

- One set of listeners on the document serves every pressed element, by a `data-` attribute; the element draws nothing itself.
- On a button the answer starts with the finger down. A row or a chip waits 80 ms, so a scroll that starts on it lights nothing; a touch shorter than that is answered when the finger leaves.
- However short the touch, the answer stays 200 to 320 ms and then fades. At the middle strength a filled button reaches a ΔE of 17 to 22 and is seen for about 0.3 to 0.5 s; the kit's own was never seen.
- A scroll event can cancel the wait of a touch that still ends in a click, and then the answer is lost: the click has to bring it back.
- A clickable card with buttons on it works when the card is not a button around buttons: its title is the button, stretched over the card by a pseudo-element, and the other buttons lie above it. (In the kit the card has a button apart from the title, which lets the pointer through, so that a card without a title is clickable too.) A press then answers on the innermost pressed element alone, the card's layer lies under its buttons, and Enter on a button of the card does only what the button says. The price is that the text of the card can't be selected.

<a id="release"></a>
## Before it is released

The branch joined `main` on 2026-12-26; its decisions are 0072 to 0077. It is released in 0.4.0 the same day: the middle number rose, since the notes name breaking changes.

- [x] The documents of the packages hold what a project uses: [0077](../../docs/decisions/0077-small-choices-in-components.md).
- [x] The guide to updating an application, which stood only in [0050](../../docs/decisions/0050-update-of-an-application.md): `packages/ui/docs/updating-an-application.md`.
- [x] The update from 0.3.0 is rehearsed by the notes alone, on 2026-12-26: an application on 0.3.0 from npm, with a palette, a translation of the kit, menus and messages of its own and tests, moved by an agent that knew nothing but the packages. Its gate passed, and the notes were mended by what it met: a script that parsed the hex of a role drew in black, a disabled button of its own no longer faded, a list of cards became a white block, and the steps came in an order in which some were done twice. The notes now go from the types to the look, and the preview no longer says "Record not found" of a record just deleted from it.
- [x] The maintainer has looked at the demo, and accepted it on 2026-12-26.
- [x] The branch joined `main` by a rebase, without its merge commit, and with the same files.
- [x] `@verstat/contract` and `@verstat/api-client` have a trusted publisher, attached on 2026-12-26 with the maintainer's agreement when the release was ready ([releasing](../../docs/releasing.md#the-release)). The workflow published both through them.
- [x] The release pull request is read whole, and merged on the maintainer's word, on 2026-12-26.
- [x] `@verstat/server` is made public with the changeset of its first release. On 2026-12-26 it was installed from its archive in a clean project by its `install.md`, with the code of its documents as it stands there: the type check, the migrations, the tests on a real PostgreSQL, a running server, a sign-in and the records of two people, and the check of its digest all did what the documents say.
- [x] `@verstat/server` is published by hand, on the maintainer's word of the same day, before the pull request was merged ([the first publication](../../docs/releasing.md#the-first-publication-of-a-package)).

## The review of the look, section by section

The sections are the rows of [the look of the kit](../../docs/research/look-of-the-kit.md), with their numbers; the last one is its list of what to keep. "Approved" means the proposal as the maintainer saw it in the sketch, with the changes named beside it. An approved section is not in the kit yet: it goes into a decision that changes 0045 or 0051, and then into the code.

| Section | State |
| --- | --- |
| 1. Ground | approved, 2026-12-25: the page has a ground of its own, slightly tinted by the main color; cards, tables and windows are always lighter than it, in the dark theme too; a hairline and a light shadow in place of the visible border |
| 2. Palette | approved, 2026-12-25: a product gives one color; the kit derives from it the ground, the greys, the borders, the selection and the colors of the dark theme; a color too light for a text to be read is darkened, which they were told turns yellow into brown on a button; one dark enough stays exact; any role can still be set by hand |
| 3. Shadows | approved, 2026-12-25: three levels by meaning, a panel, a menu, a window, each a hairline and a soft shadow downwards; in the dark theme a menu is also lighter than the panel under it; the pointer over a button or a clickable card changes its color, never its level. They asked whether three are enough. They are: every shadow of the kit falls on one of the three; a toast and a dragged card, when they come, take the level of a menu; a level is easy to add later and hard to take away |
| 4. Text | approved, 2026-12-25, with six roles: 24, 18, 16, 14, 13 and 12 px. The last one is their change: 12 px is allowed where it does no harm not to make the text out, as in the red number on the icon of notifications, while everything that is read, a status too, keeps 13 or more. The red of that number comes out pink in the dark theme: to be settled in section 7 |
| 5. Touch | approved, 2026-12-25: three sizes of a control, 36, 44 and 52 px on a phone, 28, 36 and 44 on a desktop; on a phone a small one answers in 44, and the days of a calendar, segments and rows with a checkbox are 44. Found after it, and approved with section 6: a tablet takes the sizes of a phone in both orientations |
| 6. Rows | approved, 2026-12-25: 36 px by default on a desktop, 48 on a tablet, a list on a phone, as before; a product can still turn `standard` on |
| 7. Statuses | approved, 2026-12-25: five tones, `info`, `warning`, `error`, `success` and `neutral`, the same for a badge and a message, apart from the color of a product; a red of its own for the number on an icon, the same in both themes. After their question a tone is named by its meaning, and not by an example of a status, as "done" was; which status takes which tone is for the product to say |
| 8. Side panel | approved, 2026-12-25: it lies on the ground without a border; the active item is raised, with the color on its icon only, and a stroke marks the active tab; the header of a workspace is a quiet label, a hairline in the collapsed panel; 14 and 13 px; `aria-current` on the active item. With one correction, for the whole kit and made a rule at their word: the cursor always says what will happen, [rule 11](../../docs/kit/making-a-component.md#the-prohibitions). The sketch follows it; in the code of the kit twelve components don't yet, row 8 of the analysis names them. Asked whether to mend the code at once, they chose section 9 first |
| 9. Focus | approved, 2026-12-25: one outline for everything, 2 px of the main color; with a gap of 2 px around what stands by itself, on the border of a field, inwards in rows, segments and items; red in a field with an error |
| 10. Disabled | approved, 2026-12-25: what is pressed fades, to .45 and once; words and values stay readable, with a contrast of 4.5 or more, the value of a field on a grey ground without a border; what is checked stays checked; the cursor is `not-allowed`, now in [rule 11](../../docs/kit/making-a-component.md#the-prohibitions) |
| 11. Floating panels | approved, 2026-12-25: one panel, one row and one way to appear for every menu, the list of `Select` among them; the chosen row has a check and no fill; a sheet on a phone, as before. With their notes on `Select`: a line of search over the rows, rows of two and three lines, and icons. So a long name wraps to two lines, with a caption of one under it, instead of being cut; the icon and the check stand at the first line. An icon of an item is a new property of `Select`, for the code. They said they may come back to it |
| 12. Repeats | approved, 2026-12-25: one track of segments as high as a control, its chosen segment lighter than the track in the dark theme too; one quiet number by a name, and a number on an icon red only where it calls to look; the buttons of windows and pickers are `Button`. At their word it is a rule for the whole kit as well: a component is built of the parts the kit has, [rule 12](../../docs/kit/making-a-component.md#the-prohibitions) |
| 13. Motion | approved, 2026-12-25: three durations, 100, 160 and 240 ms, for a color, for what appears where it stands and for what travels from an edge; what goes takes the step below; two curves; with reduced motion everything appears by its opacity alone; a control changes its color and shadow, never its box. The sheet of a phone became twice as fast, 240 ms for 500: they were told that 300 is ready if it feels abrupt on a real phone, where it hasn't been tried |
| 14. Font | approved, 2026-12-25: Onest by default, in the weights 400, 500 and 600; one font for the text and the titles, with a setting for the titles; a product sets its own font, that of its titles and the weights. Shown first with Inter proposed; they tried the three on a phone and on a desktop and found it hard to choose: in Onest the 1 has no foot, Nunito Sans isn't as bold, Inter is perhaps a little easier to read. So the three were put on even terms, and Onest is proposed. They also asked whether two fonts are worth it, one for the text and one for what is accented; proposed is one by default, with a setting for the titles. The choice doesn't weigh much, they said: a product can set its own |
| 15. The model | approved, 2026-12-25: the look is described by the kit's own rules, no longer after Material Design 3; what they don't answer is looked up by the question: Material Design 3 for the roles of color and the way from a phone to a desktop, Vuetify for the parts of a component and its paddings, Cloudscape for tables, filters and deletion, GOV.UK for the errors of a form, Carbon for a window or a page and for hidden or disabled |
| 16. What to keep | approved, 2026-12-25, with the order of the work after it: the decision, the foundation in the code, then the components by groups, each shown on the stands before the next one; the defects found on the way go with their group; one release for the whole look, once every group is done |

## Findings

As the audit found them; what is fixed since is in "Where it stands".

**The kit doesn't need to be written anew.** Its layers hold: the roles of color, the providers, the shell, the table, the pickers. What it lacks is a shared layer of behavior and sizes under its components, and several components.

1. **The answer to a press is missing, as the maintainer says.** 55 of 95 measured elements don't change when pressed on a phone: the bottom navigation, the side panel, tabs, choices, groups, columns of time. The main button changes only its shadow. Where there is a change, it takes 200 ms to come, longer than a short touch. Decision 0045 promises layers of states for a press; the code gives them to the outlined and text buttons and a few others.
2. **There is no place to add it once.** 63 `<button>` in 32 files each draw their own states. The windows and `PickerWrapper` draw their buttons by hand, beside `Button`.
3. **Defects of behavior, whatever the look.** Checked in a browser: the focus is lost after `Modal`, `SideDrawer` and `Confirm` close; the pickers of a date, a time and a duration don't open from the keyboard, nor by a click on their icons on a desktop; two quick touches on a `Button` select its text on an iPhone. Checked by a test in a simulated DOM: in a `Card` with `interactive`, a click on a button inside also fires the click of the card, and Enter on that button fires only the card's, while the button does nothing; the document of `Card` shows such a card as its example. Read in the code: a disabled picker can be cleared; `FormShell` with only a primary action has no way out but saving; a click on a button in a cell also opens the row; `required` doesn't reach the field; `BottomSheet` reports the end of its exit at its start.
4. **A phone gets the sizes of a desktop.** `Button`, the fields and the buttons of windows are 40 px, the days of the calendar 36, the rows of choices about 30, the columns of time 32. No control changes its height by the layout.
5. **The same thing is drawn in several ways:** 12 sizes of text with no scale, five looks of the focus, three opacities of a disabled element, five looks of a floating panel, three of a segmented control, six of a counter. The curves of motion are declared, and no component takes them. Nothing follows the setting of reduced motion.
6. **The look the maintainer leaned away from is the kit's:** thin borders around everything, grey containers darker than the ground. The third look of the trial has the reverse, white panels on a tinted ground. Rows of 36 px are there already, as `density="compact"` of `Table`.
7. **Components that a business application expects are absent:** a toast with an undo, a public menu, an avatar, an item of a list, a header of a page, an empty state, a public skeleton, a selection of rows, a search with a server, a range of dates without times. The whole list is in the audit.
8. **A project's agent is told how to call a component, and seldom which one to choose.** The digest of the kit holds two rules, on roles and on five modules. Which window to open, which button to take, how to confirm are written, but scattered over the documents of components; one of them contradicts the kit, on the look of "Cancel". When an error shows, what follows a save, confirm or undo, the empty and the loading states, the density and the layout of a page are answered nowhere.

## The parts of the work, in the proposed order

1. **The answer to a press.** Done, but for the last sentence of this item: the hand-made buttons of the windows got the answer and kept their look. One shared mechanism for everything that is pressed, by which each component stops drawing its own states: it answers in the frame of the touch, stays seen for about 250 ms however short the touch, doesn't light a row while the page scrolls, answers on the innermost pressed element alone, as on a button of a clickable card, and is quieter under reduced motion. The shape of it, a wave from the finger or an even layer with a slight shrink, is chosen by feel on a phone. The hand-made buttons of the windows become `Button`.
2. **The defects** of finding 3. They need no choice of a look, and can go beside the first part.
3. **The look.** Decided in [0072](../../docs/decisions/0072-look-of-the-kit.md), and brought to the code in this order, each group shown to the maintainer on the stands before the next one:
   - [x] The foundation: the colors from one color of a product, the shadows, the radii, the text, the sizes by the hand, the font, the durations and the curves, the focus, the cursor, the disabled look, less motion. The grounds and the shadows of every panel, menu and window took their new roles with it.
   - [x] Buttons and fields: the placeholder, which was too pale at 2.8:1 in the light theme and 3.8:1 in the dark one, the sizes of text and the paddings in them, the numbers by a name, the labels of segments that wrap.
   - [x] Choice and menus: one panel and one row for every menu, `Select` with its search, names of two lines, icons and captions, the arrows in `SegmentedControl`, the days of a calendar for a finger.
   - [x] Windows: `Button` in `Modal`, `BottomSheet`, `PickerWrapper` and `PreviewActionBar`, the motion of what appears.
   - [x] The table: 36 px by default under a mouse, digits of one width in sums. The tones of a badge and a message.
   - [x] The navigation: the side panel, `aria-current`, the numbers on icons.
   - [x] A test project on every component of the kit, which compared the new look with that of 0.2.0 and then stayed as the demo of the kit, on the kit of the repository alone: `demo/README.md`, [0073](../../docs/decisions/0073-test-project-on-the-kit.md).
4. **The missing components,** by what a screen needs first: a toast with an undo, a menu, an item of a list, a status with a name, an empty state, a skeleton, an avatar, a header of a page, a selection of rows. Begun on 2026-12-25 by the maintainer's word, in this order, each first as a sketch they approve in a browser, as the look was:
   - [x] A toast and a menu: [0074](../../docs/decisions/0074-toast-and-menu.md), in the kit since 2026-12-26.
   - [x] An empty state and a skeleton: approved by a sketch, and in the kit since 2026-12-26 ([0075](../../docs/decisions/0075-empty-state-and-skeleton.md)).
   - [ ] A selection of rows. Put off by the maintainer on 2026-12-26, until they come back to it.
5. **The guidance for projects.** Done on 2026-12-26: `packages/ui/docs/choosing.md`, a section of the digest, and [0076](../../docs/decisions/0076-choosing-a-component.md). An agent tried it on an application of its own; `Button` with `asChild`, which threw, is mended on the way. As it was proposed: one document of the package on choosing and composing, for the questions of finding 8, and the few rules that every session has to know in the digest. It is written together with the parts above, as each settles its question.
6. **The libraries under the kit.** `Select`, the menus and the segmented control are made by hand and lack a part of the keyboard; vaul has no maintainer. React Aria or Base UI is chosen by a prototype on an iPhone, a range of dates in a sheet with the keyboard open. It can wait until the parts above, unless a missing component needs it first.

## The toast and the menu: the sketch

Shown to the maintainer on 2026-12-25 as a page to try in a browser: both components inside a copy of the demo, in the rows of the orders, on the cards of the clients, by a right click, over an open window, on a desktop and on a phone. They approved it on 2026-12-26 as it was proposed, and asked for a line that shows the time left, optional. The decision is [0074](../../docs/decisions/0074-toast-and-menu.md); what follows is the proposal as it stood.

Proposed for the toast:

- It tells of what is done, and asks for nothing. A question stays with `useConfirm`, an error of a form with `Alert`. What can be undone is done at once, with an undo in the toast, in place of a confirmation; what can't be undone is still asked about.
- One text, at most one action, a ✕ on a desktop. An icon only for a success, an error and work that goes on; the toast of work that goes on turns into its result.
- 5 seconds; 10 with an action; an error stays until it is closed. The time stands under the pointer, with the focus in it and in a hidden tab.
- A dark ground in the light theme, and in the dark one a ground lighter than all that floats. A white one, tried beside it, is lost on white panels.
- At the bottom left of the working area, above a toolbar and the navigation of a phone. The center has the toolbar, and the right has the buttons of windows and panels.
- Up to three at once, each with its undo; on a phone the last one covers the others, whose time stands. One at a time, as Material Design and Vuetify have it by default, is there to compare: the second undo comes when its moment has passed.
- From the keyboard `F6` goes to the toast and `Esc` closes it. On a phone it is swept down or aside.

Proposed for the menu:

- One list of groups of items, drawn as a panel at a button, a panel at the pointer by a right click, and a sheet on a phone, as [0072](../../docs/decisions/0072-look-of-the-kit.md) says of every menu. It is made of `MenuRow` and `MENU_PANEL`.
- An item: an icon, a name, a second line, a key at the right edge. A group: a title, a choice of one or marks; marks leave the menu open.
- What can't be done now stays in its place, can be reached by the arrows, and says why in its second line.
- What destroys stands last, after a line, in red.
- No menus inside menus: a group with a title does it, and a phone has no place for them.
- The menu of the browser stays on links, in fields, on selected text and with `Shift`.

Learned from the sketch, for the code:

- A press on a toast is a press outside for a window of Radix, and closes it. Stopped before `document`, but after the listener of React on `body`, or the toast itself doesn't see the finger.
- A right click needs the row of `Table` under it: the sketch finds it through a cell, and the table should give it.
- `aria-disabled`, not `disabled`: a disabled button can't be reached to read why.

## The empty state and the skeleton: the sketch

Made on 2026-12-26 as a page to try in a browser: a copy of the demo on a copy of the kit, where the records of each screen can be arriving, read again, absent or failed to load, on a desktop and on a phone. The maintainer approved it the same day, with the way a skeleton moves made a parameter, and it is in the kit: [0075](../../docs/decisions/0075-empty-state-and-skeleton.md).

What there is now: `emptyText` of `Table` and `VirtualList`, a line of grey text; private placeholders in both, three bars in every row whatever its columns; a line of text in `PreviewShell` for loading, for an error and for a record that isn't found. [0054](../../docs/decisions/0054-table-and-virtual-list.md) says that the look of loading was never confirmed.

Looked at for it: Cloudscape, Carbon, Primer and Atlassian on empty states; Carbon, Cloudscape, Fluent, Primer, Atlassian, Nielsen Norman Group and Vercel on loading. They agree on most of what follows. Where they don't: Carbon takes the table away when it is empty, Cloudscape keeps it, and the proposal takes each where it fits.

Proposed for the empty state, `EmptyState`:

- It says what isn't here, why, and what to do: a title, a line or two, one action, at most a quieter second one. An icon of what would be here, in a circle.
- The cases aren't alike. **Nothing yet:** it stands in place of the whole list with its filters, and its button is that of the screen, by the same words. **Nothing found:** under the header of the table, with the search and the filters in place, and a button that clears them. **Failed to load:** in the tone of an error, with a button to try again; it never looks as if there were nothing. **No access:** says whom to ask. **All is done:** good news, without a button.
- Its button is `tonal`: the filled one of the screen stays the only one.
- Two sizes: for a list or a screen, and for a card, a panel or a popover. In a list of choices a line of text stays.
- `Table` and `VirtualList` take it by a new property, `empty`; `emptyText` stays for a line. `PreviewShell` draws its error and its "not found" by it.

Proposed for the skeleton, `Skeleton` in a `SkeletonGroup`:

- It comes after 200 ms, so a quicker answer shows nothing. The records never wait for it: it fades in, instead of staying for a least time.
- It has the shape of what comes: in a table each block stands in its column, at its edge, in a row of the same height; a line of it is as high as the line of the text it stands for, so nothing jumps. What is known stays real: the header of the table, the title of a preview, the names of the figures of a report.
- As many rows as the area shows, paler downwards: how many records will come isn't known.
- The whole of it breathes as one, by its opacity. A gleam that runs over it and a still one are there to compare. With reduced motion it is still.
- `VirtualList` takes the skeleton of its row by `renderSkeleton`; a screen of its own layout builds one of the same cards.
- When records are read again, they stay as they are, bright and pressed as before, and a thin line runs at the top. Now they fade to .55; that is there to compare. If the reading fails, a toast says so, and the records stay.

Shown beside them, by the finding of the step before: **the edge of a pinned column** of `Table`. A hairline and a soft shade stand at it only while something lies under the column. Without it a number that is half covered reads as another one, "100" as "1". It changes the look of the table, which had been approved, so it was asked about by itself.

Learned from the sketch, for the code:

- The shade can't be a plain shadow of each cell: it makes a spot in every row. It is the shadow of a taller box, cut at the edges of the row by `clip-path`.
- After "Try again" or "Clear", the button is gone, and the focus falls to the page. The table and the list have to take it.
- `EmptyState` lies in a `treegrid`, so there it needs a row and a cell around it.
- A `role="status"` that comes together with its words may not be read out: the region has to be there before them.
- The skeleton of a table with a pinned column on a phone, and the number of rows in a list that scrolls with the page, are to be checked on a real phone.

## Questions for the maintainer

None is open.

Answered on 2026-12-27, of old browsers: no fallback colors and no guard against the hang of an old engine, only the knowledge written down: [0078](../../docs/decisions/0078-oldest-safari.md).

Answered on 2026-12-26, of the client in the demo: it opens in `PreviewShell`, a panel at the side, and not in a window in the middle of the screen.

Answered on 2026-12-26, of the empty state and the skeleton: they go into the kit as proposed, with the way a skeleton moves a parameter.

Answered on 2026-12-26: the toast is dark, stands at the left and shows up to three, the menu is as it is in the sketch, and the toast may show the time it has left.

Answered on 2026-12-25, in the review of the look above: the sketch is the direction, a palette is derived from one main color, a row of a table is 36 px by default on a desktop, and Onest is the default font.

<a id="before-deletion"></a>
## Before deleting this directory

- [x] The mechanism of the answer to a press, and why its shape was chosen, are in a decision, and 0045 and 0048 agree with it.
- [x] The direction of the look is in a decision, or its refusal is.
- [ ] Every defect of the audit is fixed, or is refused with its reason.
- [x] The guidance for projects is in the documents of the package, and its short rules in the digest.
- [ ] Every number of this task that is referred to from elsewhere has a new address, and the references are rewritten in the same change.
