---
type: decision
description: The kit, @verstat/ui, supports Safari from 16.4, as Tailwind CSS 4 does, and has no fallback colors for an older one; the formulas of its derived colors keep to what that Safari computes; and a hang of the old engine on some brands, seen only in its build for Linux, is written down and not worked around. Read before changing a formula of a derived color, raising or lowering the browsers the kit supports, or when somebody asks for the support of an old phone.
status: accepted
date: 2026-12-27
related: [docs/research/older-safari.md, docs/decisions/0072-look-of-the-kit.md, docs/decisions/0051-palette-of-a-product.md, packages/ui/docs/ui.md, packages/ui/docs/install.md]
---

# 0078. Safari from 16.4, and no fallback colors for an older one

## Context

The kit derives its palette from one color by relative colors of CSS ([0072](0072-look-of-the-kit.md)). Its documents named Safari 18 as the oldest, by the data of MDN, and nobody had tried an older one. A product with a public page, which people open from any phone, asked whether the kit should have fallback colors.

It was measured on 2026-12-27: [the kit in Safari before 18](../research/older-safari.md). The engine of 16.4 computes every color of the kit as the newest one does. In its build for Linux it hangs on the main color of some brands, and by the source an iPhone doesn't. In Europe 2.3% of iOS was 16.4 to 17 in November 2026, and 1.2% something older, by StatCounter, and both shares fell every month of that autumn.

## Options

- **Fallback colors for what is older than 16.4.** 53 declarations in two themes, and a palette counted at the build of each product. The page would still not work there: Tailwind CSS 4 asks for 16.4 itself, and so does the writing of durations.
- **A guard against the hang:** 0.1% less chroma in `--md-primary` of the light theme, a shift of a channel by 1 of 255 at most. It is one line. But it touches the main color of every product, for a hang that nobody has seen on a phone, and that the source says an iPhone doesn't have.
- **Neither:** name the true oldest version, and write down what is known.

## Decision

The third, by the maintainer on 2026-12-27.

- The oldest Safari of the kit is 16.4, the same as that of Tailwind CSS 4.
- There are no fallback colors.
- A formula of a derived color keeps to what 16.4 computes: `l`, `c`, `x`, `y` and `z` are numbers and can be counted with; `h` stands alone; the transparency is a number, with no arithmetic on `alpha`; the origin isn't `currentcolor` or a system color.
- The hang isn't worked around. The cure is measured, and lies ready in the research.

## Consequences

- The documents of the package name Safari 16.4, and say what an older browser shows and what to do if a page hangs.
- Nothing checks the rule on the formulas but reading: the tests of the kit run without a browser. A formula that breaks it works in every new browser and fails only in an old one.
- The first report of a page that hangs on an iPhone before iOS 18 opens the second option again. The research says what to look at.
- Chrome 122 and Firefox 128 stay as they were named. Chrome may do from 119; nobody tried.
