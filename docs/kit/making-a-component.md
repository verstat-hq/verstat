---
type: guide
description: How a component of the kit, @verstat/ui, is made in this repository — the boundary by the four questions first; the anatomy, for which one looks in Vuetify first, the parts of a component, their names and their paddings, with the three parts of the windows and where they depart from it; the prohibitions, from the roles of the kit instead of raw colors and radii, texts from the props or the kit's dictionary, no outer margin, semantics and a touch area of 44 px, native attributes and forwardRef, one component to a file, the portal of a panel inside a modal, the content of a product shown as it is, the cursor that says what will happen, to a component built of the parts the kit has, never of copies of them; the folders, the steps, with a check on content that isn't yours, a sample component, and its document, checklist, stand and place in the demo. Read before adding a component to the kit or changing one.
related: [docs/kit/README.md, docs/kit/stands.md, demo/README.md, docs/finishing-a-task.md, docs/package-boundaries.md, docs/decisions/0034-strings-of-the-kit.md, docs/decisions/0043-package-boundaries.md, docs/decisions/0045-design-system.md, docs/decisions/0058-own-logo-of-a-product.md]
---

# Making a component of the kit

How a component of `@verstat/ui` is made. Projects don't get this document: what a project follows with the kit is in the kit's digest and documents.

## First, the boundary

Before you write a component, ask the four questions of [the boundaries](../package-boundaries.md), in order. A component that carries the meaning of a product, goes to a server, holds the session or the tenant, or works from the description of a model is not a component of the kit, whatever its size. The kit takes values and gives events through its props, and knows no data ([0043](../decisions/0043-package-boundaries.md)).

## The anatomy, after Vuetify

What parts a component has, what they are called and how they are padded is looked up in Vuetify first, by the maintainer's word of 2026-12-24: "If there are questions somewhere about how to set the paddings, how to make it, what it is called… The anatomy of a component. Look in Vuetify" ([0045](../decisions/0045-design-system.md)).

1. Before you name a part of a component or set its padding, find the component in Vuetify. Its parts are in the section "Anatomy" of its page, `https://vuetifyjs.com/en/components/<name>/`. Its paddings are in its source, `packages/vuetify/src/components/V<Name>/_variables.scss` and `V<Name>.sass` of `https://github.com/vuetifyjs/vuetify`. A part may belong to another component: a dialog there is a container, and its parts are those of the card in it, while `VDialog.sass` pads that card.
2. Take from it the parts, their names and how their paddings relate, not its code: the sizes stay on the grid of 4 px, and the look on the roles of the kit.
3. Where the kit departs from it, say how and why: in a comment, or here when it concerns several components.
4. Call a part by one name in the comments, in the document of the component and in its new props.

The paddings and the names set before that day haven't been compared with Vuetify, but for those of the windows and of the fields in the head of `DateTimeRangePicker`. A field with an icon, `Input`, is known to depart from it: its text is 12 px from the icon, as far as the icon from the border, where in Vuetify it is 6 px to 12; only in that head it is 8.

### The windows

`Modal`, `SideDrawer` and `BottomSheet` are containers of the same three parts. A part that isn't given takes no place.

| Part | In Vuetify | In the kit |
|---|---|---|
| Title | `v-card-item` with `v-card-title` | `title`, with the ✕ in its row; in `SideDrawer`, `header` under it |
| Content | `v-card-text` | `children` |
| Actions | `v-card-actions` | `primaryAction` and `secondaryAction`, or `actions`; in `SideDrawer`, `footer` |

The padding of the content is its own, whether there are actions or not: nothing above, where the title has its own, and below as much as at the sides. In Vuetify it is `16px 24px 24px`, with 0 above after a title. The content scrolls, and its padding with it.

Where the windows depart from Vuetify:

- **The title wraps, and breaks a long word,** rather than ending in an ellipsis on one line. The title of a confirmation is the question itself, with the name of a record in it, and has to be read whole.
- **The content of a sheet has 16 px at the sides and below,** not 24, which `v-bottom-sheet` has as a dialog: 16 px are the sides of a screen in the layout of a phone in `AppShell`, as 24 are in that of a desktop. Without actions, the padding below is no less than the safe area of the screen.
- **`header` and `footer` of `SideDrawer`** keep their names: another name of a prop would break the products that use it.

## The prohibitions

1. **Only the roles of the kit.** No radius in pixels, such as `rounded-[10px]`; no raw radius, such as `rounded-md` or `rounded-lg`, where the element is of one of the roles; no color by its value — hex, `rgb()`, an arbitrary `bg-[#ffffff]`; no raw palette of Tailwind, such as `bg-neutral-*`, `text-slate-*` or `bg-black/50`.
   - The radius by its role: `rounded-control` for what is entered or pressed, `rounded-container` for surfaces and containers, `rounded-menu` for what goes around controls 4 px from its edge, `rounded-compact` for small plates, `rounded-pill` for circles, dots and pills.
   - The height by the hand: `h-control-sm`, `h-control` or `h-control-lg`, never `h-10`; what else is smaller under a mouse, by the variant `mouse:`. The shadow by the meaning: `shadow-panel`, `shadow-menu`, `shadow-window`. The text by its use: `text-page-title` to `text-counter`. The motion by `duration-quick`, `duration-near` or `duration-far` with `ease-enter` or `ease-exit`, on named properties, never `transition-all`.
   - The colors by their roles: `bg-surface` for a panel and `bg-raised` for what floats, with `text-on-surface`, `bg-primary` with `text-on-primary`, `border-outline` for the border of a control, `border-outline-variant` for a divider. `bg-scrim` takes no fraction: its transparency is in the role, set once for each theme.
   - Every role: "The tokens" in `packages/ui/docs/ui.md`. Why: [0045](../decisions/0045-design-system.md), and what each looks like: [0072](../decisions/0072-look-of-the-kit.md).
2. **No text in the code.** A text a person sees — a label, a placeholder, a message, the name of a button for a screen reader — comes from the props, or from the kit's own dictionary, `packages/ui/src/locales/`, in a section of the component, with a key in every language it ships ([0034](../decisions/0034-strings-of-the-kit.md)). The kit reads no namespace of an application. The one text written in the code is the English fallback of `DefaultErrorFallback`, the screen that may have come because the dictionary failed ([0039](../decisions/0039-languages.md)); a message to a developer, such as `throw new Error(…)`, is not text for a person.
3. **No outer margin on the root.** A component sets its inner paddings and its own size, never `m-4` or `mt-2` on its root element: where it stands is its parent's business, and a margin of its own makes it unpredictable in a grid.
4. **Semantics and access.**
   - Nothing is pressed without its role: a button is a `<button>`; a `div` that is pressed needs a `role`, `tabIndex` and the keys Enter and Space.
   - A button doesn't hold other buttons: a screen reader takes what is inside a button for its text. A surface that is pressed whole and has controls on it is a box with a button of its own over it, as `Card` with `interactive` is.
   - The outline of the focus comes from the base layer of the kit's CSS, and a component writes none: no `outline-none` on what takes the focus, no `focus:` and no ring of its own. It lies around an element, and inside one marked `pressable("cell")` or `pressable("item")`, whose neighbors are close, a row, a tab and an option; on the border of a field. A native field that is hidden, as in `Checkbox`, gives its outline to the mark that stands for it: `packages/ui/src/primitives/selectors/choice-variants.ts`. Where a product's content reaches the edges, as in `Card`, the outline is a layer over it, a pseudo-element: positioned content covers an outline.
   - What is disabled stays readable. The words keep their color or turn to `text-on-surface-variant`, a field takes a grey ground without a border, and only what is pressed, a button or the mark of a choice, fades, by `opacity-disabled` and once: two opacities, one in the other, multiply.
   - A field has its label bound by `id` and `htmlFor`, and its hint or error by `aria-describedby`, as `FormField` does.
   - A required field has `aria-required`, from its own `required` or from the `FormField` around it: the asterisk is hidden from a screen reader.
   - A field that opens a panel opens it by `Enter`, `Space` and the arrow down, and by a press anywhere on it, its icons included, as `PickerWrapper` does.
   - A button without text has an accessible name, and that name is text too: from the props or the dictionary. `IconButton` requires its `label`.
   - The area of a touch is at least 44 × 44 px, without making the element bigger than its design: a pseudo-element outside the flow adds the area, as `IconButton` does with `before:size-touch`, centered on the button. The step `touch` is 44 px under a finger and `100%` under a mouse, which on an element in the flow means the height of its parent: there it comes with a size for the mouse, as `min-h-touch mouse:min-h-0`. Where pressable elements stand close, check that the area doesn't cover a neighbor.
5. **No `any`; the native attributes, and `forwardRef`.** The props extend the native attributes of the element, such as `React.ButtonHTMLAttributes<HTMLButtonElement>`, and the component passes the rest of them to it, with its `ref`; variants come from `cva`. The one exception is a component without a root element, such as a fragment of cells in someone else's grid: there is nothing to pass `ref` and the attributes to, a wrapper would break the grid, and a comment in the code says so.
6. **One public component to a file,** and each component in a directory of its own.
7. **A panel inside a modal goes there by `usePortalContainer`.** A modal of Radix locks the scroll of the page everywhere but in its own content, so a panel — a popover, a menu, a picker — portaled into `body` from inside a modal stops scrolling by the wheel, silently. Take the container of the portal from `usePortalContainer(anchor)`, `packages/ui/src/utils/use-portal-container.ts`: it gives the nearest dialog around the anchor, and `undefined` outside one, where the portal goes to `body` as usual. Keep the anchor in the state, not in a `ref`: the portal mounts in a commit of its own, and needs the render that brings it the container. The content of a modal doesn't clip the panel, so it may still go past the edges of the window. The content of the panel takes `{...panelInWindow(close)}` of `packages/ui/src/utils/panel-in-window.ts`: by it the window sees the panel, and leaves Esc and a press outside to it ([0077](../decisions/0077-small-choices-in-components.md)); add the panel to `packages/ui/src/primitives/feedback/panel-over-window.test.tsx`.

   ```tsx
   const [anchor, setAnchor] = useState<HTMLDivElement | null>(null);
   const portalContainer = usePortalContainer(anchor);

   <div ref={setAnchor}>{trigger}</div>
   <Popover.Portal container={portalContainer}>
     <Popover.Content {...panelInWindow(() => setIsOpen(false))}>…</Popover.Content>
   </Popover.Portal>
   ```
8. **What a product gives is shown as it is.** A picture, a logo, an icon or a text that a product passes in is not distorted, not recolored and not cut. The kit sets its size and its place, and fits it into them whole. When something doesn't fit, the component is mended: its document doesn't ask the product for a picture of another format or with other margins, or for a shorter text. The maintainer, of a logo, on 2026-12-24: "a project may give any icon, logo, picture. Your task is to put it in its place right, without changing it" ([0058](../decisions/0058-own-logo-of-a-product.md)). An exception is made on purpose, and the document of the component says what it does to the content. The exceptions there are:
   - the one-color `mark` of `Logo`, which the kit colors: it is asked for as such;
   - `Card.Media`, which cuts a photo to its height;
   - a name in a place of one line, such as a title of `Card.Header`, an item of the navigation, an option and the value of `Select`, a cell of `Table` or the value of `Chip`, which ends in an ellipsis when it is too long.
9. **What is pressed answers by `pressable(kind)`,** of `packages/ui/src/press/`, and draws no pressed state of its own, no `active:` class ([0060](../decisions/0060-answer-to-a-press.md)). The kinds are in [the document of the package](../../packages/ui/docs/press.md#the-kinds): `"button"` for what stands by itself, `"cell"` for one of several side by side, `"item"` for one of those in what scrolls, `"card"` for a clickable card. It stands before `{...props}`. A field that opens a panel or takes text doesn't answer: its focus and its panel do. `packages/ui/test/press.test.ts` fails on a `<button>` without it; a pressed element that is no `<button>`, such as a label or a row, it can't see.
10. **A caption can't be selected, data can.** What names a part of the interface — the label of a field, the head of a column, the caption of a panel, the value of a field that is chosen from a list — has `select-none`; what `pressable()` marks has it from the kit's CSS. What a person copies stays selectable: a value, a text, a title of a record, a hint, an error. The border, with its reasons: [0048](../decisions/0048-input-and-gestures.md).
11. **The cursor says what will happen.** Whatever can be interacted with shows by its cursor how, before it is pressed; an arrow says that nothing will happen ([0048](../decisions/0048-input-and-gestures.md)).

    | What will happen | Cursor | Where |
    |---|---|---|
    | A press | `pointer` | A button, a link, an item of a navigation or a menu, a tab, a checkbox with its label, a row or a card that is clicked, a field that opens a panel |
    | Typing, or selecting text | `text` | A field; text that is there to be copied |
    | Taking and dragging | `grab`, and `grabbing` while it is held | The handle of a row, the thumb of a slider, the handle of a sheet |
    | A change of size | `col-resize`, `row-resize`, or `nwse-resize` at a corner | The edge of a column or of a panel |
    | Choosing an area | `crosshair` | A chart that zooms by dragging |
    | Nothing now, though it is a control | `not-allowed` | Anything disabled, a field and a label among it |
    | Nothing | `default` | A caption, a ground, a row that isn't clicked |

    - Most of it comes from the base layer of the kit's CSS: the hand over what `pressable()` marks, over a checkbox and a radio, the `grab` of a slider, and `not-allowed` over what is `disabled` or `aria-disabled`. Write only what it can't know: `text`, the handle of a drag, an edge that resizes, `crosshair`.
    - It is the cursor of what the mouse is over, so check the middle of the element and its edges: a child or a layer over it may have a cursor of its own.
    - `pointer-events-none` on a disabled element takes its cursor away too: the mouse sees what is under it. The native `disabled` already keeps a button and a field from a press; where something else has to be held off, hold it off in the handler.
12. **A component is built of the parts the kit has.** Where it needs something the kit already makes — a button, a number by a name, a track of segments, the panel and the rows of a menu, a field, a spinner — it takes that part, and draws no copy of it with classes of its own ([0045](../decisions/0045-design-system.md#the-components)).
    - Look before you write: `packages/ui/src/index.ts` names every public component, and `packages/ui/docs/components/` says what each one does.
    - A part that lacks something is mended itself: a size, a variant or a prop goes into the part, and everything built of it gets it.
    - A part the kit doesn't have yet, and which something else in the kit draws too, becomes one: made once, and taken by both. It is exported to projects only if they need it.
    - Where a part can't stand whole, as a button inside a button can't, share its look, by its `cva` variants or a role of the CSS, and say why in a comment.
    - Some parts are inner: only the kit takes them, and `index.ts` doesn't name them. In `packages/ui/src/primitives/`:

      | What is needed | The part |
      |---|---|
      | A panel that floats, with rows to press: a menu, a list of options | `MENU_PANEL` and `MENU_ROWS` of `menu/menu-variants.ts`, with `MenuRow` and `MenuSearch` beside it. A menu of actions is `Menu` whole; at a place of its own, such as a row, `MenuAt` of `menu/Menu/` |
      | The height of a panel that floats: no more than the room beside its button | `PANEL_FITS` of `menu/menu-variants.ts` |
      | A bar at the bottom edge, which a toast mustn't cover | `useToastLandmark("bar")` of `feedback/Toast/toast-place.ts`, as the `ref` of the bar |
      | A track with segments | `SEGMENT_TRACK` and `segmentVariants` of `selectors/segment-variants.ts` |
      | A number by a name, and one on an icon | `COUNT_TEXT`, the look of `Count`, and `IconCount`, in `display/Count/` |
      | A field: its box, its placeholder, its cross that clears it | `controls/field-variants.ts` and `controls/ClearButton.tsx` |
      | A cell of a picker: an hour, a month, a year | `pickers/picker-cell.ts` |
      | The buttons of a window | `feedback/OverlayActions.tsx`, and its ground, `feedback/window-ground.ts` |
      | A quiet button of the shell, as the switch of the theme | `actions/quiet-button.ts` |
      | A spinner | `actions/Spinner.tsx` |
      | The icon of an item that a product gives by a key | `renderIcon` of `packages/ui/src/utils/render-icon.ts` |

## The folders

```
packages/ui/src/
├── primitives/          # one directory per component, by its category
│   ├── actions/         # Button, IconButton
│   ├── controls/        # Input, NumberInput, PhoneInput, Switch, Textarea, FormField
│   ├── selectors/       # Checkbox, Radio, SegmentedControl, Select
│   ├── pickers/         # DatePicker, TimePicker, DurationPicker and the others
│   ├── display/         # Card, Alert, Logo, ValueList, Table, VirtualList, TimeSeriesChart
│   ├── feedback/        # BottomSheet, Modal, ErrorBoundary, UpdatePromptModal
│   └── navigation/      # Tabs, TabView
├── components/          # what joins primitives with the settings of the kit: LanguageToggle, ThemeToggle
├── layout/              # the shell of an application: AppShell and its panels
├── locales/             # the kit's dictionary, a file per language, a section per component
├── utils/, types/       # the shared helpers and types: cn, cva, usePortalContainer, ControlSize
└── theme/, brand/, environment/, icons/, tokens/
```

A component's directory holds the component, `<Component>.tsx`, its export, `index.ts`, and its tests, `<Component>.test.tsx`. Its description is not next to it: it is a document of the package, `packages/ui/docs/components/<name>.md`, which projects read.

## The steps

1. Ask the four questions, and choose the place: a primitive in its category of `primitives/`, a component that joins primitives with the settings of the kit in `components/`, a part of the shell in `layout/`.
2. Find what it is made of among the parts the kit has, and choose its roles: its radius by what it is, its colors.
3. Write the component of those parts, with `forwardRef`, `cva` and the roles; its `index.ts`, which exports it with its types; and its tests.
4. Export it from the root of the kit, `packages/ui/src/index.ts`, with its types. Icons stay in their own entry, `@verstat/ui/icons`.
5. Give its texts: the props, or a section of the kit's dictionary in every language it ships.
6. Write its description, `packages/ui/docs/components/<name>.md`, `type: component`, by the template of the method, `packages/method/templates/documents/component.md`: its purpose, its examples, its properties, its variants, its behavior and its limits, for whoever uses it; then run `verstat map`. Why it is made so, how it works inside, how it was checked and what is planned go into a decision, a small choice into [0077](../decisions/0077-small-choices-in-components.md): [what stays here](../packaging.md#what-goes-into-a-package-and-what-stays-here). Give it its line in `packages/ui/docs/choosing.md`, under the question it answers, beside the components it could be taken for ([0076](../decisions/0076-choosing-a-component.md)).
7. Write its checklist of manual testing, `docs/kit/manual-tests/<component>.md`, if a test in code can't hold its behavior: the keyboard of a phone, gestures, the scrolling of a page.
8. Its stand is its tab in its group on the framework's site, `site/src/pages/kit/<group>/`, made or changed in the same commit as the component: a header with `component` that links to its document, its showcase, and the cases its checklist needs ([the stands](stands.md)).
9. Give it its place in the demo, `demo/`, in work a person would do: its test fails while a public component isn't used there ([0073](../decisions/0073-test-project-on-the-kit.md)). A new property, variant or state of a component that is there already gets a place too, where a workshop would use it; no test asks for that one. Look at the screens the component stands on, on a desktop and on a phone, in both themes: [keeping it up to date](../../demo/README.md#keeping-it-up-to-date).
10. If it takes content of a product — a picture, an icon, a text — check it on content that isn't yours, not only on what the stand shows. The pictures: other proportions and formats, a tiny one and a huge one, an SVG without a `viewBox`, one that doesn't load. The text: a very long one, with a word that has no place to break. And nothing given at all. In both themes, in every state and layout of the component, in Chrome and in WebKit. What it has to stand goes into its checklist, as case 7 of [Logo](manual-tests/logo.md).
11. Run `pnpm verify`, and finish the task as [finishing a task](../finishing-a-task.md) says.

## A sample component

```tsx
import { forwardRef } from "react";
import { pressable } from "../../../press/index.js";
import type { ControlSize } from "../../../types/size.js";
import { cn } from "../../../utils/cn.js";
import { cva, type VariantProps } from "../../../utils/variants.js";

const exampleVariants = cva(
	// The radius by its role: rounded-control, not rounded-md or rounded-full. The focus and the cursor come from the kit's CSS.
	"inline-flex items-center justify-center font-semibold rounded-control transition-colors disabled:opacity-disabled",
	{
		variants: {
			variant: {
				filled: "bg-primary text-on-primary enabled:hover:bg-primary/90",
				outlined: "bg-surface text-on-surface shadow-control enabled:hover:bg-surface-hover",
			},
			size: {
				// The height by the hand, a finger or a mouse, by itself.
				sm: "h-control-sm px-3 text-caption",
				md: "h-control px-4 text-body",
				lg: "h-control-lg px-5 text-base",
			},
		},
		defaultVariants: { variant: "filled", size: "md" },
	},
);

export interface ExampleProps
	extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "size">,
		VariantProps<typeof exampleVariants> {
	size?: ControlSize;
}

export const Example = forwardRef<HTMLButtonElement, ExampleProps>(
	({ className, variant, size, children, ...props }, ref) => (
		<button
			ref={ref}
			// The answer to a press: no `active:` among the classes.
			{...pressable("button")}
			className={cn(exampleVariants({ variant, size }), className)}
			{...props}
		>
			{children}
		</button>
	),
);

Example.displayName = "Example";
```
