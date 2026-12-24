---
"@verstat/method": patch
---

What the user approved — a look, a text, a plan — the agent carries out as approved, and speaks of a departure before it makes one.

**What changes.** The rule of decisions and consent has a new part, and its short form in the digest a new sentence: the agent carries out what the user approved in every part they saw. When it can't be done so, or there is a better way, the agent says so and waits for the answer before it does anything, instead of telling of it in the report or not at all. What the approved thing doesn't settle is still the agent's to decide.

**Where to find it.** Every project: the digest `node_modules/@verstat/method/AGENTS.md`, which its `AGENTS.md` imports, and the full text in `node_modules/@verstat/method/docs/rules/decisions-and-consent.md`. A rule of the project's own about approved looks, texts or plans is in its `AGENTS.md` or among its rules.

**What to do.** Nothing. If the project has a rule of its own that says the same, it may go; one that says otherwise wins over this one, so ask the user whether it stays.

**How to check.** `verstat check` passes: the digest is about 130 characters longer, and it counts toward the limit on what the agent reads at the start of a session.
