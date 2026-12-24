---
type: decision
description: A product gives the kit its own logo whole — configureBrand({ logo }) takes a full drawing and a compact one, each for the light and for the dark theme, and Logo shows them as they are, with no plate, no color and no font of the kit; the one-color mark with the name beside it stays for a product without a logo; the side panel holds either on the center line of its rail. Read before changing Logo, the brand of a product, or the head of the side panel.
status: accepted
date: 2026-12-24
related: [docs/decisions/0042-the-kit-in-a-product.md, docs/decisions/0045-design-system.md, docs/decisions/0051-palette-of-a-product.md, docs/decisions/0057-logo.md, docs/kit/manual-tests/logo.md, packages/ui/docs/components/logo.md, packages/ui/docs/components/desktop-sidebar.md]
---

# 0058. A product gives the kit its own logo whole

## Context

`Logo` composed the logo of every product in one way: a mark in one color, on a plate of the role `primary-container`, and the name beside it in the font of the interface. A product with a logo of its own had no way to show it.

The first to meet it was the framework itself. Its logo is a word in letters of its own, with one part in color and a drawing for each theme ([0057](0057-logo.md)); at the top of its site there was a dark mark on a light blue plate, and the name in Nunito Sans.

Two defects of the side panel showed with it:

- in the collapsed panel the plate, 44 px wide, stood in the 39 px that the padding of the head left it, so it was 2.5 px to the right of the line on which every icon under it stands;
- the head didn't hold the logo while the panel changed its width: what is wider than the rail went past the edge of the panel, over the page.

## Options

### How a product gives its logo

- **Colors in the mark, and a switch that takes the plate away.** The smallest change, but the name stays in the font of the interface, and a logo whose mark is a part of its word can't be put together from a mark and a text.
- **A slot in the shell,** where the product draws what it likes. The product would set the size, the centering and the change in the rail by itself, each one anew, and `Logo` outside the panel, as on a screen of a sign-in, would know nothing of it. The logo is in the frame, which a product doesn't build again ([0042](0042-the-kit-in-a-product.md)).
- **The logo in the brand,** beside the name and the mark: declared once, sized and placed by the kit.

### The themes

- **One drawing that follows the theme by itself,** by `currentColor` or by the roles. Enough for a logo that only changes its colors; a logo whose drawing differs between the themes, as thinner letters on a dark background, doesn't fit into it.
- **A drawing for each theme.** Covers both: a product with one drawing gives it twice, and sees that it has thought of the dark theme.

### What chooses the drawing of the theme

- **`useTheme`,** with one drawing in the document. Outside `ThemeProvider` the hook reads the class once, and the logo would keep the old drawing after a switch.
- **The class `dark` on `<html>`, in CSS,** with both drawings in the document and one of them hidden. The drawing changes together with the roles, by the same class, and needs no provider and no new render.

## Decision

A product gives its logo to `configureBrand` whole, and `Logo` shows it as it is (the maintainer, 2026-12-24: "remember that we have the logo in different sizes, the short and the full one, and one of its own for each theme, the light and the dark").

- **`configureBrand({ logo })`** takes two forms, `full` and `compact`, and each of them has two drawings, `light` and `dark`. All four are required: the collapsed panel has no room for the full one, and a forgotten dark picture shows only in the dark theme.
- **The kit fits a picture and changes nothing in it** (the maintainer, 2026-12-24: "a project may give any icon, logo, picture. Your task is to put it in its place right, without changing it"). A picture is the address of an image or a component, of any format and any proportions; it is shown whole, in its own proportions and colors, and one too wide for its place gets smaller. The kit asks nothing of it: no class to take, no margins to cut, no scale to keep.
- **Both forms are fitted into one height,** by `size`, so the head of the panel keeps its height when the form changes.
- **The one-color mark stays,** for a product that has a mark and no logo: `mark`, on the plate, with the name in the font of the interface. With `logo`, `Logo` draws the logo; given a `name` or a `suffix` of its own in its props, it composes the mark and that text, as the letters of a drawing can't change.
- **The name reaches a screen reader** from `name` and `suffix`: a drawing has no text.
- **The CSS chooses the theme,** by the class `dark` on `<html>`, as it does for the roles.
- **The head of the side panel** holds the logo on the center line of the rail, where the icons stand. While the panel changes its width, the logo keeps its size and its place, and the edge of the panel uncovers it or cuts it off, as the drawer of Vuetify cuts its `prepend`. Unlike there, only the logo is cut, not the slot of the application under it: a menu of a product may open from the slot past the edge of the panel, above all from the rail.

## Consequences

- Nothing changes for a product with a mark but the 2.5 px in the collapsed panel.
- Both drawings of a form are in the document, one of them hidden, so drawings with gradients or masks need ids that differ between the two: an id repeated in a hidden `<svg>` leaves the visible one without its fill.
- The site of the framework gives the kit both a logo and a mark: the mark only for the stand of `Logo`, which shows the composed form too ([0057](0057-logo.md)).
- Vuetify has no component of a logo, so the names `full` and `compact` are the kit's own.
- An image given by its address is in the document twice: one, not seen, takes the place, and the other fills the width of it with a height of its own, so the browser itself keeps the proportions, of any format, and of an SVG without a `viewBox` too. With one image, a set height and a limited width squeeze it. `object-fit: contain` isn't enough: WebKit drops the fraction of the height it draws an SVG at, and the logo comes out a few pixels narrower than its place; so the image that is seen is laid out eight times larger and scaled down.
- What a component draws is there once, as its ids are, so it is fitted by simpler means: an inline `<svg>` by its `viewBox`, and an `<img>` by `object-fit: contain`, but for an SVG, which the kit tells by its address. An SVG without a `viewBox` keeps its proportions only when it is given by its address.

## History

- 2026-12-24: at first a picture was only a component that took `className`, and a raster image too wide for its place was squeezed; the document of `Logo` left both to the product. The maintainer ruled that fitting a picture is the kit's work, and the shape of the API changed before its first release.
