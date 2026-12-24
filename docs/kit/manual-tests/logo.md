---
type: guide
description: The checklist of manual testing of Logo on its stand and in the side panel of the site — both forms in both themes, the line it stands on in the panel and in the rail, the change of the panel's width, and Safari, where an image was drawn narrower than its box. Read before changing Logo or the head of DesktopSidebar, or when checking them by hand.
---

# Logo — the checklist of manual testing

The component: [Logo](../../../packages/ui/docs/components/logo.md). Where it stands: [DesktopSidebar](../../../packages/ui/docs/components/desktop-sidebar.md).

**The stand:** the framework's site, the page `/kit/display/logo`, and the side panel of the site itself, on a wide screen. Every case in Chrome and in Safari.

| # | What we do | What should happen |
|---|---|---|
| 1 | Look at the panel expanded, in the light and in the dark theme | The full logo of the theme, with no plate; its left edge is on the left edge of the switcher of versions under it, to the pixel |
| 2 | Collapse the panel, and look in both themes | The compact logo of the theme; its center is on the line of the icons under it, to the pixel |
| 3 | Expand and collapse the panel, watching the logo | It changes its form at once and stays in its place, and the V of the compact form has the size and the proportions of the V in the word; the edge of the panel uncovers the full one, and nothing of the logo goes over the page |
| 4 | Switch the theme in both states of the panel | The drawing changes together with the colors, and nothing under it moves |
| 5 | On the stand, «Розміри і згорнутий стан» (Sizes and the collapsed state) | At one size, both forms are of one height |
| 6 | On the stand, «Малюнок чи складений логотип» (A drawing or a composed logo) | The first is the drawn one; the others are the mark on a plate, with the text beside it or without |
| 7 | In development, give `configureBrand` pictures of other proportions and formats: a square, a tall one, a word, a strip 12 times wider than high, in PNG, JPEG, WebP and SVG, one SVG with no `viewBox` and one of 24 px among them, by the address and as a component, `<picture>` among them | Each is whole and in its proportions, in the panel and in the rail; a circle in it is a circle |

To compare to the pixel, measure: `getBoundingClientRect()` of the logo and of an icon under it. In case 1 look at the picture too, as in Safari the box was in its place and the drawing in it was not.

## Where the cases came from

- **Case 2:** the plate of a mark, 44 px wide, stood in the 39 px that the padding of the head left it, 2.5 px to the right of the icons. It doesn't go into a unit test: happy-dom has no layout.
- **Case 3:** the name went over the page while the panel was getting wider.
- **Case 3, the proportions:** the compact form of the logo of Verstat was at first another drawing, with a wider V, and the panel seemed to stretch the logo as it collapsed. `site/src/app/VerstatLogo.test.ts` compares the files.
- **Case 7:** a wide PNG was squeezed into the rail, and so was an SVG with no `viewBox`; an SVG fitted to a height with a fraction was narrower than its place in Safari.
- **Case 1 in Safari:** with `object-contain` WebKit drew an `<img>` 144 px wide in its box of 148, and the logo stood 2 px to the right of the switcher; Chrome drew it whole.

Passed on 2026-12-24 on the build of the site: cases 1 and 2 by the pixels of a picture in WebKit of macOS, cases 1–6 in the Chromium of the desktop app, and case 7 on the markup and the styles of `Logo` with 70 pictures, in WebKit and in Chrome.
