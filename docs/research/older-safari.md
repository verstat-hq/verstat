---
type: research
description: What the kit, @verstat/ui, looks like in Safari before 18, as of 2026-12-27 — whether its derived colors are computed there, measured in the engine of Safari 16.4 beside iOS 27, a hang of that engine on the main color of some brands, what is seen before 16.4, how many people have such a browser, what else of the kit asks for a newer one, what fallback colors would cost, and how to measure it again. Read when someone reports a page of the kit that hangs, is empty or has no colors in an old browser, before changing a formula of a derived color, or before changing which browsers the kit supports.
date: 2026-12-27
related: [docs/decisions/0078-oldest-safari.md, docs/decisions/0072-look-of-the-kit.md, docs/decisions/0051-palette-of-a-product.md, packages/ui/docs/ui.md]
---

# The kit in Safari before 18

The documents of the kit said that its derived colors need Safari 18, and that an older browser paints none of them. A product with a public page, opened from any phone, asked whether the kit should have fallback colors for older ones. What was decided: [0078](../decisions/0078-oldest-safari.md).

**In short:**

- The engine of Safari 16.4 computes every color of the kit, and the values are those of iOS 27. "Safari 18" was wrong for the kit.
- That engine, in its build for Linux, hangs while it paints `--md-primary` of the light theme for some brands with a channel of 0 or 255. By the source, an iPhone paints by another way. It wasn't tried on one.
- Before 16.4 there are no derived colors, and an open window can't be read. Tailwind CSS 4 asks for 16.4 itself.

Words used below: **measured** is seen in a running engine; **by the source** is read in WebKit's code and not run; **by a table** is taken from data of others.

## How it was measured

- **The kit** at 164aa19, by the built CSS and the built demo.
- **The old engine:** the container `mcr.microsoft.com/playwright:v1.33.0-jammy-arm64`, 0.66 GB to download, with WebKit build 1837, which calls itself Version/16.4. It is the port of WebKit for Linux, not Safari: the same parser and the same math of colors, another way of painting.
- **The new one:** Safari in the simulator of an iPhone 17 with iOS 27.0.
- **The source of WebKit:** the branches `safari-7615-branch` (Safari 16.4 to 16.6), `7616` (17.0 and 17.1), `7617` (17.2 and 17.3), `7618` (17.4 to 17.6) and `7619` (18.0).

## The colors are computed from Safari 16.4

**Measured.** The kit has 53 relative colors in its built CSS. The page read 75 values, the roles of color, the shadows and the colors on a toast and on what floats, in both themes, for 8 brands: the neutral default, `#b5432a`, `#ffd400`, `#000000`, `#808080`, `#0a7d3c`, `#7a00ff` and `oklch(0.7 0.2 330)`. Of 1200 values, 1195 agree with iOS 27 within 0.0005. The other five are the shadows of a pure grey, which has a chroma of zero and so a hue of no meaning. The demo with the neutral brand, its list of orders and an open window, looked right on the pictures in both themes.

**By the source, why.** In all four branches before 18:

| Channel | Its type | So |
|---|---|---|
| `l`, `c` of `oklch()`; `x`, `y`, `z` of `color(from … xyz …)` | a number | `calc(c * 0.05)`, `min(c * 0.28, 0.045)` and `calc(x * min(1, 0.15 / y))` work |
| `h` | an angle in `deg` | `h` alone works, arithmetic on it doesn't |
| `alpha` | a percentage | a number after `/` works, and `alpha` alone; arithmetic on it doesn't work as with a number |
| `r`, `g`, `b` of `color(from … srgb …)` | a percentage | they can't be divided by each other or mixed with numbers |
| `currentcolor`, a system color as the origin | not known in the parser | not before 18 |

The kit uses only the first row, `h` alone and a number for the transparency. Relative colors, `@property` and `color-mix()` are on by default in the four branches.

**Where "Safari 18" came from.** The data of MDN marks 16.4 to 17 as partial for `oklch(from …)`, because of arithmetic on `h`; Can I Use marks it because of `currentcolor` and system colors. The kit does neither.

**Chrome wasn't looked into.** MDN marks 119 to 121 as partial because `l` has another scale in arithmetic. The kit doesn't count with `l`, so it may work from 119, but nobody tried.

## The hang on the main color of some brands

**Measured,** in the build for Linux of 16.4. The engine never comes back from painting `--md-primary` of the light theme, and the page hangs for good:

- 6 of 36 random brands with one channel of 0 or 255: `#00e638`, `#4c0025`, `#e400ab`, `#8c0063`, `#00d84f`, `#008e23`. Also `#ffd400`.
- None of 11 others: `#ff0000`, `#0000ff`, `#00a651`, `#e4002b`, `#1877f2`, `#ff6600`, `#7a00ff`, `#42618f`, `#0a7d3c`, `#009688`, `#c8102e`. So such a channel alone isn't enough.
- No other role: 12 of them in the light theme, and 16 in the dark one with its own `primary`, passed on 400 brands with such a channel.
- Reading the value by `getComputedStyle` is fine. The hang comes when it is painted. It was caught by painting on a canvas; an element of the page goes through the same function, by the source: `setSourceRGBAFromColor` in `cairo/CairoUtilities.cpp`.

**By the source, why.** To bring a color into sRGB, WebKit before 18 looks for the right chroma by halving, in a `while (true)`: `CSSGamutMapping::mapToBoundedGamut` in `Source/WebCore/platform/graphics/ColorConversion.h`. The loop ends only at a point out of the gamut. A brand with a channel of 0 or 255 lies on the edge of sRGB, and the arithmetic of `--md-primary` takes it past the edge by an error of rounding. Then every point in the middle is inside, the step gets smaller than a `float` can hold, and the loop goes on. Whether that happens depends on the rounding, so one brand hangs and its neighbor doesn't. Safari 18.0 cuts the color instead, by `ClipGamutMapping`.

**By the source, an iPhone is not hit by painting.** On the systems of Apple a color in `xyz` becomes extended sRGB, which has no edge, and the loop isn't called: `convertToCGCompatibleComponents` in `cg/ColorCG.cpp`, the same in all four branches. Other callers of the loop, such as the lightness of a color, weren't followed to the end.

**A cure, measured and not in the kit.** The formula of `--md-primary` in a wrapper that takes a little of the chroma:

```css
--md-primary: oklch(
	from
		color(
			from var(--md-brand) xyz calc(x * min(1, 0.15 / y)) calc(y * min(1, 0.15 / y))
				calc(z * min(1, 0.15 / y))
		)
		l calc(c * 0.999) h
);
```

| Chroma times | Brands on the edge that passed, of 400 | The largest shift of a channel, of 255 | Brands that don't change at all |
|---|---|---|---|
| 1, the wrapper alone | stopped at the 19th, `#972600` | 0 | all |
| 0.999 | 400 | 1 | 82% |
| 0.995 | 400 | 4 | 29% |
| 0.99 | 400 | 8 | 16% |

The shifts are counted for 4000 brands by the formulas of OKLab, not taken from a browser. In one application the same is had without the kit: `--md-primary` set by hand to a hex value, which is in sRGB from the start. That follows from the code and wasn't tried.

## Before Safari 16.4

**Seen in an imitation:** the demo in Chrome, with the relative colors, `@property` and `color-mix()` taken out of its CSS. The list can be read. The panels, the windows, the bars and the main button have no ground, so the text of an open window lies over the text of the list, and nothing of it can be read.

Colors are not all that is missing there:

- Tailwind CSS 4 is made for Safari 16.4 and newer ([its page](https://tailwindcss.com/docs/compatibility)).
- `Intl.DurationFormat`, by which `@verstat/values` writes a duration, came in 16.4 by the table of MDN. Before it such a screen throws.

## What else asks for more than 16.4

By a table: every property, value, selector and rule of the built CSS of the demo, and the names of the APIs in its scripts, held against the data of MDN 8.1.14. Nothing breaks. What differs is small:

- `text-wrap: balance` needs 17.5 and `pretty` 26: a title breaks as it would without them;
- `scrollbar-width` needs 18.2; the rule for `::-webkit-scrollbar` stands beside it;
- `backdrop-filter` without a prefix needs 18, and the build writes `-webkit-` too;
- `scrollend` and `checkVisibility` are asked for before they are used.

The table says 18 for `::-webkit-slider-thumb`. It is wrong: the source of 16.4 has it.

## Who has such a browser

StatCounter, Europe, phones, the share among versions of iOS (what it counts, visits or phones, the page doesn't say), summed from [its table](https://gs.statcounter.com/ios-version-market-share/mobile/europe):

| Month of 2026 | Before 16.4 | 16.4 to 16.7 | 17 |
|---|---|---|---|
| September | 1.60% | 1.53% | 1.36% |
| October | 1.31% | 1.32% | 1.22% |
| November | 1.20% | 1.23% | 1.08% |

- TelemetryDeck, applications, at the end of November: iOS 27 60.67%, 26 32.18%, 18 5.43%. That leaves at most 1.72% for all that is older ([its page](https://telemetrydeck.com/survey/apple/iOS/majorSystemVersions/)).
- For Ukraine and the world StatCounter showed only the six most used versions, all 18 or newer.
- An iPhone 8, 8 Plus or X stops at iOS 16, last 16.7.16 of 2026-05-11, so it has the engine of 16.6. An iPhone 6s, 7 or the first SE stops at iOS 15, below the line. Of iPhones that stop at 17 none was found.
- Every browser on such an iPhone has the engine of the system, Chrome too.

## What fallback colors would cost

They would serve only what is older than 16.4.

- 53 declarations: 23 of the light theme, 25 of the dark one, and 5 on a toast and on what floats.
- The kit can hold only the neutral palette, under `@supports not (color: oklch(from white l c h))`. It doesn't know the brand of a product, so that palette would have to be counted when the product is built, and a test would hold it to the formulas.
- The rest of what is missing before 16.4 stays missing.

## Noticed beside it: the time zone `Europe/Kyiv`

The demo first fell in the container with `RangeError: Invalid Date`. Its library of zones, ICU 70, knows `Europe/Kiev` and not `Europe/Kyiv`, the name of the same zone since 2022. The pictures were made with the old name put into a copy. An iPhone has a base of zones of its own, so it may not happen there. That wasn't checked, and it belongs to `@verstat/values`, not to the kit.

## Not checked

- Safari on an iPhone or in a simulator with iOS 16 or 17. By Apple's index of simulators, the one of iOS 16.4 is for macOS before 27. The one of iOS 17.0.1 is "not available for download" in Xcode 27.3, and its file asks for a sign-in. 17.2, 17.4 and 17.5 are in the index and weren't tried.
- Screens of the demo other than the orders and one window; presses, sheets and gestures in the old engine.
- A brand on the edge of the gamut on an iPhone before iOS 18, which is the one thing that would settle the hang.

## If somebody reports it

- **A page that hangs on an old iPhone.** Look at the brand of the product: a channel of 0 or 255 in the light theme points here. Set `--md-primary` by hand in that application, and see whether it helps. If it does, the cure above goes into the kit.
- **A page with no grounds and no colors.** The browser is older than 16.4: see the decision.
- **To measure it again:** start the container with no network, serve the built demo inside it, and drive WebKit by the library of the same version, `playwright-core` 1.33.0, or by its pipe, `pw_run.sh --inspector-pipe --headless`, as it was done here. The quickest test of a hang is to paint the color on a canvas and wait with a limit of a second: the page itself never answers again, so each brand that hangs takes a new browser.

```js
document.documentElement.style.setProperty("--md-brand", "#ffd400");
const primary = getComputedStyle(document.documentElement).getPropertyValue("--md-primary");
const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
canvas.fillStyle = primary;
canvas.fillRect(0, 0, 1, 1);
canvas.getImageData(0, 0, 1, 1); // doesn't return where the engine hangs
```

- **The versions of Playwright,** by its list of browsers: 1.32 and 1.33 have WebKit 16.4, 1.37 and 1.38 have 17.0, 1.40 and 1.44 have 17.4.

## Sources

Read on 2026-12-27: the data of MDN, [browser-compat-data](https://github.com/mdn/browser-compat-data) 8.1.14; [Can I Use](https://github.com/Fyrd/caniuse/blob/main/features-json/css-relative-colors.json); the source of [WebKit](https://github.com/WebKit/WebKit) and its own results of the tests of relative colors in the branches above; the notes of [Safari 16.4](https://webkit.org/blog/13966/webkit-features-in-safari-16-4/) and [18.0](https://webkit.org/blog/15865/webkit-features-in-safari-18-0/); [Apple's list of security releases](https://support.apple.com/en-us/100100); which iPhones stop at which version, [Wikipedia on iOS 16](https://en.wikipedia.org/wiki/IOS_16).
