---
type: research
description: What the design systems of the platforms gave, as of 2026-12-24 — Material 3, Apple's Human Interface Guidelines and Fluent 2 — their state, their implementations for the web, what their guidance covers and lacks, their licenses for a brand of one's own, and the evidence and criticism of them. Read before taking a rule or a look from one of them, or when a claim about Material 3 in the kit's decisions needs its source.
date: 2026-12-24
related: [docs/research/design-systems/README.md, docs/decisions/0045-design-system.md]
---

# The design systems of the platforms: Material 3, Apple HIG, Fluent 2

A part of [the research into design systems](README.md) of 2026-12-24. An AI agent with web search and page fetching collected it and retold it in its own words; inferences of the agent stand apart from what the sources say, and gaps are named.

Method: M3 text was read from the site's public page data (build of 2026-12-17); M3 page dates come from its [sitemap](https://m3.material.io/sitemap.xml). Everything is paraphrased.

## 1. Status at the end of 2026

### Takeaway
All three are alive. Material's guidance gained a desktop section in November 2026 but is Android/Compose-led. Apple spent 2026 repairing Liquid Glass. Fluent 2 is stable; Microsoft's visible design energy goes to Copilot.

### Cited Findings
**Material 3**
- Still "3": Expressive (May 2025) is an extension, not a new version. The 2026 roundup lists expressive chips, text fields, time pickers, new scroll fields, a "design for desktop" section, and Compose Material 3 1.5.0 stable with Expressive APIs — [2026 Wrapped, 2026-12-16](https://m3.material.io/2026-wrapped)
- I/O 2026: new layout scaffold, an 8dp spacing-token system meant to adapt to device and density — [What's new at I/O 26](https://m3.material.io/whats-new-at-io26)
- Android Views library went into maintenance mode; the guidelines and Figma kit will track what Compose ships — [Compose-first, 2026](https://m3.material.io/material-is-compose-first)

**Apple HIG**
- 2026 updates: design principles reintroduced, plus sidebars, scroll edges, tab bars, search (June 8); layout, branding, a new iPhone Duo page (Sept 9); touch input on macOS (Oct 28) — [What's new](https://developer.apple.com/design/whats-new/)
- iOS 27/macOS 27 retuned Liquid Glass: better diffusion of content behind it, darker edges, a transparency slider, a uniform toolbar under floating bars — [MacRumors, 2026-06-10](https://www.macrumors.com/2026/06/10/how-liquid-glass-is-changing-in-ios-27/)

**Fluent 2**
- "What's new" page is undated and describes only the Fluent 1→2 change — [Fluent 2](https://fluent2.microsoft.design/get-started/whatisnew). The public roadmap page is stale: it still shows Table as unstable and DatePicker as not started — [Roadmap](https://fluent2.microsoft.design/component-roadmap)
- Microsoft describes a separate, unfinished Copilot Design System — [May 2026](https://microsoft.design/articles/a-simplified-system/); in 2025 it called the M365 Copilot app the next iteration of Fluent — [May 2025](https://microsoft.design/articles/designs-for-the-frontier-future/)

### Inferences
- Fluent's design site is maintained less than its code. A Copilot-driven visual shift is plausible.

### Gaps
- No "Fluent 3" and no official statement on Fluent's 2027 direction was found.

## 2. Web implementations

### Takeaway
Only Microsoft has a maintained, official React kit. Google has no supported web implementation of current Material, and the biggest third-party one (MUI) is still Material 2. Apple offers nothing for the web.

### Cited Findings
**Material**
- Google's own web page: Material Web is in maintenance mode, and Expressive is not implemented on web — [Develop: Web](https://m3.material.io/develop/web)
- Planned-but-never-built list includes data table, date picker, autocomplete, navigation rail, snackbar — [Roadmap, reviewed 2026-07-31](https://github.com/material-components/material-web/blob/main/docs/roadmap.md). Cause: engineers reassigned to Google's internal Wiz framework — [Announcement, June 2024](https://github.com/material-components/material-web/discussions/5642)
- **Conflicting signal:** the repo is busy. v2.5.0 (July 2026) added experimental Expressive components and a Tailwind theme stylesheet under `labs` — [Release](https://github.com/material-components/material-web/releases/tag/v2.5.0); commits continued through 2026-12-17 — [Commits](https://github.com/material-components/material-web/commits/main). `labs` is marked not for production — [Labs README](https://github.com/material-components/material-web/tree/main/labs)
- MUI's docs say Material UI supports Material Design 2 — [MUI](https://mui.com/material-ui/getting-started/). v9 (2026-04-08) announced no M3 work; next steps are dropping Emotion and adding Base UI parts — [v9 post](https://mui.com/blog/introducing-material-ui-v9/). The M3 issue is open since 2021 — [#29345](https://github.com/mui/material-ui/issues/29345); a maintainer last said (Dec 2024) it would not land in early 2025 — [2024 review](https://mui.com/blog/material-ui-2024-updates/) (read via the issue)
- Community options: **M3E**, MIT web components, ~70 components, v2.16.0 on 2026-12-22; its list has no data table — [Site](https://matraic.github.io/m3e/), [repo](https://github.com/matraic/m3e). **react-md3e**, MIT, React 19 + Base UI, beta announced December 2026, no time picker, no table mentioned — [README](https://github.com/flaut-org/react-md3e)

**Fluent**
- React v9: 9.75.0 on 2026-10-27, patch on 2026-11-24 — [Changelog](https://github.com/microsoft/fluentui/blob/master/packages/react-components/react-components/CHANGELOG.md). Used by Microsoft 365 — [README](https://github.com/microsoft/fluentui)
- Table and DataGrid support sorting, selection, resizable columns, small and extra-small sizes, virtualization examples — [Source stories](https://github.com/microsoft/fluentui/tree/master/packages/react-components/react-table/stories/src). DatePicker and Calendar still sit in "compat"/"preview"; docs are published for agents as [llms.txt](https://react.fluentui.dev/llms.txt)
- A headless, unstyled Fluent package for custom design systems is in active development but marked not for production — [README](https://github.com/microsoft/fluentui/tree/master/packages/react-components/react-headless-components-preview)

**Apple**
- The HIG index covers iOS, iPadOS, macOS, tvOS, visionOS, watchOS, games and iPhone Duo; there is no web platform, only a page about embedding web views — [HIG](https://developer.apple.com/design/human-interface-guidelines/), [Web views](https://developer.apple.com/design/human-interface-guidelines/web-views)
- Third-party mobile kits that imitate iOS are active: [Konsta UI](https://github.com/konstaui/konsta) 5.6.0 (exports a Glass component), [Framework7](https://github.com/framework7io/framework7) 9.4.0 (both Nov 2026)

### Inferences
- Choosing Material 3 means choosing the *guidance*; components must come from elsewhere.

### Gaps
- What Google intends with the new `labs` code is unstated. Angular Material's Expressive status and the depth of Konsta/Framework7 were not verified.

## 3. What the guidance covers, and what is missing

### Takeaway
Material has the strongest written phone-to-desktop adaptation rules and token model, but **no data table page**. Apple has the best table behavior advice, written for native apps. Fluent has desktop-sized defaults but thin design-site guidance.

### Cited Findings
**Material 3**
- *Layout:* five breakpoints — compact <600, medium 600–839, expanded 840–1199, large 1200–1599, extra-large 1600+ dp — with recommended panes, navigation and dialog type for each — [Breakpoints](https://m3.material.io/foundations/layout/breakpoints/overview). Canonical layouts: feed, list-detail, supporting pane — [Canonical](https://m3.material.io/foundations/layout/canonical-examples/overview)
- *Navigation:* bar with 3–5 destinations on phones — [Navigation bar](https://m3.material.io/components/navigation-bar/guidelines); collapsed rail with 3–7 items, expandable — [Rail](https://m3.material.io/components/navigation-rail/guidelines). The **navigation drawer is no longer recommended** — [Drawer](https://m3.material.io/components/navigation-drawer/overview)
- *Desktop (Nov 2026):* denser multi-pane layouts; don't stretch buttons and fields; replace bottom sheets with context menus, side sheets or dialogs; Shift/Ctrl multi-select, hover, right-click, keyboard — [Desktop](https://m3.material.io/foundations/desktop/overview). It is framed around Android apps on desktop, not web apps
- *Density:* scale 0, −1, −2, −3, about 4dp per step; useful for tables and long forms, but users should opt in and default targets should not fall below 48×48 CSS px — [Density](https://m3.material.io/foundations/layout/grids-spacing/density)
- *Color:* semantic roles, automatic dark theme, three contrast levels — [Color system](https://m3.material.io/styles/color/system/overview)
- *Writing:* style guide, global writing, notifications, alt text — [Content design](https://m3.material.io/foundations/content-design/overview)
- **Missing:** the component index (Nov 2026) has no data table — [Components](https://m3.material.io/components); tables appear only in the [glossary](https://m3.material.io/foundations/glossary), selection and density texts. No page for form layout, empty states, autocomplete, tree or charts in the sitemap. An older [Material 2 table page](https://m2.material.io/components/data-tables) exists (text not read)

**Apple HIG**
- *Tables:* sortable columns, resizable columns, alternating rows, noun headings, middle truncation, outline views for hierarchy — [Lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables) (last changed June 2023)
- *Forms:* prefill, prefer choices to typing, validate as people enter — [Entering data](https://developer.apple.com/design/human-interface-guidelines/entering-data)
- *Adaptation:* only two size classes, compact and regular — [Layout](https://developer.apple.com/design/human-interface-guidelines/layout); tab bar that can become a sidebar on iPad, overflow tabs discouraged — [Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars)
- *Accessibility:* default controls 44pt on iOS, 28pt on macOS (minimums 28 and 20); 4.5:1 contrast — [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)
- **Missing:** web tokens, web breakpoints, a density scale; many rules are "use the system component".

**Fluent 2**
- Web type ramp has a 14/20px body — [Typography](https://fluent2.microsoft.design/typography); 4px spacing base, six breakpoints, touch targets 44px iOS/web and 48 Android — [Layout](https://fluent2.microsoft.design/layout); components stated to meet WCAG 2.1 AA — [Accessibility](https://fluent2.microsoft.design/accessibility)
- Field validation, required-field and label rules — [Field](https://fluent2.microsoft.design/components/web/react/core/field/usage); loading guidance — [Wait UX](https://fluent2.microsoft.design/wait-ux); Nav has a hamburger collapse and one nesting level — [Nav](https://fluent2.microsoft.design/components/web/react/core/nav/usage)
- **Missing:** the web component list on the design site has no Table, DataGrid, DatePicker or Calendar page — [Web components](https://fluent2.microsoft.design/components/web/react); no density guidance and no phone-navigation pattern in the ~20 web pages read.

### Inferences
- Material's opt-in density rule conflicts with a dense-by-default desktop app; one would deviate knowingly (e.g. density by pointer type).
- For coding agents, Material is the most codifiable: named roles, numeric breakpoints, component-by-breakpoint tables. HIG relies on judgement and system frameworks.

### Gaps
- Absence claims rest on sitemaps, indexes and the pages read.

## 4. Third-party brand and licenses

### Takeaway
Material is built to be rebranded and has the most permissive assets. Fluent's code and system icons are MIT, but Segoe is restricted. Apple's fonts and symbols cannot be used in a web app.

### Cited Findings
- **Material:** has a brand-color scheme route with hand-picked or generated colors, exportable for web — [Custom brand](https://m3.material.io/styles/color/static/custom-brand); typefaces are swappable through "brand" and "plain" tokens — [Applying type](https://m3.material.io/styles/typography/applying-type)
- Material icons are [Apache-2.0](https://github.com/google/material-design-icons); Roboto and Roboto Flex are OFL with Cyrillic — [Roboto Flex metadata](https://github.com/google/fonts/blob/main/ofl/robotoflex/METADATA.pb)
- **Google Sans Flex has no Cyrillic subset** on Google Fonts, so it cannot set Ukrainian — [Metadata](https://github.com/google/fonts/blob/main/ofl/googlesansflex/METADATA.pb). Non-Flex Google Sans is also OFL and does list Cyrillic — [Metadata](https://github.com/google/fonts/blob/main/ofl/googlesans/METADATA.pb). The names are Google trademarks and must not imply affiliation — [Trademarks](https://github.com/google/fonts/blob/main/ofl/googlesansflex/TRADEMARKS.md)
- **Apple fonts:** licensed only for mock-ups of software for Apple systems; embedding and website content excluded — [Fonts](https://developer.apple.com/fonts/) (published license texts dated 2016)
- **SF Symbols:** licensed solely for applications on Apple-branded products, and not for icons or logos, nor lookalikes there — [Xcode agreement §2.10](https://www.apple.com/legal/sla/docs/xcode.pdf)
- **Apple on brand:** use accent color sparingly, put brand color in the content layer; custom fonts acceptable, system fonts suggested for body — [Branding, Sept 2026](https://developer.apple.com/design/human-interface-guidelines/branding)
- **Fluent:** code is MIT — [License](https://github.com/microsoft/fluentui/blob/master/LICENSE); system icons are MIT — [Iconography](https://fluent2.microsoft.design/iconography). Segoe is licensed only for apps that use a Microsoft API or integrate with a Microsoft service, revocably — [Assets license, 2019](https://aka.ms/fluentui-assets-license). Fluent calls Segoe distinctively Microsoft — [Typography](https://fluent2.microsoft.design/typography). Its brand-color page speaks only of Microsoft 365 products — [Color](https://fluent2.microsoft.design/color)

### Inferences
- With another font and palette Fluent reads fairly neutral. Material keeps "Google" traits (tonal pastel surfaces, pills, FAB, floating labels), and Expressive strengthens them. Liquid Glass is unmistakably Apple.
- CSS `system-ui` yields SF or Segoe on their own platforms without shipping files. Not legal advice.

### Gaps
- The license of the guideline *texts* was not established; paraphrase, don't copy. No study of "looks like Google/Microsoft" was found.

## 5. Evidence and criticism

### Takeaway
Material has the only published research, but it is Google's own. Liquid Glass has the strongest documented usability criticism, and iOS 27 only partly answers it.

### Cited Findings
**M3 Expressive**
- Google: 46 studies, 18,000+ participants; key elements found up to 4× faster; preference up to 87% among ages 18–24. Google's caveats: not for every context (banking is its example), removing labels hurt usability, a sizeable minority preferred calmer designs — [Google Design, 2025](https://design.google/library/expressive-material-design-google-research)
- CHI '26 paper: 48 participants, 10 apps; 33% faster fixation, 20% faster task completion against the previous Material — [Google Research](https://research.google/pubs/usability-hasnt-peaked-exploring-how-expressive-design-overcomes-the-usability-plateau/)
- Independent review: positive overall, but oversized buttons, over-containerised lists and more clutter — [9to5Google, Dec 2025](https://9to5google.com/2025/12/27/recap-material-3-expressive/)
- Older, pre-M3 critique: Material undervalues information density — [Meiert](https://meiert.com/blog/material-design-flaws/) (search extract only)

**Liquid Glass**
- NN/g: poor legibility over busy backgrounds, text overlapping text, crowded targets, controls that move or hide, gratuitous motion — [NN/g, 2025-10-10](https://nngroup.com/articles/liquid-glass) (expert review, not a user test)
- After iOS 27: more readable by default, but severe legibility problems remain at the clearest setting — [MacStories, Sept 2026](https://www.macstories.net/stories/ios-and-ipados-27-review/2/)
- Apple itself restricts the material to controls and navigation, not content — [Materials](https://developer.apple.com/design/human-interface-guidelines/materials)

### Inferences
- Expressive evidence concerns finding one key action in consumer mobile apps. It supports large primary buttons for one-handed quick entry; it does not cover dense tables, desktop or expert repeated use.
- For text-heavy business screens, Liquid Glass adds contrast risk without clear benefit.

### Gaps
- Not found: independent replication of Google's studies, an NN/g evaluation of Expressive, rigorous WCAG measurement of Liquid Glass. User research on Fluent 2 was not searched for specifically.

## Overall judgement (inference)

| | Visual language for rebranded products | UX guidance, phone → desktop | Dense business data |
|---|---|---|---|
| Material 3 | Good if calm M3 is used and Expressive rationed | Strongest | Weak: no tables, opt-in density |
| Apple HIG | Not transferable to web | Good principles, native framing | Good table behavior advice |
| Fluent 2 | Neutral, desktop-sized | Thin on phones | Best in code, thin in guidance |

One reading: Material 3 as the skeleton (roles, breakpoints, navigation, panes), HIG for principles, Fluent as a reference for desktop sizing and grids. Rules for tables, calendars, forms and reports must come from enterprise systems outside this scope or be written.
