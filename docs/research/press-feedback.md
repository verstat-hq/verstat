---
type: research
description: How kits and platforms answer a press, as of 2026-12-24, and what the kit's own components were measured to do — the ripple of Vuetify and of the Material family with its timings, the calm kits without a ripple, what makes a press late or invisible in a browser, the evidence on delays, what comes after the press, and the options for the kit with their costs; and measurements of the kit in Chrome and in Safari on an iPhone simulator beside Vuetify. Read before changing how a component of the kit answers a press, or arguing for or against a ripple.
date: 2026-12-24
related: [docs/research/design-systems/README.md, docs/decisions/0045-design-system.md, docs/decisions/0048-input-and-gestures.md, work/2026-12-24-refresh-of-the-kit/README.md]
---

# The answer to a press: how others give it, and what the kit does

On 2026-12-24 the maintainer said that the kit doesn't answer a press, and named the ripple of Vuetify as an example of what they like: every press is clearly felt. One AI agent collected how kits and platforms do it, from their source and documents, retold in its own words; another measured the kit. The sections "Findings", "Inferences" and "Gaps" are the first agent's, written without reading the kit; "Measurements of the kit" is the second's.

Read 2026-12-24. Source read at tags: Vuetify v4.4.2, MUI v9.6.0, Material Web v2.5.0, Base UI v1.10.0, Tailwind v4.3.5, React v19.3.1; `main`/`v3` branches for the rest (links to branches drift). "Secondary" = the number was read in another paper or abstract, not in the full original. "Snippet" = seen only in a search result.

## Measurements of the kit

Made on 2026-12-24 on the stands of the site, built from `main` at about cdeb99e, with the kit's default palette in its light theme.

**How.** Chrome 159, headless, driven over its debugging protocol. For each different pressable element of every stand of the kit, a picture before the press and pictures in the pressed state, with the transitions stopped at 50, 100 and 200 ms; the difference is the mean ΔE (CIE76) over the element. About 2 is what an eye notices side by side. The pressed state was set by a pointer in the layout of a phone, 390 × 844, with `hover: none`. Then a real short touch of 60 ms on some elements, with pictures one after another for 750 ms, and the same on a page with Vuetify 4.4.2. Then Safari of iOS 26.5 on the simulator of an iPhone 17, with a script that logged `:active` and the styles by frames.

**The pressed state, in the layout of a phone.** Of 95 different elements, some of them the stands' own controls and labels, 55 didn't change at all, and 33 reached a ΔE of 2 by 200 ms; by 50 ms, 17 did.

| Element | ΔE at 50 ms | at 200 ms |
|---|---|---|
| `Button` filled, the main button of a window | 0 to 0.4 | 0 to 1.1, only the shadow |
| `Button` tonal, elevated | 0 | 0 |
| `Button` outlined, text; `IconButton` | 1.1 to 1.5 | 5.0 to 6.8 |
| Item of the bottom navigation, of the side panel, of the system menu | 0 to 0.3 | 0 to 0.3 |
| `Tabs`, header of a sorted column, row of a group, radio and checkbox rows, switch card | 0 | 0 |
| Value of a `Chip`, column of hours, country of a phone number, "Today" | 0 | 0 |
| Option of `Select` | 2.7 | 5.4 |
| Day of the calendar | 1.2 | 2.7 |
| `LanguageToggle`, `ThemeToggle`, which shrink at once | 2.5 to 4.5 | the same |

The rows of `Table` weren't among the measured elements; by the code they have no pressed state either ([the audit](kit-audit.md)).

**A short touch of 60 ms, in Chrome with the emulation of a phone.** The time is from the finger down.

| | Peak ΔE | Seen, ΔE of 2 or more |
|---|---|---|
| The kit, `Button` filled | 0.8 | never |
| The kit, `Button` tonal, elevated | 0 | never |
| The kit, `Button` outlined, text | 5.1, 5.4 | from about 184 to 334 ms |
| Vuetify, filled button | 33 to 35 | from about 135–170 to 765–800 ms |
| Vuetify, outlined, text | 16, 18 | from about 135 to 785 ms |
| Vuetify, item of a list, tab, card, item of the bottom navigation | 17 to 26 | from about 135–185 to 750–800 ms |

So a press in Vuetify is about three times stronger than the strongest one in the kit and is seen about four times longer; on the main button the kit shows nothing. In this emulation, Chrome set `:active` only once the finger was up, and held it for 150 ms, less than the 200 ms of the kit's transition.

**Safari on the iPhone simulator.**

- `:active` came with the finger down, in the same frame, and left with the finger. So in an application of React, the listener that React puts on its root is enough for Safari: the gap named below is closed for the browser, though not for an installed application.
- A touch of 77 ms on an outlined button reached 0.07 of the 0.12 of its background, a little over half, when the finger left, and faded in about 130 ms.
- In a drag that scrolled the page, the element under the finger kept `:active` till the finger was up, 613 ms, though `pointercancel` had come at 93 ms. So a row with an immediate pressed state would stay lit through the scroll.
- Two quick touches on a `Button` selected its text and opened the menu "Copy": `Button` and `IconButton` don't set `user-select: none`, as `Tabs`, `SegmentedControl` and the navigation do.

**Not measured:** a real phone, an installed application, a real Android. Material Web gave no usable numbers in this setup, and is left out.

## Findings

### 1. Vuetify 4.4.2

Directive: [index.ts](https://github.com/vuetifyjs/vuetify/blob/v4.4.2/packages/vuetify/src/directives/ripple/index.ts), [VRipple.sass](https://github.com/vuetifyjs/vuetify/blob/v4.4.2/packages/vuetify/src/directives/ripple/VRipple.sass), [_variables.scss](https://github.com/vuetifyjs/vuetify/blob/v4.4.2/packages/vuetify/src/directives/ripple/_variables.scss).

- **Trigger**: `mousedown` at once; `touchstart` after **80 ms** (`DELAY_RIPPLE`). `touchmove` before that cancels it (scroll). If the finger lifts earlier, `touchend` shows the ripple immediately, so a quick tap always gets one.
- **Timing**: in = transform 250 ms + opacity 100 ms, out = opacity 300 ms, easing `cubic-bezier(0,0,.2,1)`. Stays at least **250 ms** from the start before fading: a short tap plays for about 550 ms in all.
- **Look**: `currentColor` at opacity **0.25** x overlay multiplier (1 or 2 by the surface's luminance, [theme.ts](https://github.com/vuetifyjs/vuetify/blob/v4.4.2/packages/vuetify/src/composables/theme.ts)). Diameter = the element's diagonal; starts at scale 0.3 (circle 0.15) under the finger, moves to the centre. `center` for icon buttons and keyboard; `circle` + `center` for checkbox/radio/switch/slider thumb.
- **Keyboard**: default keys `['Enter','Space']` compared with `event.key`. `event.key` of the space bar is `' '`, so by the source Space does not match (inference; not run).
- **DOM**: two `<span>` created per press and removed after; container `overflow: hidden; contain: strict; border-radius: inherit`; sets `position: relative` on a static host.
- **Nested targets**: only the inner element ripples (the event is marked); `v-ripple.stop` blocks the outer one.
- **On by default**: VBtn (so VTab, app-bar icon, FAB), VCard and VChip and VListItem *only when clickable*, VStepperItem (when editable), VSlider thumb, VCheckbox/VRadio/VSwitch (through VSelectionControl), VCalendar events. **Off by default**: VExpansionPanelTitle, VRating, VTreeviewItem, date-picker days, checkboxes inside select lists. **None**: table rows, text fields. VNavigationBtn has no ripple: a plain `:active` overlay at `--v-pressed-opacity` ([sass](https://github.com/vuetifyjs/vuetify/blob/v4.4.2/packages/vuetify/src/components/VNavigationBtn/VNavigationBtn.sass)).
- **Overlay** (`__overlay`, [_states.sass](https://github.com/vuetifyjs/vuetify/blob/v4.4.2/packages/vuetify/src/styles/tools/_states.sass)): hover .04, focus .12, activated .12; a pressed token exists (.12 light, .16 dark) but the shared `states` mixin does not use it: on a VBtn the press *is* the ripple. Overlay fades in 280 ms on VBtn, 200 ms on list items.
- **Global off**: `defaults: { global: { ripple: false } }` ([docs](https://github.com/vuetifyjs/vuetify/blob/v4.4.2/packages/docs/src/pages/en/features/global-configuration.md)). **Reduced motion**: growth is dropped, only a 100 ms opacity change remains.

### 2. Material family

| | Press starts on touch | Grow | Fade in | Minimum | Fade out | Opacity |
|---|---|---|---|---|---|---|
| Vuetify | 80 ms | 250 | 100 | 250 | 300 | .25 |
| [Material Web](https://github.com/material-components/material-web/blob/v2.5.0/ripple/internal/ripple.ts) | 150 ms | 450 | [105](https://github.com/material-components/material-web/blob/v2.5.0/ripple/internal/_ripple.scss) | 225 | 375 | .12 |
| [MUI](https://github.com/mui/material-ui/blob/v9.6.0/packages/mui-material/src/ButtonBase/TouchRipple.js) | 80 ms | 550 | within grow (.1 to .3) | none | 550 | .3 |
| [Compose](https://github.com/androidx/androidx/blob/androidx-main/compose/material/material-ripple/src/commonMain/kotlin/androidx/compose/material/ripple/RippleAnimation.kt) | tap timeout, 100 ms, only inside a scrollable | 225 | 75 | 225 | 150 | .10 |
| [Android view, solid](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/graphics/java/android/graphics/drawable/RippleForeground.java) | 100 ms in scrollables | 225 | 75 | 225 | 150 | theme |
| [Android view, patterned](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/graphics/java/android/graphics/drawable/RippleAnimationSession.java) | same | 450 | - | - | 375 | theme |

- **State layers**: current M3 tokens are hover **.08**, focus **.10**, pressed **.10**, dragged **.16** ([Material Web latest tokens, v34](https://github.com/material-components/material-web/blob/v2.5.0/tokens/versions/latest/sass/_md-sys-state.scss), [Compose tokens](https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/StateLayerTokens.kt)). Material Web itself still ships the older .12 for focus/pressed ([v0.192](https://github.com/material-components/material-web/blob/v2.5.0/tokens/versions/v0_192/_md-sys-state.scss)).
- **Quick tap always shows**: the three web ones and Compose emit the press on finger-up if the delay has not ended; Compose then jumps to full opacity instead of finishing the fade-in ([Clickable.kt](https://github.com/androidx/androidx/blob/androidx-main/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/Clickable.kt)). Android: `TAP_TIMEOUT` 100 ms, `PRESSED_STATE_DURATION` 64 ms ([ViewConfiguration](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/core/java/android/view/ViewConfiguration.java)).
- **Material Web mechanics**: one element with a `::before` hover layer (15 ms) and an `::after` press layer animated by **WAAPI on the pseudo-element**; soft-edged radial gradient; 2.7 KB gzip ([size.md](https://github.com/material-components/material-web/blob/v2.5.0/docs/size.md)). No `prefers-reduced-motion` rule in these two files. The library is [in maintenance mode](https://github.com/material-components/material-web).
- **MUI cost**: the ripple is React state, with a root span and two nodes per ripple; mounted lazily on first interaction "for performance" ([useLazyRipple](https://github.com/mui/material-ui/blob/v9.6.0/packages/mui-material/src/useLazyRipple/useLazyRipple.ts)). Reduced motion is a theme setting (`theme.motion.reducedMotion`: `system`/`always`).

### 3. Schools without ripple

- **iOS**. HIG: a custom button must always have a press state, since without one it can feel unresponsive and people wonder whether input was accepted ([Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)). Navigation lists keep the selected row highlighted; option lists highlight briefly, then show a checkmark ([Lists](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables)). Avoid *added motion* on frequent interactions; keep feedback brief ([Motion](https://developer.apple.com/design/human-interface-guidelines/motion)). Scroll views hold touch-down until scrolling is ruled out, on by default ([delaysContentTouches](https://developer.apple.com/documentation/uikit/uiscrollview/delayscontenttouches)).
- **Linear** (CSS of [linear.app](https://linear.app), the marketing site, which embeds product components; not the app). Tokens: `--speed-highlightFadeIn: 0s`, `--speed-highlightFadeOut: .15s`, `--speed-quickTransition: .1s`, `--min-tap-size: 44px`. Component classes set `transition-duration: 0s` on `:active` and on hover, plus a background step. The site's own buttons: 160 ms ease-out, `:active` = background + `scale(.97)`.
- **GitHub Primer**: 80 ms transition on colors, `:active { transition: none }` ([ButtonBase](https://github.com/primer/react/blob/main/packages/react/src/Button/ButtonBase.module.css)): the same instant attack.
- **Radix Themes**: no color transition on buttons at all; `:active` = next color step + `brightness(.92) saturate(1.1)`; on `(pointer: coarse)` solid and classic buttons also get a **0.5em soft accent outline**, commented as a better tap highlight, visible around the finger ([base-button.css](https://github.com/radix-ui/themes/blob/main/packages/radix-ui-themes/src/components/_internal/base-button.css)).
- **shadcn/ui**: the current eight styles use `active:translate-y-px` on buttons, not on menu triggers; the older new-york button has no `active:` at all; table rows have hover only ([style-vega.css](https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/styles/style-vega.css)).
- **HeroUI**. v2: Framer Motion ripple (200-750 ms by size, start opacity .35) + press scale .97 ([ripple.tsx](https://github.com/heroui-inc/heroui/blob/v2/packages/components/ripple/src/ripple.tsx)). **v3 dropped the ripple**: scale **.97** (sm .98, lg .96, list/menu items .98, close button .93), transform 250 ms, background 100 ms, `motion-reduce:transition-none` ([button.css](https://github.com/heroui-inc/heroui/blob/v3/packages/styles/components/button.css)).
- **React Aria / Spectrum 2**: `usePress` sets `isPressed` on `pointerdown` with **no touch delay**, clears it when the pointer leaves the target, restores on return; [9.4 KB gzip as source text](https://github.com/adobe/react-spectrum/blob/main/packages/react-aria/src/interactions/usePress.ts). S2 `pressScale`: perspective push of -2px in depth, so a wide button shrinks proportionally less ([pressScale.ts](https://github.com/adobe/react-spectrum/blob/main/packages/@react-spectrum/s2/src/pressScale.ts)).
- **Base UI**: unstyled; `data-pressed` on Toggle means toggled on, not finger down.
- **Geist**: button transition 150 ms on border, background, color, transform, shadow; `data-hover`/`data-active` hooks; no scale found on the Button page ([page](https://vercel.com/geist/button)).
- *Opinion*. Vercel guidelines: `:active` must have more contrast than rest; never `transition: all`; set `touch-action: manipulation`; make the tap highlight fit the design ([README](https://github.com/vercel-labs/web-interface-guidelines)). Emil Kowalski: `scale(.97)` on `:active` makes an interface feel more responsive at once ([tips](https://emilkowal.ski/ui/7-practical-animation-tips)). NN/g: show the pressed state within about 100-150 ms, or people press again ([Button states](https://www.nngroup.com/articles/button-states-communicate-interaction/)).

### 4. Web platform: why a press looks late or invisible

- **iOS `:active`**: not applied unless a `touchstart` handler exists on the element or `body` ([compat data](https://github.com/mdn/browser-compat-data/blob/main/css/selectors/active.json)); [WebKit bug 138816](https://bugs.webkit.org/show_bug.cgi?id=138816) is open since 2014, last reproduction there is iOS 17.6.1; [a March 2026 report](https://bugs.webkit.org/show_bug.cgi?id=310540) still describes the workaround. With a handler, `:active` starts at touchstart (also while a scroll begins) and ends at touchend, with no minimum time (same bug, 2014 description).
- **React** adds `touchstart` listeners to the root container and to portal containers ([DOMPluginEventSystem](https://github.com/facebook/react/blob/v19.3.1/packages/react-dom-bindings/src/events/DOMPluginEventSystem.js)).
- **iOS tap highlight**: WebKit's highlight for a held finger waits 120 ms (`highlightDelay = 0.12`, [source](https://github.com/WebKit/WebKit/blob/main/Source/WebKit/UIProcess/ios/WKContentViewInteraction.mm)). **Tailwind's preflight sets `-webkit-tap-highlight-color: transparent`** ([preflight.css](https://github.com/tailwindlabs/tailwindcss/blob/v4.3.5/packages/tailwindcss/preflight.css)): the browser's own feedback is off in every Tailwind app.
- **Hover**: Tailwind 4 puts `hover:` under `(hover: hover)` ([upgrade guide](https://tailwindcss.com/docs/upgrade-guide)). A component with only `hover:` styles gives a phone nothing.
- **Android Chrome** already does it right: `:active` starts at "show press" = the tap timeout, 100 ms ([config](https://chromium.googlesource.com/chromium/src/+/refs/heads/main/ui/events/gesture_detection/gesture_configuration_android.cc)), or at finger-up for a shorter tap ([filter](https://chromium.googlesource.com/chromium/src/+/refs/heads/main/ui/events/gesture_detection/touch_disposition_gesture_filter.cc)), and is then held for at least **150 ms**, so that a person notices it ([event_handler.cc](https://chromium.googlesource.com/chromium/src/+/refs/heads/main/third_party/blink/renderer/core/input/event_handler.cc)).
- **Transition into the pressed state**: Tailwind's default is 150 ms `cubic-bezier(.4,0,.2,1)` ([theme.css](https://github.com/tailwindlabs/tailwindcss/blob/v4.3.5/packages/tailwindcss/theme.css)). Calculated share of the change reached at release: 80 ms tap: 81 % at 150 ms, 61 % at 200, 28 % at 300; 50 ms tap: 46 / 24 / 9 %.
- **300 ms delay**: gone with `width=device-width` (Chrome 32, iOS 9.3) ([Chrome](https://developer.chrome.com/blog/300ms-tap-delay-gone-away)); `touch-action: manipulation` works on iOS since 9.3 (compat data). React Aria uses `pan-x pan-y pinch-zoom` instead, because in Safari `manipulation` suppresses `pointercancel` on scroll (comment in usePress).
- **`:active` semantics**: matches ancestors of the pressed element too, and a button held by Space ([HTML](https://html.spec.whatwg.org/multipage/semantics-other.html#selector-active)). A row lights up when a button inside it is pressed unless excluded.
- **`click` fires on release**: feedback bound to `click` is late by the whole contact. WCAG 2.5.2 (A) restricts *executing* on the down event, not showing feedback ([Understanding](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html)).
- **INP**: good at or under 200 ms, poor over 500 ms, 75th percentile ([web.dev](https://web.dev/articles/inp)); looser than the thresholds in section 5.
- **Haptics**: Vibration API: Chrome Android yes (needs a gesture), Safari never, Firefox removed or disabled ([compat data](https://github.com/mdn/browser-compat-data/blob/main/api/Navigator.json)). iOS 18 added haptics for `<input type=checkbox switch>` ([release notes](https://developer.apple.com/documentation/safari-release-notes/safari-18-release-notes)); script-made triggering now needs user activation ([bug 285120](https://bugs.webkit.org/show_bug.cgi?id=285120)). A library author says iOS 26.5 closed the scripted label trick (snippet; not in Apple's 26.5 notes); [the library](https://unpkg.com/ios-haptics/README.md) now lays a hidden switch over the button for a real tap to hit.
- **Reduced motion**: WCAG 2.3.3 (AAA) covers motion from interaction; color and opacity changes are not motion ([Understanding](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)). A color layer may stay; growth and scale should go.

### 5. Evidence

- **0.1 s feels instantaneous; 1 s keeps the flow of thought; 10 s keeps attention** ([Nielsen, 1993, updated 2014](https://www.nngroup.com/articles/response-times-3-important-limits/)).
- **Virtual buttons on phones** (Kaaresoja, Brewster, Lantz, 2014, 0-300 ms tested): visual feedback seems simultaneous at about 32 ms; perceived quality drops significantly between **100 and 150 ms**; guideline **30-85 ms** visual, 5-50 tactile, 20-70 audio ([ACM TAP](https://doi.org/10.1145/2611387), abstract).
- **Noticeable difference for a tap** on a touchscreen: 69 ms; dragging 11 ms (Deber et al., 2015; secondary, in [arXiv 2408.02525](https://arxiv.org/html/2408.02525v1)).
- **Tap length**: 133 +/- 83 ms, 13 people, lab, "completion time" ([Asakawa et al., 2017](https://pubmed.ncbi.nlm.nih.gov/28314216/), abstract). So taps of 50-80 ms are ordinary.
- **No evidence found** that a ripple beats another pressed state in speed, errors or preference: no controlled study turned up in web and OpenAlex searches.

### 6. After the press

- **Vercel guidelines**: keep the label and add an indicator; delay a spinner 150-300 ms, then show it at least 300-500 ms; update optimistically when success is likely, on failure roll back or offer Undo; confirm destructive actions or give Undo.
- **Geist**: Spinner for single waits of about 1-3 s; Skeleton when the layout is known; toasts for non-blocking acknowledgement, never alone for failures to act on; Undo stays 5-10 s ([toast](https://vercel.com/geist/toast), [spinner](https://vercel.com/geist/spinner)).
- **Primer**: nothing under 1 s; indeterminate 1-3 s; determinate from 3 s; background over 10 s; show and announce success ([Loading](https://primer.style/product/ui-patterns/loading/)). **NN/g** agrees: no indicator under 1 s, spinner 2-10 s, progress bar over 10 s ([Skeletons](https://www.nngroup.com/articles/skeleton-screens/)).
- **Carbon**: InlineLoading shows success for 1.5 s ([source](https://github.com/carbon-design-system/carbon/blob/main/packages/react/src/components/InlineLoading/InlineLoading.tsx)).
- **Vuetify**: `loading` hides the label, centres a spinner, disables pointer events; snackbar 5 s.
- **Apple**: activity indicator inside the button, label may change ("Checkout" to "Checking out..."); confirm success only for significant actions ([Feedback](https://developer.apple.com/design/human-interface-guidelines/feedback)).
- **Conflict**: Vercel shows a spinner from 150-300 ms, Primer and NN/g not before 1 s. All want to avoid a flash of spinner.

## Inferences

1. **The maintainer probably feels missing feedback, not a missing ripple.** Three causes stack on a phone: hover does not exist there, Tailwind removes the native highlight, and `:active` is either absent or eased in over 150-200 ms, longer than many taps. The measurements above confirm it.
2. **What makes Vuetify's press "felt"** is reproducible without a circle: it starts at once with a mouse, a quick tap is never lost, it stays visible at least 250 ms, and its .25 opacity is 2-2.5 times M3's pressed layer.
3. **The calm kits converge on the opposite envelope**: instant attack, short release (Linear 0 / 150 ms, Primer none / 80 ms), sometimes scale .97. This fits the neutral direction and the 30-85 ms guideline.
4. **CSS alone has one hole: iOS has no minimum visible time.** An 80 ms tap with instant attack shows for 80 ms, then fades over the release. A 150-250 ms release largely covers it; if not, a small `pointerdown` helper that holds `data-pressed` for about 150 ms (Chrome's number) closes it.
5. **Rows need the delay, buttons do not.** On iOS a CSS `:active` row flashes as a scroll starts. Platforms wait 80-150 ms on scrollable content; CSS can imitate it with `transition-delay` on `:active`, at the price of losing quick taps, so a proper fix for rows is the JS helper.
6. Scale suits separate buttons, not full-width rows, table rows or items sharing edges.

### Options for us (inference throughout; sizes for our own code are estimates)

| Option | Bundle | DOM nodes | asChild / Slot | Virtualized rows | Clipping | Reduced motion | Neutral look |
|---|---|---|---|---|---|---|---|
| **A. CSS state layer**: `:active` at 10-14 % of `currentColor`, attack 0, release 150-250 ms | ~0 JS | 0 (background, or one pseudo-element) | Works: classes only | Best: nothing per row | None with background; pseudo needs `border-radius: inherit` | Stays as is (color is not motion) | Best |
| **B. Press scale** .97-.98 | ~0 JS | 0 | Works | Avoid on rows | Can blur text, moves edges of joined groups | Must be switched off | Good, if small |
| **C. JS ripple** (Vuetify/MUI kind) | ~2-4 KB gzip | 2 per live press; React state if done as MUI | Hard: needs a child inside the consumer's element, or a listener that appends to it | Listeners per row, or one delegated | Needs `overflow: hidden`/`contain`, which cuts badges and focus rings unless in its own container | Must drop growth | Reads as Material |
| **D. Ripple by `@property`/WAAPI on a pseudo-element** (Material Web kind) | ~1-2 KB: a listener writes x, y | 0 extra | Works, if the pseudo-element is free | One delegated listener | Gradient background is clipped by radius by itself | Same | Softer, still Material |
| **E. Press helper**: `data-pressed` on `pointerdown`, delay for touch in scrollables, minimum 150 ms | ~1 KB | 0 | One delegated listener on the root needs no props | Good: delegated | None | n/a | Neutral; carries A or B |

`@property` needs Chrome 85, Safari 16.4, Firefox 128.

**Suggested combination by surface**

| Surface | Press | Extra |
|---|---|---|
| Buttons | A + B (.97-.98), attack 0, release ~150 ms | `pending` state per section 6 |
| Icon buttons | A, slightly stronger, + B (.95) | On coarse pointers a halo outside the shape (Radix): the finger hides a small button |
| List and table rows, menu items | A only, full width, no scale | E on phones (delay + minimum); exclude presses on inner controls: `:active:not(:has(button:active, a:active))`; a navigating row stays highlighted until the screen changes |
| Bottom and side navigation | A on the item; the selected state switches at once, before the route loads | - |
| Switch, checkbox, radio | A as a ring around the control; the value moves at once | Native switch haptics on iOS only as a bonus |
| Inputs | none on press; focus answers | - |

Order: (1) A everywhere, one token set, attack 0; (2) a device check of `:active` on iOS; (3) B on buttons; (4) E if rows flash or quick taps are lost; (5) D as an opt-in only if the maintainer still misses the ripple after trying 1-3 on a phone.

## Gaps

- **m3.material.io** renders by script and could not be read: M3 numbers come from Google's token files and code, not from the guideline text.
- **Linear's app, Stripe's dashboard** are behind sign-in; Linear's numbers are from its public site's CSS, Stripe was not examined.
- **`:active` in an installed application on iOS** was not tested, nor on a real device; in Safari of iOS 26.5 on the simulator it works, see the measurements.
- Tap length rests on one small study; no distribution for thumb use on current phones was found.
