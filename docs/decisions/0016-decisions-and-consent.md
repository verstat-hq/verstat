---
type: decision
description: The agent is given no role; the method instead has a rule of decisions and consent — who decides what, what counts as permission, silence is not consent, what was approved is carried out as approved — and two lists of actions in the project's AGENTS.md. Read before changing that rule, the lists in the template of AGENTS.md, or how the rules address the agent and the user.
status: accepted
date: 2026-12-14
related: [packages/method/docs/rules/decisions-and-consent.md, docs/writing-rules.md, docs/decisions/0011-checks-and-the-gate-in-the-method.md, docs/research/agent-roles-and-consent.md]
---

# 0016. The agent gets a rule of decisions and consent, and no role

## Context

Whether the method should have rules of how the maintainer and the agent work together, and whether it should give the agent a role, was left open while the first release was planned. The maintainer doubted roles: many people have stopped giving agents roles. [Research of 2026-12-14](../research/agent-roles-and-consent.md) looked at the roles of agents and at protocols of consent.

## Options

### A role for the agent

- The guides to instruction files of Claude Code, Codex, AGENTS.md and Cursor don't mention a role for the agent.
- Measurements of personas mostly find no gain in accuracy.
- The one measurement on an agent that the research found was Anthropic's: with a phrase that made the agent the owner and maintainer of the codebase, the agent merged duplicated code into one function in about 75% of runs, against under 10% without it, and made changes nobody had asked for. A rule of scope in the same prompt didn't cancel it.

### No role, and a rule of decisions and consent

- The rule names who decides what, and what counts as permission, instead of describing who the agent is.

For the lists of actions, the maintainer chose the options proposed: a template of the method that the project changes, and both lists. The record doesn't keep the other options.

## Decision

The agent is given no role: neither in the rules of the method, nor in the template of `AGENTS.md`. Decisions and consent are the eighth rule of the agent in the first release of the method ([0011](0011-checks-and-the-gate-in-the-method.md)). The maintainer accepted both on 2026-12-14.

- **Who decides.** The user decides what to build, which approach to take, and what counts as done; the agent proposes. How to carry it out, the agent decides.
- **What counts as permission:** a direct instruction to do or to fix something, or a direct approval of an action the agent named. A question, agreement with the reasoning and a discussion are not permission; when in doubt, there is none. The closest to this is the classifier of the auto mode of Claude Code: whatever the agent chose by itself is not permitted until the user says otherwise.
- **Silence is not consent.** When the user chose no option, the agent doesn't start on the one it recommended: it returns to the discussion and puts the fork again. The research found no such norm for agents; it is the method's own position.
- **What was approved is carried out as approved** (the maintainer, 2026-12-24). A look, a text or a plan that the user approved is carried out in every part they saw; the agent speaks of a departure before it makes one, not in the report and not by silence. What the approved thing doesn't settle stays the agent's to decide.
- **Two lists in the project:** what the agent does only on the user's word, and what it does without asking. The method gives a template with typical items; when it installs Verstat, the agent asks the user and fits the lists to the project, and after that the project changes them itself. The second list holds back the build-up of caution: Anthropic observed that cautious instructions pile up, and the agent starts asking for approvals nobody needs. The first list of the template took the prohibitions that the repository the framework came from already had: deploying, deleting data, branches and worktrees, large commits and pushes, merging a release.
- The lists live in the project's `AGENTS.md`, the only file that is always in context. That place was the agent's assumption, and was not discussed separately.

How the rules are written is a rule of this repository, not given to projects ([writing rules](../writing-rules.md)):

- as prohibitions that name the action; "never" only where the prohibition is truly absolute;
- the human in the rules is "the user", as Anthropic's documentation calls them: the maintainer asked to take the form of address that Anthropic recommends;
- how the agent addresses the user — by name, formally or not, in which language — is not set by the method: it lives in the agent's personal memory ([0014](0014-languages.md)).

## Consequences

- Decisions and consent became the eighth rule of the agent: [decisions and consent](../../packages/method/docs/rules/decisions-and-consent.md). How many there are now: [0011](0011-checks-and-the-gate-in-the-method.md).
- Installing Verstat includes setting up the two lists with the user ([install](../../packages/method/docs/install.md)), and the template carries the typical items.

## History

- 2026-12-24: the rule got its fourth part, that what was approved is carried out as approved. Twice something approved had come out otherwise, and the maintainer found it by looking: the site got a drawing of the logo with another letter V than the approved one ([0057](0057-logo.md)), and in the navigation the switch of the language became an icon, where the approved prototype had the name of the language ([0046](0046-navigation.md)).
