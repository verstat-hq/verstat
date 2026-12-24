---
type: research
description: The state of the React libraries under a kit, as of 2026-12-24 — Base UI, React Aria, Radix UI, Ark UI, Ariakit, Headless UI, Vaul and the styled kits — who maintains them, what components they cover, how they behave on a phone, their accessibility and languages, their styling, their licenses and paid parts. Read before changing the libraries of behavior under the kit, or adding a component that one of them has.
date: 2026-12-24
related: [docs/research/design-systems/README.md, docs/decisions/0045-design-system.md]
---

# The React libraries under a kit

A part of [the research into design systems](README.md) of 2026-12-24. An AI agent with web search and page fetching collected it and retold it in its own words; inferences of the agent stand apart from what the sources say, and gaps are named.

Versions and dates come from the npm registry and GitHub API, read on 2026-12-24. Commit shares come from up to 100 latest commits to the default branch since 2026-09-24.

## 1. Maintenance and direction

### Takeaway
Base UI has the momentum and is the shadcn/ui default since July 2026. React Aria has the widest free coverage and corporate funding. Radix is active again after a ten-month gap in its release log, but leans on one committer. Headless UI is nearly dormant.

### Cited Findings

| Library | Latest | Stable releases in 2026 | Who carries it |
|---|---|---|---|
| [Base UI](https://registry.npmjs.org/@base-ui%2freact) | 1.10.0, Dec 18 | 11 | MUI; 7-person [team](https://base-ui.com/react/overview/about.md) with authors of Radix, Material UI, Floating UI |
| [React Aria Components](https://registry.npmjs.org/react-aria-components) | 1.23.0, Dec 2 | 12 | Adobe; [several regular committers](https://github.com/adobe/react-spectrum/commits/main) |
| [Radix (`radix-ui`)](https://registry.npmjs.org/radix-ui) | 1.9.1, Dec 17 | 17 | [WorkOS](https://github.com/radix-ui/primitives); one person made 51 of the latest 100 commits |
| [Ark UI](https://registry.npmjs.org/@ark-ui%2freact) | 5.40.3, Dec 10 | 23 | Chakra team; 6.0.0-next.0 on Oct 6 |
| [Zag](https://registry.npmjs.org/@zag-js%2freact) | 1.49.5, Dec 18 | 36 | Same team, mostly [one author](https://github.com/chakra-ui/zag/commits/main); 2.0 in `next` |
| [Ariakit](https://registry.npmjs.org/@ariakit%2freact) | 0.4.45, Dec 23 | 25 | Mostly [one author](https://github.com/ariakit/ariakit/commits/main); still 0.x |
| [Headless UI](https://registry.npmjs.org/@headlessui%2freact) | 2.2.10, Apr 7 | 1 | Tailwind Labs; [last push April 13](https://github.com/tailwindlabs/headlessui) |

- **shadcn/ui:** since 2026-07-02 new projects default to Base UI. Its docs say that Radix is not deprecated, that existing apps need not migrate, and that something new should take Base UI. Projects on shadcn/create picked Base UI over Radix 2 to 1 — [changelog](https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/content/docs/changelog/2026-07-base-ui-default.mdx)
- React Aria became a third supported base in July 2026 — [changelog](https://ui.shadcn.com/docs/changelog/2026-07-react-aria)
- **Radix:** the release log has nothing between 2025-08-13 and 2026-06-06, then 14 dated entries from that day to 2026-12-17, including iOS Safari and touch fixes — [releases](https://www.radix-ui.com/primitives/docs/overview/releases)
- Radix co-creator Jenna Smith (`jjenzz`) is on the Base UI team and commits there — [About](https://base-ui.com/react/overview/about.md), [commits](https://github.com/mui/base-ui/commits/master)
- **Base UI after 1.0 (2025-12-11):** Drawer stable in 1.3, OTP Field stable in 1.6, Listbox and Password Field in preview in 1.10. The timeline lists no breaking changes in 1.x — [releases](https://base-ui.com/react/overview/releases.md)
- **Base UI Plus:** MUI staff refer to a separate product with a date field, Calendar and Tree in a repository that is not public — [#5349](https://github.com/mui/base-ui/pull/5349), [#5559](https://github.com/mui/base-ui/pull/5559), [#5411](https://github.com/mui/base-ui/pull/5411). A Calendar was merged on 2026-03-13 without being exported ([#1973](https://github.com/mui/base-ui/pull/1973)); [#4505](https://github.com/mui/base-ui/pull/4505), titled as removing the private Calendar, closed on 2026-04-13.
- **Vaul**, the usual React drawer, says in its README that nobody maintains it — [Vaul](https://github.com/emilkowalski/vaul)

### Inferences
- Base UI Plus is probably commercial. Only a community contributor says so ([#1709](https://github.com/mui/base-ui/issues/1709)); MUI has announced nothing I could find. Plan as if free Base UI will not get dates or a tree.
- Bus factor is the main risk for Radix, Ariakit and Zag. For Base UI it is MUI's commercial priorities, for React Aria Adobe's.

### Gaps
- No official Radix roadmap or WorkOS statement for 2026 found.
- State of React 2025 (3,760 responses, Nov 2025–Jan 2026, [The Register](https://www.theregister.com/2026/02/17/react_survey_shows_tanstack_gains/)): per-library figures not retrieved.

## 2. Component coverage

### Takeaway
Only React Aria covers dates, a keyboard-navigable table, tree, virtualization and drag and drop for free in one library. Base UI covers overlays, selection and forms well, but has no dates, table or tree.

### Cited Findings
✓ present, ~ partial or preview, ✗ not in the official component index.

| Need | Base UI | React Aria | Radix | Ark/Zag | Ariakit | Headless UI |
|---|---|---|---|---|---|---|
| Dialog | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Sheet with swipe | ✓ snap points, keyboard | ✓ since 1.22 | ✗ (Vaul) | ✓ Drawer | ✗ | ✗ |
| Combobox | ✓ | ✓ | ✗ | ✓ | ✓ | ✓ |
| Multi-select | ✓ | ✓ | ✗ | ✓ | ✓ | ✓ |
| Date picker, range, calendar | ✗ | ✓ | ✗ | ✓ | ✗ | ✗ |
| Time | ✗ | ✓ TimeField | ✗ | ✓ Date Input granularity | ✗ | ✗ |
| Number field | ✓ | ✓ | ✗ | ✓ | ✗ | ✗ |
| Table with keyboard | ✗ | ✓ resize, expandable rows | ✗ | ✗ | ✗ | ✗ |
| Tree | ✗ | ✓ | ✗ | ✓ | ✗ | ✗ |
| Menu / context menu | ✓ / ✓ | ✓ / ✓ | ✓ / ✓ | ✓ / ✓ | ✓ / not checked | ✓ / ✗ |
| Toast | ✓ | ~ `UNSTABLE_` | ✓ | ✓ | ✗ | ✗ |
| Tabs | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Toolbar | ✓ | ✓ | ✓ | ✗ | ✓ | ✗ |
| Virtualization | ✗ | ✓ Virtualizer | ✗ | ~ TanStack recipe | ✗ | ~ Combobox only |
| Drag and drop | ✗ | ✓ list, table, tree | ✗ | ✗ | ✗ | ✗ |
| Form validation | ✓ Field, Form | ✓ Form | ~ Form | ~ Field, no engine | ✓ Form | ~ Field, no engine |

- Sources: [Base UI index](https://base-ui.com/llms.txt), [React Aria index](https://react-aria.adobe.com/llms.txt), [Radix packages](https://github.com/radix-ui/primitives/tree/main/packages/react), [Ark index](https://ark-ui.com/llms.txt) and [full docs](https://ark-ui.com/llms-react.txt), [Ariakit components](https://github.com/ariakit/ariakit/tree/main/components), [Headless UI source](https://github.com/tailwindlabs/headlessui/tree/main/packages/%40headlessui-react/src/components). Radix's multi-select ✗ follows from its Select having no such part in the index; I did not test it.
- React Aria Table: sorting, column resizing, expandable rows, async loading, drag and drop — [Table](https://react-aria.adobe.com/Table). Known complaints: slow tables ([#8617](https://github.com/adobe/react-spectrum/issues/8617)), no text selection in tables ([#2585](https://github.com/adobe/react-spectrum/issues/2585)), DatePicker usability ([#5364](https://github.com/adobe/react-spectrum/issues/5364)).
- React Aria's Toast is still exported as `UNSTABLE_Toast` — [Toast](https://react-aria.adobe.com/Toast)
- shadcn/ui fills Base UI's gaps with React DayPicker ([date picker](https://ui.shadcn.com/docs/components/base/date-picker)) and TanStack Table v9 ([data table](https://ui.shadcn.com/docs/components/base/data-table)). Its React Aria drawer uses Base UI's Drawer ([source](https://github.com/shadcn-ui/ui/blob/main/apps/v4/content/docs/components/aria/drawer.mdx)); its Radix drawer still uses the unmaintained Vaul ([source](https://github.com/shadcn-ui/ui/blob/main/apps/v4/content/docs/components/radix/drawer.mdx)).

### Inferences
- shadcn/ui itself mixes two behavior libraries, so "Base UI for overlays and fields, React Aria for dates and grids" is a workable pattern. Its cost is two press, focus and overlay models to reconcile, especially when nested.

### Gaps
- I found no published test of Base UI and React Aria overlays nested inside each other.

## 3. Mobile and touch

### Takeaway
React Aria and Base UI are clearly ahead and take opposite routes to the sheet: native scrolling against managed gestures.

### Cited Findings
- **React Aria Sheet (1.22, Oct 2026)** is built on CSS scroll snapping and view timelines, so swipes run off the main thread. It has snap points and keyboard awareness, and `usePreventScroll` was improved to reduce layout shift when the keyboard opens — [Adobe blog](https://react-aria.adobe.com/blog/sheet)
- `usePress` normalizes mouse, touch, keyboard and screen reader presses; `useLongPress` adds long press — [usePress](https://react-aria.adobe.com/usePress), [useLongPress](https://react-aria.adobe.com/useLongPress). Menus open by long press or as a context menu — [Menu](https://react-aria.adobe.com/Menu)
- **Base UI Drawer** has swipe, snap points, nesting and `Drawer.VirtualKeyboardProvider` for sheets with fields — [Drawer](https://base-ui.com/react/components/drawer.md). Version 1.10 still fixed keyboard behavior on iOS 27 and Android — [1.10 notes](https://base-ui.com/react/overview/releases/v1-10-0.md)
- Base UI's Context Menu opens on long press — [index](https://base-ui.com/llms.txt)
- **Radix:** `DropdownMenu.Trigger` reacting to scrolling on phones has been open since January 2023 ([#1912](https://github.com/radix-ui/primitives/issues/1912)). Taps on the overlay often not closing a dialog on iOS Safari were fixed on 2026-12-04 ([releases](https://www.radix-ui.com/primitives/docs/overview/releases)).
- **Ark:** the changelog fixes the iOS keyboard not opening for the initially focused field in Dialog and Drawer — [docs](https://ark-ui.com/llms-react.txt)
- **Styled kits:** MUI has SwipeableDrawer ([docs](https://mui.com/material-ui/react-drawer/)). In Mantine's full docs, swipe to dismiss appears for notifications and the lightbox, not for Drawer ([docs](https://mantine.dev/llms-full.txt)). Ant Design keeps mobile in a separate package, `antd-mobile`, with 3 releases in 2026 ([npm](https://registry.npmjs.org/antd-mobile)).

### Inferences
- Base UI's Drawer is newer than its version suggests: stable since March 2026, keyboard fixes in most releases since. React Aria's Sheet is only 11 weeks old. Test both on real iPhones before choosing.
- Ant Design fits "one app on phone and desktop" worst, because it means two libraries.

### Gaps
- No independent iOS comparison found. Behavior in an installed PWA is not documented by any library checked.

## 4. Accessibility and internationalization

### Takeaway
React Aria is the only one I found that names its tested screen reader and browser pairs, and it leads on locales. Ukrainian is on its list.

### Cited Findings
- React Aria is tested with VoiceOver on macOS and iOS, JAWS, NVDA and TalkBack. It ships strings for 30+ languages, several calendar and numbering systems and RTL — [Quality](https://react-aria.adobe.com/quality), which lists `uk-UA`
- Base UI follows the ARIA Authoring Practices and says it is tested on many screen readers, without naming them — [Accessibility](https://base-ui.com/react/overview/accessibility.md). NumberField takes `locale` and `Intl` formats — [docs](https://base-ui.com/react/components/number-field.md); RTL goes through a Direction Provider — [index](https://base-ui.com/llms.txt)
- Open accessibility issues in Base UI: focus guards exposed as nameless buttons in WebKit ([#5237](https://github.com/mui/base-ui/issues/5237)); number field steppers with NVDA in Firefox ([#6652](https://github.com/mui/base-ui/issues/6652))
- Ark uses `@internationalized/date` from Adobe — [docs](https://ark-ui.com/llms-react.txt)
- Argos moved from Radix to React Aria (May 2024) for accessibility and press handling, and paid in strictness: no tooltips on disabled buttons, limited menu content — [post](https://dev.to/gregberge/migrating-from-radix-to-react-aria-enhancing-accessibility-and-ux-at-argos-3h50)

### Gaps
- No independent accessibility audit of any of these libraries found.

## 5. React 19, CSS, Tailwind 4 and size

### Takeaway
All current versions accept React 19. The dividing line is CSS: primitives, Mantine and HeroUI ship no runtime CSS-in-JS, while MUI and Chakra still need Emotion.

### Cited Findings

| Kit | Latest | CSS | React | License |
|---|---|---|---|---|
| [MUI](https://registry.npmjs.org/@mui%2fmaterial) | 9.6.0; 10 alpha Oct 12 | Emotion peer | 17–19 | MIT |
| [Mantine](https://registry.npmjs.org/@mantine%2fcore) | 9.9.2; 10 alpha Dec 4 | static, no CSS-in-JS dependency | 19.2+ | MIT |
| [Ant Design](https://registry.npmjs.org/antd) | 6.7.4 | own CSS-in-JS, optional zero runtime | 18+ | MIT |
| [Chakra](https://registry.npmjs.org/@chakra-ui%2freact) | 3.38.0 | Emotion peer, on Ark | 18+ | MIT |
| [HeroUI](https://registry.npmjs.org/@heroui%2freact) | 3.2.9 | Tailwind 4, on React Aria | 19+ | Apache-2.0 |
| [Fluent v9](https://registry.npmjs.org/@fluentui%2freact-components) | 9.75.3 | Griffel | 16.14–19 | [MIT](https://github.com/microsoft/fluentui/blob/master/LICENSE) |
| [Astryx](https://registry.npmjs.org/@astryxdesign%2fcore) | 0.7.34 | StyleX, prebuilt CSS | 19+ | MIT |

- Base UI's docs examples are written for Tailwind 4 — [llms.txt](https://base-ui.com/llms.txt). React Aria exposes states as data attributes for Tailwind — [Styling](https://react-aria.adobe.com/styling)
- React Aria 1.17 (Apr 2026) cut dependencies by 90% and added per-component sub-paths — [release](https://react-aria.adobe.com/releases/v1-17-0)
- Base UI 1.10.0, min+gzip by [bundlejs](https://bundlejs.com), measured 2026-12-24: dialog 28.8 kB, drawer 43.3 kB, menu 66.6 kB
- MUI plans to remove Emotion — [v9 post](https://mui.com/blog/introducing-material-ui-v9/). Pigment CSS is on hold — [MUI, 2026](https://mui.com/blog/2026-and-beyond/)
- Ant Design 6: CSS variables by default ([migration](https://ant.design/docs/react/migration-v6)); `zeroRuntime` is off by default ([theme](https://ant.design/docs/react/customize-theme)); `@layer` allows Tailwind alongside ([styles](https://ant.design/docs/react/compatible-style))

### Gaps
- **No comparable sizes.** bundlejs failed for Radix, Bundlephobia blocked automated requests, and the Base UI figures do not say whether React is counted. Don't rank libraries by size on this evidence.
- SSR was not tested; Base UI fixed a React Server Components crash in Vite only in 1.10.

## 6. Cost of theming a ready kit

### Takeaway
A ready kit saves the most on data-heavy screens and costs the most when several brands and a phone interface must look like your own. MUI does not implement Material Design 3.

### Cited Findings
- **MUI and Material 3:** the tracking issue, open since 2021, has 485 reactions. Its checklist shows only some components done, in the separate `material-next` package — [#29345](https://github.com/mui/material-ui/issues/29345). The v9 post (April 2026) does not mention Material 3 — [post](https://mui.com/blog/introducing-material-ui-v9/). A contributor wrote in May 2026 that support is planned, without dates — [#29345](https://github.com/mui/material-ui/issues/29345)
- There is no MUI v8: v7 went straight to v9 on 2026-04-07 — [npm](https://registry.npmjs.org/@mui%2fmaterial). Joy UI, its non-Material kit, was removed from the repository — [v9 post](https://mui.com/blog/introducing-material-ui-v9/)
- MUI is adding components on top of Base UI (NumberField, Menubar) — [v9 post](https://mui.com/blog/introducing-material-ui-v9/)
- **Majors since 2023:** Mantine 6, 7, 8, 9 ([npm](https://registry.npmjs.org/@mantine%2fcore)). Mantine 9 changed the default radius and font weight, visible in every product — [9.0](https://mantine.dev/changelog/9-0-0/)
- **Radix to Base UI:** Code Agency moved about 20 shared components in two days; a codemod covered about three quarters, and the split of `Content` into `Positioner` and `Popup` was manual — [post, Aug 2026](https://codeagency.be/blog/leaving-radix-for-base-ui)
- **MUI to shadcn/ui:** a consultancy reports seven weeks for one client and advises migrating the data grid last. Vendor marketing, unverified — [post, Sep 2026](https://metadesignsolutions.com/blog/migrating-react-app-from-mui-to-shadcn-ui-design-system-case-study)
- **Newcomer Astryx (Meta):** MIT, 150+ components, themes as CSS variables, a CLI and MCP endpoint for agents; beta, with governance doubts — [InfoQ, Sep 2026](https://infoq.com/news/2026/09/meta-astryx-design-system), [README](https://github.com/facebook/astryx). Seven minor versions between June and October — [npm](https://registry.npmjs.org/@astryxdesign%2fcore)

### Inferences
- Publishing a package on top of MUI, Chakra or Mantine ties every product to that kit's peer dependencies and majors.
- shadcn/ui is a source to copy from, not a dependency: a good start for an own package, whose upkeep then belongs to you.

### Gaps
- No first-hand account of a team returning from shadcn/ui to a ready kit found.

## 7. Licenses and paid parts

### Takeaway
Every primitive library is permissively licensed. The paid edges sit where business apps need most: grids, date ranges and possibly Base UI's dates and tree.

### Cited Findings
- **MUI X:** Community is MIT. The date and time **range** picker, column pinning, resizing and multi-sorting are Pro; row grouping and Excel export are Premium. Priced per developer, yearly — [licensing](https://mui.com/x/introduction/licensing/)
- **HeroUI Pro** sells DataGrid, Kanban and a command palette — [v3 notes](https://heroui.com/docs/react/releases/v3-0-0)
- **Ariakit:** packages are MIT; Plus examples are commercial — [README](https://github.com/ariakit/ariakit)
- React Aria is Apache-2.0 — [npm](https://registry.npmjs.org/react-aria-components)

### Inferences
- Apache-2.0 works as a dependency of an MIT package; copied source must keep its notices. Not legal advice.
- MUI X Pro is a poor base for an open source package, since each consuming team would need its own licenses.

## 8. Overall reading for the choice

### Takeaway
The evidence favors an own kit over primitives. The real choice is which library leads.

### Inferences
- **Own kit or ready kit:** several brands, one app on phone and desktop, and an own npm package all point to an own kit. Mantine is the strongest ready alternative (MIT, static CSS, broad) if speed matters more than identity and the phone experience.
- **React Aria first:** widest coverage, best documented accessibility and locales, Adobe funding. Costs: stricter composition, unstable Toast, a very new Sheet.
- **Base UI first:** the shadcn/ui default, so more ready examples for coding agents, and a more mature drawer. Costs: dates, table and tree must come from elsewhere.
- **Mixed:** Base UI for overlays and fields, React Aria for dates and grids. Prototype one nested case on a real iPhone first: a date range picker inside a sheet with the keyboard open.
- **Not as a new foundation:** Headless UI (dormant), Radix (no combobox, sheet or dates), Vaul (unmaintained).
