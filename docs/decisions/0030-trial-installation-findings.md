---
type: decision
description: What two trial installations, of 0.1.0 and 0.1.1, into new projects found missing, and how the method closes it — a conversation with the user before any change, the git repository and the author of commits, .gitignore, the defaults of a new package.json, the name of the project, the language of AGENTS.md, confirming each list of actions whole, what the project's own rules in AGENTS.md hold, the commit of the installation, the language of the maps, and a warning of verstat check on placeholders of the template left in AGENTS.md. Read before changing the installation, the template of AGENTS.md, or the check of AGENTS.md.
status: accepted
date: 2026-12-17
related: [packages/method/docs/install.md, packages/method/docs/command.md, docs/decisions/0007-connecting-a-project.md, docs/decisions/0014-languages.md, docs/decisions/0025-first-release-behavior.md, docs/developing-the-command.md, docs/releasing.md]
---

# 0030. The installation closes what trial installations found missing

## Context

After 0.1.0 was published, an agent in a new, empty project was given only the link to this repository, as a user would give it ([0007](0007-connecting-a-project.md)), and installed Verstat by the root `AGENTS.md` and the published `install.md`, with pnpm 10.33.0. Much worked as promised: the words of relations in the language of the project's documentation, the hook set up by `prepare` in a fresh clone, the gate stopping a document without a header, Claude Code loading the rules at the start of a session. Seven gaps showed; the maintainer noticed the last one:

1. Neither the root `AGENTS.md` nor `install.md` says to create a git repository in a new project, though the hook needs one and the command takes the top of the repository for the project. The agent created one by itself; and with no author of commits set in git, it took the author from a neighboring repository.
2. `verstat check` passed with the template of `AGENTS.md` not filled in: its placeholders, such as `<Project name>`, stayed, and no check reads them.
3. `install.md` doesn't say in which language `AGENTS.md` is written when the documentation is not in English. The agent translated it whole, which the update doesn't mind: it relies only on the import lines.
4. Asked what to remove, add or move in the lists of actions, the user answered about a few items, and the rest of the second list needed a second question.
5. `pnpm init` writes `"main": "index.js"` for a file that doesn't exist, and `"license": "ISC"`, besides the placeholder `test` script that `install.md` already handled.
6. The placeholder of the template for the project's own rules, and `install.md` with it, asked for the project's tools and commands. The agent filled the section with what the rules of Verstat and the project's files already said — the version of Node and the pinned package manager, how to run the command and how the hook is set up, that the keys of headers stay in English — and with a state that would go stale, that something was not set up yet. Of what it wrote, only the language of the documentation and the package manager were the project's own.
7. The agent read the documentation of this repository and set to work before it asked the user anything: it created the git repository, took the author of commits from a neighboring repository, made `package.json` and installed the package, wrote the instruction files and the hook, copied the templates in English, built the map, and looked through other projects on the machine to guess the language of the documentation. Only then it asked, and rewrote half of what it had written into the language the user named. The maintainer: it is better that the agent first discusses with the developer everything that has to be done — what the project is, which is not required, the language of the documentation, and the other things that depend on the developer's decision in a given project — and only then starts writing.

The maintainer asked to close all of them in the framework, and not to publish the fix yet: 0.1.1 may take more.

A second trial installed 0.1.1, with these fixes, into another new project. Four more points showed:

8. `install.md` says nothing of `.gitignore`: in a new project without one, the first commit takes in `node_modules/`.
9. The template asks for the name of the project, `<Project name>`, and the conversation of step 0 doesn't: the agent took the name of the directory.
10. Nothing says whether to commit the installation, in how many commits, or in which language the message is; and the lists of actions of the template leave a large change, which an installation is, to the user's word.
11. The rule of documentation says that headings and descriptions are in the language of the documentation, and doesn't say that the text of the maps, which the command writes, stays in English, as [0025](0025-first-release-behavior.md) decided for the service text of the command. This one is not a gap of the procedure, but a statement the rule lacked.

## Options

### For the placeholders, a line in install.md only

- No code, and nothing changes for a project already installed.
- A check that only the procedure asks for is skipped as easily as the placeholders were.

### For the placeholders, an error of verstat check

- An unfinished installation can't pass the gate.
- A project installed before would fail its gate after an update: a breaking change, which in 0.x raises the middle number ([releasing](../releasing.md)).

### For the placeholders, a warning of verstat check

- An unfinished installation shows in every check, and a project installed before doesn't fail: the change stays a patch.
- A warning doesn't stop the gate, so a placeholder can still be pushed.

### Finding a placeholder by the text of the template, or by its form

- The text of the template finds only what the template wrote, in English; a placeholder translated with the rest of `AGENTS.md` would pass.
- The form — text in angle brackets that starts with a capital letter, of any alphabet, and holds a lowercase one — finds a translated placeholder too, and reads no words, as the checks don't ([0014](0014-languages.md)). It may take a word in angle brackets in the prose for a placeholder; an example of such text goes into a code span.

## Decision

The maintainer decided on 2026-12-17 to close them all. The level of the check of placeholders, a warning, was the agent's proposal, and the maintainer confirmed it the same day, together with the fix of the project's own rules:

- **The conversation first, in a new project.** Before the agent changes a file or runs anything that has consequences, it asks the user, in one message, everything that needs their decision, with its recommendations: what the project is, which the user may skip; the language of the documentation; the package manager, if the project doesn't show it; the name of the first branch and the author of commits, if there is no repository or no author; the license of a new `package.json`, or `"private": true`; and the two lists of actions, each confirmed whole. With the answers, it sets everything up in one pass, and the steps of `install.md` name the answer they use instead of asking. The root `AGENTS.md`, from which a new project starts, and step 0 of `install.md` say it. The maintainer, the same day: the agent looking at other projects is no concern — there is sense in it, and the agent can ground its recommendations on them — but creating files, writing, and making any change during an installation come after the agent has talked with the developer. Connecting Verstat to a project that already exists is left for a study of its own: there, the steps ask their questions as before.
- **The repository and the author.** In a project that is not in a git repository, the agent creates one, with the first branch the user named; it suggests `main`. If git has no name and e-mail for the author of commits, the agent sets the ones the user named. It may suggest an author, such as the one of the user's other projects, but sets none without the user's word. `install.md` says it in its first step.
- **The defaults of a new package.json.** Besides the placeholder `test` script, the agent removes `"main"` that names a file that doesn't exist, and writes the license the user chose; a project that is not published gets `"private": true` and no license. `install.md` says it of any `package.json` that a package manager has just created, also one made before `install.md` was read.
- **The language of AGENTS.md.** The project's part of `AGENTS.md` is written in the language of the project's documentation, which the user names in the conversation. The text that came from the template may be translated with it; the import lines stay as they are.
- **The project's own rules in AGENTS.md.** The placeholder of the template, and step 2 of `install.md`, ask only for what the agent can't learn from the rules of Verstat or from the project's files: the language of the project's documentation, its package manager, its own commands to build, test and run it, if it has any, and its own rules. `install.md` says what doesn't go there: a retelling of the rules of Verstat; what the project's files show, such as `package.json`, the lock file or the hooks; and a state or a plan, which goes stale, while the lists of actions already say what the agent may do. The placeholder stays a placeholder, so that the check finds it if it is left unfilled.
- **The lists of actions.** The agent asks the user to confirm each list whole, item by item, instead of asking what to remove or add.
- **The placeholders of the template.** `install.md` asks the agent to check that none is left in `AGENTS.md`, and `verstat check` warns about each one it finds in the project's `AGENTS.md` outside code, as the check `placeholders`, by the form above.

After the second trial, the maintainer decided, on 2026-12-17 too, to close its three gaps of the procedure and to state the rule on the language of the maps; the fix is not released at once, and waits for the next release with others:

- **`.gitignore`.** Before anything is installed, git ignores `node_modules/`: in a project without a `.gitignore`, the agent creates one with that line; in a project with one, it checks that git ignores `node_modules/`, and adds the line if not. The root `AGENTS.md` says it too, as it comes before the package is installed.
- **The name of the project.** Step 0 asks for it, and recommends the name of the project's directory; step 2 puts the answer in place of the placeholder.
- **The commit of the installation.** Step 0 asks whether to commit the installation as one commit, and recommends yes, in the current branch and without a push; step 7 makes the commit if the user agreed. The method sets no language or form for the message of a commit: that is the project's choice.
- **The language of the maps.** The rule of documentation says that the text of the maps that `verstat map` builds is the command's own and stays in English, and that the descriptions in the maps come from the headers of the documents, in the language of the documentation.

## Consequences

- A new installation starts with one message of questions, and changes nothing before the user has answered; what the agent found in other projects comes to the user as a recommendation.
- A new project gets a git repository, an author of commits the user chose, a `package.json` without defaults nobody chose, and an `AGENTS.md` in the language of its documentation, with every placeholder filled and a section of the project's own rules that holds only what the agent can't learn elsewhere.
- A project installed before sees a warning for each placeholder it kept, and its gate doesn't fail.
- The changes to what the package publishes come with their changesets and upgrade notes, for the next release: for a project installed before, there is nothing to do but fill in a placeholder that the check names.
- A new check that projects already installed could fail may start as a warning: [developing the command](../developing-the-command.md).
- The first commit of a new project leaves `node_modules/` out, and holds the whole installation in one commit, if the user agreed to it. A project installed before may check that git ignores `node_modules/`.
