/**
 * The class of an area of scroll on the screen of a phone that scrolls itself: `AppShell` marks its
 * `main` with `data-own-scroll` for such a screen, `useScreenOwnsScroll()`. A pull down at the top of
 * the area then stops in it: passed on to the page, it refreshes the page in the browser. Elsewhere
 * the area passes the scroll on, as a list in the middle of a page should.
 */
export const OWN_SCREEN_SCROLL = "in-data-own-scroll:overscroll-y-contain";
