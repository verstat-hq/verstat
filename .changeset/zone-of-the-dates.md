---
"@verstat/values": patch
---

The rule of dates and the comments of their functions speak of the zone the dates belong to, not of a tenant's.

**What changes.** Only words: the heading of the rule in the digest, now "Dates in the time zone they belong to", and the comments that an editor shows over `todayInZone`, `semanticPeriodDays` and their neighbors. A tenant is one example of whom dates belong to, not something every project has. The rule asks for what it asked, and the functions do what they did.

**Where to find it.** Nowhere: no code of a project depends on it, and its `AGENTS.md` imports the digest whole.

**What to do.** Nothing.

**How to check.** Nothing.
