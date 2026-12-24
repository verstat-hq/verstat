---
type: research
description: What makers of product interfaces wrote about their look, and what studies measured, as of 2026-12-24 — Linear, Vercel Geist, Stripe and others; evidence on navigation, the size of a target, overlays, tables, forms, feedback and density; how one application adapts from a phone to a desktop, and what an installed web application can do on iOS and Android. Read before arguing for a look or a pattern by evidence.
date: 2026-12-24
related: [docs/research/design-systems/README.md, docs/decisions/0045-design-system.md]
---

# The practice of product interfaces, and the evidence

A part of [the research into design systems](README.md) of 2026-12-24. An AI agent with web search and page fetching collected it and retold it in its own words; inferences of the agent stand apart from what the sources say, and gaps are named.

Marks: **[F]** read at the source; **[S]** seen only in a search excerpt of that source; **[O]** a named author's opinion, not a measurement. Anything under "Inferences" is mine.

## 1. What characterizes the neutral product style, who described it, and what are its limits?

### Takeaway
It is a set of hierarchy rules (navigation recedes, content leads, gray does most of the work, one accent, 14 px text, few borders, little elevation), written down most concretely by Linear, Vercel and Stripe. It is not backed by published user testing, and its known weaknesses are weak clickability cues, low contrast, sameness, and no native answer for touch.

### Cited Findings
**Linear**
- [F] 2024-03-28: moved themes from HSL to perceptually uniform LCH; a theme went from 98 variables to three: base color, accent color, contrast. The contrast variable also yields high-contrast themes — [Linear, part II](https://linear.app/now/how-we-redesigned-the-linear-ui)
- [F] 2026-03-12: two principles, that an element takes no more attention than it deserves, and that structure is sensed rather than drawn. Sidebar dimmed, tabs compacted, fewer and smaller icons, fewer and softer separators, cool blue-gray moved to a warmer, less saturated gray. No measured results — [Linear refresh](https://linear.app/now/behind-the-latest-design-refresh)

**Vercel Geist** (live docs, read 2026-12-24)
- [F] Color steps have jobs: 1–3 component backgrounds (default/hover/active), 4–6 borders (default/hover/active), 7–8 high-contrast backgrounds, 9–10 secondary/primary text and icons — [Colors](https://vercel.com/geist/colors)
- [F] 14 px is the most used label and copy size; 13 px for secondary text and tight views; 12 px tertiary; 16 px in modals and roomier views — [Typography](https://vercel.com/geist/typography)
- [F] Elevation is a role (base, menu, modal, fullscreen), radii 6/12/16 px. take the lowest elevation that still looks raised; shadow must not be the only cue, and is weaker in dark themes — [Materials](https://vercel.com/geist/materials)
- [F] Web Interface Guidelines: hit area ≥24 px, ≥44 px on mobile; mobile input text ≥16 px (prevents iOS zoom); optimistic update with rollback or Undo; confirm destructive actions or offer Undo; delay spinners/skeletons ~150–300 ms and hold them ~300–500 ms; do not pre-disable submit; keep filters, tabs, panels in the URL — [Guidelines](https://vercel.com/design/guidelines)

**Stripe**
- [F] 2019-10-15: palette rebuilt in CIELAB so contrast follows from step distance: five levels apart guarantees small-text contrast (4.5:1), four levels guarantees icons and large text (3:1) — [Stripe](https://stripe.com/blog/accessible-color-systems)
- [S] Dashboard extensions: default to a drawer beside the page (ContextView); use a FocusView with a blocking backdrop only when the task must be finished start to end or needs space — [Stripe docs](https://docs.stripe.com/stripe-apps/design)

**Others**
- [F] Attio's design lead, 2026-03-06, names restraint and honesty first; AI makes semantic naming matter more — [Verified Insider](https://verifiedinsider.substack.com/p/design-at-attio)
- [F] Notion, 2026-03-26: the overcrowded sidebar was split into four tabs, sections toggleable, opt-in — [Notion release](https://www.notion.com/releases/2026-03-26)
- [F] Figma UI3, 2024-10-01: floating panels were reversed to fixed, resizable ones because they cramped the canvas on small screens and made people slower — [Figma](https://www.figma.com/blog/our-approach-to-designing-ui3/)
- [F] Slack moved search into the left navigation, then back to the top after research, pilots and usage data showed people could not find it — [Slack Design](https://slack.design/articles/how-our-biggest-redesign-yet-came-to-be/)

**Limits and criticism**
- [S] NN/g, 2017: on nine page pairs, weak clickability signifiers meant 22% more time and 25% more fixations. NN/g says the problem is weak signifiers, not flatness itself — [study](https://www.nngroup.com/articles/flat-ui-less-attention-cause-uncertainty/), [response](https://www.nngroup.com/articles/response-criticisms-flat-design/)
- [S] A March 2026 preprint argues, from a literature review and walkthroughs of six tools (not a user experiment), that AI "vibe coding" pushes web design toward dominant aesthetics — [arXiv 2603.13036](https://arxiv.org/abs/2603.13036)
- [S][O] That every product now looks like shadcn is a common complaint of practitioners, often from vendors selling alternatives — [UX Collective](https://uxdesign.cc/ai-design-isnt-ugly-it-s-fluent-and-that-s-the-problem-131b2f4eb78c)
- [F][O] NN/g, 2026-01-16: UI is a weaker differentiator because systems made it cheap, so design of the surface alone no longer sets a product apart — [State of UX 2026](https://www.nngroup.com/articles/state-of-ux-2026/)

### Inferences
- Versus Material/Fluent/Apple: those are platform languages with their own color logic, shape and motion identity. The neutral style is a hierarchy discipline that leaves brand to one accent and a font. That makes it the easiest base for multi-brand products, and also why unmodified versions look alike.
- Recipe for tenant branding: Linear's three inputs, Geist's step roles, Stripe's step-distance rule. The tenant supplies little; the system derives and guarantees contrast.
- 13–14 px text is a desktop value. On a phone used standing, body text and inputs need about 16 px; the iOS input-zoom rule forces this for inputs anyway.
- Figma's panels and Slack's search were both reversed: daily tools are punished for novelty in frame and navigation.

### Gaps
- No design-rationale writing found from Airtable, Intercom or Toast. Airtable's community forum shows complaints about its sidebar; that is anecdotal.
- No controlled study found that the neutral style itself improves performance, nor one measuring command menus. NN/g only says accelerators must not be required to learn the interface — [S] [NN/g](https://www.nngroup.com/articles/ui-accelerators/)

## 2. What does the evidence say about UX patterns?

### Takeaway
Evidence is good for visible navigation, target size, clickability cues and not showing errors early. It is thin or mixed for density, skeletons, bottom tab bars as such, and "thumb zone" maps.

### Cited Findings
**Navigation**
- [F] NN/g 2016, 179 people, 6 sites: hidden navigation used in 27% of cases on desktop vs 48–50% visible/combo; on mobile 57% vs 86%. Tasks 39%+ slower on desktop, 15% slower on mobile; discoverability down over 20%. Four or fewer top-level links: show them all — [NN/g](https://www.nngroup.com/articles/hamburger-menus/). It did **not** test bottom tab bars; for those I found only a thesis and a 42-person practitioner test.

**Touch**
- [F] WCAG 2.2 SC 2.5.8 (AA): 24×24 CSS px, or spacing so that 24 px circles do not intersect; 44×44 is the stricter 2.5.5 — [W3C](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- [F] Apple: iOS default control 44×44 pt, minimum 28×28 pt; spacing matters as much as size, about 12 pt around bezelled elements — [HIG](https://developer.apple.com/design/human-interface-guidelines/accessibility)
- [S] Android: at least 48×48 dp (about 9 mm), 8 dp apart — [Google](https://support.google.com/accessibility/android/answer/7101858?hl=en)
- [S] One-handed thumb study (2006): 9.2 mm for single taps, 9.6 mm for serial taps — [Parhi et al.](https://www.microsoft.com/en-us/research/?p=155150)
- [S] Walking lowers performance; larger targets reduce errors and time (2010, 16 people) — [Schildbach & Rukzio](https://www.uni-ulm.de/fileadmin/website_uni_ulm/iui.inst.100/institut/Papers/Prof_Rukzio/2010/SchildbachMobileHCI2010.pdf)
- [F] Hoober, 2017: 75% touch with one thumb, but fewer than half hold one-handed; accuracy is best mid-screen (about 7 mm targets suffice) and worst in corners (about 12 mm). He calls the familiar thumb-sweep chart "incorrect" — [UXmatters](https://www.uxmatters.com/mt/archives/2017/03/design-for-fingers-touch-and-people-part-1.php)

**Overlays**
- [F] Bottom sheets (NN/g, 2023): the argument from reachability is mostly wrong. Use for short tasks that need background context; support Back; always show a close button; never stack; do not replace page flows — [NN/g](https://www.nngroup.com/articles/bottom-sheet/)
- [F] Record editing beside a table (NN/g, 2022): nonmodal side panel preferred; modals discouraged for deep editing since they hide neighboring rows; inline editing only for narrow tables with a distinct edit state — [NN/g](https://www.nngroup.com/articles/data-tables/)
- [F][O] Smashing, March 2026: drawers beat modals in complex enterprise work; modals are for deliberately slowing people; long multi-step work belongs on pages — [Smashing](https://www.smashingmagazine.com/2026/03/modal-separate-page-ux-decision-tree/)

**Tables**
- [F] Mobile (2017): lock header row and left column, let users choose columns, show cut-off content as the scroll cue, treat rotation as a last resort. Cards are not recommended there — [NN/g](https://www.nngroup.com/articles/mobile-tables/). [S] NN/g notes adjacent columns compare better than cards — [NN/g](https://www.nngroup.com/articles/data-tables/)

**Forms**
- [F] Wroblewski, 2009, 22 people: inline validation gave 22% more success, 22% fewer errors, 42% less time — [A List Apart](https://alistapart.com/article/inline-validation-in-web-forms/). Validating after an answer was 7–10 s faster than validating while typing, except for strict fields such as username and password.
- [S] Baymard: validate on leaving the field, clear the error as soon as it is fixed; 31% of sites have no inline validation (32% elsewhere in the same article) — [Baymard](https://baymard.com/research-articles/inline-form-validation)
- [S] Conflict: Bargas-Avila et al. 2007 found errors shown together after completion worked better; a later Korean replication found the opposite — [paper](https://edoc-vmtest.ub.unibas.ch/8009/1/iwc19-0330.pdf), [replication](https://koreascience.kr/article/CFKO200925752344789.pdf). I read neither in full.

**Feedback and safety**
- [S] Skeletons: Viget 2017 (about 136 people) found the skeleton felt **slowest**; a small 2018 test found it slightly faster — [Viget](https://viget.com/articles/a-bone-to-pick-with-skeleton-screens), [Chung](https://uxdesign.cc/what-you-should-know-about-skeleton-screens-a820c45a571a). No reliable winner.
- [S] Confirm only serious, irreversible actions, name the object and consequence; overuse trains click-through; otherwise offer undo — [NN/g](https://www.nngroup.com/articles/confirmation-dialog/)

**Dark mode**
- [S] Light mode gives better reading performance for normal vision, more so with small text (2020 review) — [NN/g](https://www.nngroup.com/articles/dark-mode/)

**Density**
- [F][O] Density is the value to the user over the time and the space that the interface takes, so speed counts; a concept, not a measure — [Ström-Awn](https://mattstromawn.com/writing/ui-density)

### Inferences
- For a standing worker, aim for 48 px targets with 8 px gaps in primary flows, larger for bottom-corner and edge actions. WCAG's 24 px is a compliance floor, not a target.
- Bottom tabs are justified because they are **visible**, not because the bottom is easiest to reach.
- Form default: validate on blur, re-validate on change once in error, check all on submit and focus the first error.
- Light theme should be the tuned default for dense tables; dark is a supported option.

### Gaps
- No controlled study of dense vs sparse enterprise screens for experts.
- Most numbers date from 2006–2017 and come from websites, not work apps.

## 3. How does one app adapt from phone to desktop, and what can a PWA do in December 2026?

### Takeaway
The structure is settled: one information architecture, a navigation container and pane count that change with width. The PWA gap on iOS narrowed ten days ago with keyboard resizing in Safari 27.3; haptics and install prompts remain closed.

### Cited Findings
**Structure**
- [S] Android: list and detail side by side at expanded width (≥840 dp), one pane below that with Back returning to the list; bottom bar on compact (<600 dp), rail above — [Canonical layouts](https://developer.android.com/develop/adaptive-apps/guides/canonical-layouts), [navigation](https://developer.android.com/develop/ui/views/layout/build-responsive-navigation)
- [S] Apple: choose by size class, not device; consider switching a tab bar to a sidebar when space allows — [HIG tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars)
- [F] Slack iPad (post undated on the page): three modes (regular, semi-compact, compact); all the customers asked preferred side tabs + sidebar + content; the sidebar auto-hides in the middle mode — [Slack Design](https://slack.design/articles/how-we-redesigned-slack-for-the-ipad/)
- [F] Linear mobile, 2025-10: bottom toolbar for core workflows and Create on every screen — [changelog](https://linear.app/changelog/2025-10-16-mobile-app-redesign). Its tab bar is custom so it can exceed five items — [Linear](https://linear.app/now/linear-liquid-glass)

**Work on a phone**
- [F] Airbnb hosts, 2023: setting many dates tap by tap took too long, so range selection became pause-and-swipe, plus a year view — [Airbnb](https://www.airbnb.com/resources/hosting-homes/a/swipe-to-select-and-yearly-view-585). [S] Over 40 designs were tested with hosts — [Airbnb Design](https://airbnb.design/co-designing-with-hosts/)
- [S] Square POS moved to a customizable bottom bar; sellers complained of more taps (one: 5 instead of 2). Undated; both pages returned 403, so excerpts only — [Square](https://squareup.com/us/en/blog/square-pos-redesign), [community](https://community.squareup.com/t5/Point-of-Sale/New-Square-POS-App-interface-is-awful/m-p/663327)

**PWA capabilities**
- [F] Keyboard: Safari 27.3 (2026-12-14) adds `interactive-widget`; `resizes-content` moves bottom-fixed bars above the keyboard; default stays `resizes-visual`. Also `<dialog closedby>`, `CloseWatcher`, `popover="hint"` — [WebKit](https://webkit.org/blog/18661/webkit-features-for-safari-27-3/). A beta tester reported `resizes-content` still hiding an input (2026-11-06) — [WebKit bug](https://bugs.webkit.org/show_bug.cgi?id=259770)
- [S] Cross-document view transitions: Chrome 126, Safari 18.2, [F] Firefox 162 (2026-12-08). MDN calls it Baseline 2026, Can I Use still shows Firefox partial — [MDN](https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/162), [Can I Use](https://caniuse.com/cross-document-view-transitions)
- [F] Haptics: no Vibration API on iOS — [firt.dev, updated 2026-10-13](https://firt.dev/notes/pwa-ios/). The hidden-switch workaround is reported dead from iOS 26.5 by a library author, with no Apple statement found — [ios-haptics](https://unpkg.com/ios-haptics@3.1.1/README.md)
- [F] iOS: no `beforeinstallprompt`, Background Sync, manifest shortcuts or share target; push only when installed (16.4+) — [firt.dev](https://firt.dev/notes/pwa-ios/)
- [S] Safe areas: `viewport-fit=cover` plus `env(safe-area-inset-*)`; on Android Chrome the bottom inset is dynamic, so position with it rather than padding, and use `safe-area-max-inset-bottom` (Chrome 135+) — [Chrome](https://developer.chrome.com/docs/css-ui/edge-to-edge)

### Inferences
- Mapping: bottom tabs (≤5) → rail → sidebar; pushed detail page → side panel; bottom sheet → popover, dialog or panel by task length; table → list of records on the phone, with a frozen-column table kept where people compare.
- Because old iOS versions stay in use, bottom bars still need a `visualViewport` fallback; treat `interactive-widget` as an enhancement.
- Count taps on the three most frequent phone tasks before changing layout: the Square and Airbnb cases are both about tap count.

### Gaps
- No public design writing found on Toast, Jobber or ServiceTitan phone interfaces.
- Not verified by test: `interactive-widget` in an installed Home Screen app; Android 16 PWA edge-to-edge behavior.

## 4. Where did product UI go in 2026, and what is durable?

### Takeaway
Glass effects look like fashion that even Apple made adjustable; emphasis on one key action, calmer chrome, semantic tokens and small structured widgets inside chat look durable.

### Cited Findings
- [F][O] NN/g, 2025-10-10: iOS 26 puts spectacle before use: poor legibility, crowded targets, shifting controls — [NN/g](https://www.nngroup.com/articles/liquid-glass/)
- [S] iOS 27 added a system-wide Liquid Glass transparency slider after readability complaints (beta-period coverage) — [9to5Mac](https://9to5mac.com/2026/06/15/ios-27-adds-new-liquid-glass-slider-on-iphone-heres-what-it-lets-you-do/).
- [F] Linear, 2025-10-21, built its own restrained glass, skipping refraction because dense professional screens need legibility; it frames this as Apple's consumer Aqua vs professional ProKit — [Linear](https://linear.app/now/linear-liquid-glass)
- [F] M3 Expressive (Google's own research, about 2025): 46 studies, 18,000+ people; key elements found up to 4× faster; over-45s matched younger users. Caveats: a banking app may not suit it, breaking known patterns or removing labels hurt usability, and a strong minority preferred calmer designs — [Google Design](https://design.google/library/expressive-material-design-google-research)
- [F][O] NN/g, 2026-03-06: generated UI works best so far as small controls inside chat (checkboxes, multiple choice), with guardrails; based on examples, not tests — [NN/g](https://www.nngroup.com/articles/genui-buttons-and-checkboxes/)
- [F][O] NN/g sees people tired of AI in 2026; trust, control and transparency are the design problem, and the fundamentals stay — [NN/g](https://www.nngroup.com/articles/state-of-ux-2026/)

### Inferences
- The transferable part of M3 Expressive is size and contrast for the single main action on a phone screen, which the neutral style tends to under-do. The shapes and bouncy motion are brand, not evidence.
- Durable: calm chrome, tokens by role, visible navigation, side panels, structured input in chat. Fashion: refraction, floating chrome, AI badges.
- A neutral desktop layer plus a larger, bolder "at work" phone layer over the same tokens fits this use better than either style alone.

### Gaps
- No independent replication of Google's Expressive numbers found.
- No source found that ranks 2026 trends by measured outcome; the durable/fashion split is judgement.
