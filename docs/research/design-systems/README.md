---
type: research
description: The research into design systems of 2026-12-24, in short — which popular systems could be the base of the kit's look, of its rules of use and of its code, what each question found, with a document for each, the downloads of the libraries, ReUI as a source of ideas, and a trial of three looks on one working screen, with its measurements and what the maintainer said of each. Read before changing the look of the kit, its approach or the libraries under it.
date: 2026-12-24
related: [docs/decisions/0045-design-system.md, docs/research/design-systems/platform-systems.md, docs/research/design-systems/enterprise-systems.md, docs/research/design-systems/react-foundations.md, docs/research/design-systems/product-interfaces.md, docs/research/design-systems/agents-and-tokens.md, docs/research/press-feedback.md]
---

# Popular design systems, and what the kit could be built on

On 2026-12-24 the maintainer asked which design systems were popular and which of them the interface of the framework could be built on, looking at what is wanted rather than at how the kit was made at the time. An AI agent collected the material with web search and page fetching, in five parts, and retold it in its own words. Then it made one working screen in three looks, and the maintainer chose among them by eye.

The five parts, each with its sources, its inferences and its gaps:

| Question | Document |
|---|---|
| Material 3, Apple HIG and Fluent 2 | [platform-systems.md](platform-systems.md) |
| Carbon, Ant Design, Fiori, Cloudscape, Primer and other systems of companies | [enterprise-systems.md](enterprise-systems.md) |
| Base UI, React Aria, Radix UI and other libraries under a kit | [react-foundations.md](react-foundations.md) |
| How product interfaces are made, and what studies measured | [product-interfaces.md](product-interfaces.md) |
| Coding agents, and tokens for several brands | [agents-and-tokens.md](agents-and-tokens.md) |

What a person feels on a press has a research document of its own: [press-feedback.md](../press-feedback.md).

## Findings, in short

- **No popular system fits whole.** None joins good use on a phone and on a desktop, a brand of one's own, a dark theme with dense tables, and an open license. They serve better as a source of rules than as a base.
- **Material 3** has the best written rules for going from a phone to a desktop, and roles of color with a guaranteed contrast. It has no page on data tables, and treats density as an exception. Google keeps its web components in maintenance, and MUI doesn't implement Material 3.
- **Ant Design** is the strongest ready set for a desktop. Its phone version is another library, without Ukrainian.
- **Fluent 2** has sizes and a grid for a desktop, and little for a phone. **Apple** has no guidance for the web, and its fonts and symbols can't be used outside its platforms.
- **By their licenses**, Polaris, the design of Atlassian, SLDS 2 and Elastic EUI can't be a base.
- **The best reference differs by pattern:** Cloudscape for tables, filters and deletion, Fiori for density and folding columns, GOV.UK for the errors of a form, Carbon for dialogs and for hiding against disabling. The whole table is in [enterprise-systems.md](enterprise-systems.md#5-pattern--best-references).
- **The neutral look of products** such as Linear, Vercel and Stripe leaves the brand to one accent and a font. No study shows that it helps people work. Its weak sides are faint signs of what can be pressed, and no answer of its own for a phone.
- **React Aria and Base UI** are the two libraries of behavior that move forward. React Aria has dates, a table, a tree and Ukrainian; Base UI has the more mature drawer and is the default of shadcn/ui since July 2026, but has no dates, table or tree. Radix UI is active again, and lacks a combobox, a sheet and dates. Vaul, a drawer, has no maintainer.
- **Agents write best in the vocabulary they know,** Tailwind and names like those of shadcn/ui. In Meta's own nightly tests, plain shadcn/ui with Tailwind scored 94.6 on average, and Meta's system made for agents 90.9, over 126 nights; nobody has audited the tests.

## Downloads

From the npm registry, read on 2026-12-24: the downloads of the last month against the same month a year before. Downloads count installs of machines too, so compare a row with the growth of React rather than with zero.

| Package | Last month | Growth in a year |
|---|---|---|
| `react`, for comparison (1–22 December) | 935.2 M | 5.0× |
| `tailwindcss` | 844.8 M | 6.6× |
| `@radix-ui/react-dialog` | 445.4 M | 7.8× |
| `@base-ui/react` | 145.8 M | from 0.1 M, in its first year |
| `vaul` | 137.4 M | 6.5× |
| `shadcn` | 80.3 M | 33.3× |
| `@mui/material` | 66.7 M | 2.5× |
| `@headlessui/react` | 43.3 M | 2.9× |
| `react-aria-components` | 37.9 M | 9.0× |
| `antd` | 24.6 M | 2.5× |
| `@mantine/core` | 18.6 M | 4.0× |
| `@chakra-ui/react` | 10.5 M | 2.6× |
| `vuetify` | 6.4 M | 2.2× |

So the ready kits with a look of their own, MUI and Ant Design among them, grew more slowly than React, and the primitives without a look grew faster, but for Headless UI.

## ReUI

The maintainer asked about [ReUI](https://reui.io/), then said that it is a source of ideas to discuss, not a set to use: the kit makes its own components. Read on 2026-12-24 on its site, in its repository and in its license.

- It is a large collection of components over shadcn/ui, by Keenthemes, copied into a project rather than installed, on Tailwind CSS 4, with versions on Base UI and on Radix UI. The free part is under MIT; the license of the paid blocks forbids them in an open repository.
- Its ideas that the third look below tried: a tinted frame around a white panel; a status as a small tinted plate with an icon and colored text; a segmented control where tabs would be underlined; people shown with their initials in a circle; two facts in one row.
- It has neither rules of use nor a look for a phone.

## A trial of three looks

One working screen — the requests of an invented repair shop — on a phone and on a desktop, in a light and a dark theme and three brand colors, with the same data, font and actions in every look. It was a page thrown away after the trial, in plain HTML, not made of the kit's components.

| | Neutral | Material 3 | Third |
|---|---|---|---|
| Idea | white, thin lines, one accent | tinted surfaces, large shapes | tinted ground, white raised panels, the density of the first |
| Height of a row of the table | 36 px | 52 px | 36 px |
| Rows seen of 18, at 1440 × 900 | 17 | 9 | 15 |
| Status | a dot and a word | a filled chip | a small tinted plate with an icon |
| A change of status | a menu | a menu, a sheet on a phone | four segments, always in sight |
| A new record on a desktop | a panel beside the list | a window over the list | a panel beside the list |
| The task in progress on a phone | a card with a border | a card filled with the accent | a card filled with the accent, with a large white button |

The values of the third look: a ground tinted by the hue of the brand; panels of 16 to 18 px radius with a hairline and a soft shadow; controls of 8 to 11 px; a title of 24 px, bold, with a line of summary under it; text of 14 px on a desktop and 16 px in the fields of a phone; the plate of a status 22 px high with a radius of 7 px. All its pairs of text and background kept a contrast of 4.5 : 1 or more, in both themes and the three colors, by a script.

What the maintainer said, looking at them:

- The neutral look is better in that more information fits on the screen.
- Material 3 looks a little more modern, and the neutral one a little old.
- Take ideas, not ready components, and make a third variant.

They haven't said yet whether the third look becomes that of the kit.

## Limits

- Nothing was tried on a real phone.
- Material 3 has no page on tables, so the height of its row was the agent's choice, and a denser one would narrow the difference.
- No study was found that compares dense and sparse screens in the work of experts.
- Patterns of calendars and schedules weren't looked for.
