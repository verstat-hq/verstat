---
"@verstat/method": patch
---

The digest of the method no longer points to the map of the package and to the procedures to install and to update Verstat: the root map, the template and the check lead there.

**What changes.** `node_modules/@verstat/method/AGENTS.md`, which every session of a project reads at its start, loses two things that lead elsewhere anyway. The line to the map of the package, `node_modules/@verstat/method/docs/MAP.md`: the root map of the project links it. And the section "Installing and updating Verstat": the template of a project's `AGENTS.md` leads to installing, the map of the method lists `node_modules/@verstat/method/docs/update.md`, and `verstat check` names that procedure when a newer version is out. The agent reads 291 characters less at the start of a session.

**Where to find it.** Every project that imports the digest; nothing in the project itself changes.

**What to do.** Nothing.

**How to check.** Nothing.
