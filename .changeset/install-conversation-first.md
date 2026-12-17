---
"@verstat/method": patch
---

In a new project, the installation first asks the user, in one message, everything that needs their decision, and changes nothing before the answers.

**What changes.** `node_modules/@verstat/method/docs/install.md` starts with step 0: in a new project, before the agent changes a file or runs anything that has consequences, it asks the user, in one message and with its recommendations, what the project is, the language of the documentation, the package manager, the first branch and the author of commits, the license of a new `package.json`, and the two lists of actions. It may look at other projects to recommend an answer, but takes nothing from them without the user's word. With the answers, it sets everything up in one pass, and the steps use the answers instead of asking again.

**Where to find it.** Only a new installation follows step 0; a project already installed is not changed.

**What to do.** Nothing.

**How to check.** Nothing.
