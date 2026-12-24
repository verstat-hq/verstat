---
"@verstat/ui": patch
---

A product can show its own logo in `Logo` and in the side panel: `configureBrand({ logo })` takes a full form and a compact one, each with a drawing for the light theme and one for the dark.

**What changes.** Until now `Logo` composed the logo of every product: a one-color mark on a plate, and the name in the font of the interface. Now a product with a logo of its own gives it whole, and it is shown as it is, with no plate, no color and no font of the kit: the full form in the expanded side panel, the compact one in the rail. The new types are `BrandLogo`, `BrandDrawings` and `BrandDrawing`. Without `logo` everything is composed as before.

In the side panel:

- in the collapsed panel the mark is 2.5 px to the left of where it was: on the line of the icons under it;
- while the panel changes its width, the logo stays in its place and doesn't go over the page.

**Where to find it.** The call of `configureBrand` in an application whose product has a logo of its own: in colors, in letters of its own, or different in the two themes. A way around, if it has one: search its CSS for a style of the logo in the side panel, such as `aside` next to `bg-primary-container`, and its components for a logo put into `sidebarTop`.

**What to do.** Nothing is required. To show the product's own logo:

1. Ask the user for its files: the full logo and the compact one, each for a light and for a dark background. If there is one file for both, it is given twice; if there is no compact one, ask which part of the logo stands for it.
2. Make a component of each file, one that puts `className` on its root, and give them to `configureBrand` in `logo`, as `node_modules/@verstat/ui/docs/components/logo.md` shows. Cut the empty margins off the drawings: they would move the logo off its line. Where the mark is a part of the word, cut the compact form out of the full one at the same scale, with the same height of the `viewBox`: a mark of other proportions looks stretched when the panel collapses.
3. Remove `mark`, unless the application draws `<Logo name="…">` with a name of its own, and remove the way around.

**How to check.** In the browser, on a wide screen, look at the side panel expanded and collapsed, in the light and in the dark theme: the right drawing in each of the four, and in the collapsed panel its center on the line of the icons.
