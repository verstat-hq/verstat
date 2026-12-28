---
"@verstat/ui": patch
---

The answer to a press no longer fails a run of tests that ends right after it with "window is not defined".

**What changes.** The answer of a button fades by a timer, a third of a second after the press. When the last test of a file ended sooner, the timer looked for `window` in an environment that was already taken down, and Vitest failed the whole run with an unhandled error, though every test had passed. It happened now and then, on a slow machine more often. In a browser nothing is different.

**Where to find it.** Tests that press components of the kit in happy-dom or jsdom, and what was written against this error: a wait at the end of a test, or `dangerouslyIgnoreUnhandledErrors` in the settings of Vitest.

**What to do.** Nothing. A wait or a setting put there only because of this error can go.

**How to check.** The tests of the project pass, with no "Unhandled Errors" at the end of the run.
