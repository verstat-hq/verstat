---
type: rule
description: How the project's documentation is kept — the types of documents, the header, the map, links and numbered items, domain cards, task directories, marks of outdated content — and what the check fails on. Read before you write, move or delete a document.
related: [node_modules/@verstat/method/docs/rules/documentation-first.md, node_modules/@verstat/method/docs/rules/documentation-with-code.md, node_modules/@verstat/method/docs/rules/gate.md]
---

# Documentation

Keep the documentation consistent at all times: every document has a header and is on the map, every link and every item number in it resolves, and what it says matches the code. `verstat check` enforces this rule, and the gate fails when it is broken.

The checks read only keys and paths, never the words of the text, so the rule works the same in a project of any language. The keys are English and fixed by the method; descriptions, headings and prose are in the language of the project's documentation. The templates are written in English: keep their keys, and write their headings and text in the language of the documentation.

## Types of documents

Each document has one type, written in its header. The type says which question the document answers, what belongs in it and what doesn't, and what the check requires of it. A project uses these types and no others.

| Type | Answers | Holds | Doesn't hold |
|---|---|---|---|
| `rule` | What must the agent always do, or never do? | The rule, its reason, examples. Its short form is in `AGENTS.md`. | Procedures; the history of the choice. |
| `guide` | How is a kind of work done, and what is forbidden in it? | Norms and prohibitions that apply wherever the work is done, also where there is no skill. | A procedure the agent could run as a skill; the history of choices; parameters that change. |
| `decision` | Why this approach, and what else was considered? | The context, the options with their pros and cons, the decision, its consequences, its status. | Parameters that change; step-by-step instructions; copies of a reference. |
| `reference` | What works now: which parameters, schemas, interfaces? | Facts of the current code: schemas, endpoints, settings, layers; the list of code it describes. | The history of alternatives (a decision); norms (a guide); plans (a task). |
| `module` | What does this package or application do, and how is it used? | Its purpose, how to run it, its public interface, examples. | Implementation details; decisions of the whole project. |
| `layer` | What does this part of the code do, how is it used, and why is it built this way? | Its public interface, the rules of using it, decisions the code doesn't show. | Neighboring parts (link to them); plans; listings that repeat the code. |
| `component` | What does this component do, and what does it accept? | Its purpose in a sentence or two, examples, its properties and variants. | Its implementation; styling details. |
| `domain` | What is this entity, what state is it in, and why was it decided so? | A domain card: the composition with a status for each part, rules, permissions, open questions, numbered decisions — the rejected and postponed next to what is in force. | What the code holds and no test compares; who uses the entity (that is computed); the plan of work (a task). |
| `task` | What are we going to do, and why did we decide so along the way? | The statement, options, decomposition, claims to check, the snapshot of the starting state, findings, the checklist before deletion. | How the system works (a reference); norms (a guide); research and interviews (`research`). |
| `research` | What was found or heard, where, and when? | Sources, dates, findings, records of interviews, measurements. | Decisions; norms. |
| `registry` | Which prefixes of item numbers are given out, and which words name the relations? | The registry of item numbers, one per project. | Anything else. |
| `map` | Which documents exist, and what is each about? | What `verstat map` builds. | Edits by hand. |

Usual places: rules in `docs/rules/`, guides in `docs/guides/`, decisions in `docs/decisions/` named `NNNN-<slug>.md`, references in `docs/architecture/`, domain cards in `docs/domain/`, research in `docs/research/`, the registry in `docs/ids.md`, task directories in `work/`, and the README of a module, a layer or a component next to its code. The checks go by the type in the header, not by the place.

### Skill or guide

A procedure with a checkable result — "the migration applied", "the test is green" — is a skill, not a guide. The agent finds a skill by its description and runs it; a guide has to be remembered and opened, so a procedure left in a guide is reconstructed anew every time. A skill keeps the header of its agent's skill format (`name`, `description`), not the header below, and is not on the map: the agent gets the descriptions of its skills anyway. Links in skills are checked like links in documents.

One procedure lives in one place. If a guide repeats what a skill does, delete the repeated part from the guide; when a skill and a guide disagree, the skill is right — it has a check, and the guide doesn't.

## The header

Every document starts with a header in YAML between two `---` lines:

```yaml
---
type: reference
description: How amounts of money are stored and rounded. Read before changing prices, payments or reports.
prerequisites: [docs/decisions/0004-money-as-integers.md]
related: [docs/guides/money.md]
code: [src/billing/money.ts, src/billing/rounding/]
---
```

| Field | Value | Required |
|---|---|---|
| `type` | the type of the document | always |
| `description` | what the document is about and when to read it: one or two sentences in the language of the documentation; the map shows it | always |
| `prerequisites` | the documents to read before this one | no |
| `related` | the documents to read alongside this one | no |
| `code` | the files and directories of code the document describes | in a `reference`; allowed in any type |
| `status` | `proposed`, `accepted`, `rejected` or `superseded` for a decision; `outdated` for a document of any type | in a `decision`; a domain card has its own statuses |
| `superseded-by` | the decision that replaced this one | when `status: superseded` |
| `date` | when the research was done, or when the decision was made: `YYYY-MM-DD` | in `research`; allowed in a `decision` |
| `branch` | the branch the task works in | in a `task` |
| `snapshot` | the state the task started from: `<branch>@<commit> <YYYY-MM-DD>` | in a `task` |

- Paths are written from the repository root, so they mean the same wherever the document is read. A path into an installed package starts with `node_modules/`.
- The decision, the reference and the guide of one area name each other in `related`.
- A domain card has more fields: see "Domain cards". The check ignores fields it doesn't know.

## The map

The map lists the documents with their descriptions, so that you know which file to read for more. Don't edit it by hand: `verstat map` builds it from the headers. `verstat check` fails when the map is behind the headers; then run `verstat map` and commit the result together with your change.

- **The root map**, `docs/MAP.md`, lists the sections of the documentation, the documents that belong to no section, and the maps of the installed Verstat packages. The project's `AGENTS.md` imports it, so it is in context in every session.
- **A section** is each directory directly under `docs/`, and `work/`, and each other top-level directory that holds documents. Its map, `MAP.md` in the section's directory, lists every document of the section; open it when you need a document from that section.
- **Each Verstat package ships its own map**, such as `node_modules/@verstat/method/docs/MAP.md`.

Every document of the repository is on the map: `docs/`, task directories, the READMEs of packages and applications. Not on the map: the agent's instruction files (`AGENTS.md`, `CLAUDE.md`), skills, the maps themselves, files ignored by git, and the files listed in `map.exclude` of `verstat.config.json` — such as changelogs that a tool writes. Any other Markdown file left off the map is listed there by name or pattern.

## Links

- Link documents with relative Markdown links in the text; `prerequisites` and `related` in the header add what to read before and alongside.
- Every link and anchor resolves, and so does every path in a header. A path to a document in a code comment resolves too; write it from the repository root.
- A link inside backticks is an example, not a link; the check skips it.
- A link to a section may use the anchor that Markdown makes from the heading. The check compares it with the heading and fails when the heading has changed.

## Numbered items

An item that other places refer to — a requirement, a decision within a document, an open question, a finding — gets a number: a prefix and digits, such as `R14`.

- **The prefix is declared in the project's registry**, `docs/ids.md`, in the same change as the first item of its list. The registry is the only place where a prefix is given out. A prefix is a capital letter of any alphabet, optionally followed by one lowercase letter.
- **The name holds only the subject and the number.** The kind of the items, the status and the owner of a list live in the registry: an item can change its kind — an assumption becomes a decision — without changing its name.
- **A number is never reused or renumbered.** A withdrawn item stays, marked withdrawn, with its reason. The prefix of a retired list is not given out again: old documents and code still refer to it.
- **Each item has an explicit anchor** right before it, made of the ASCII form of its prefix, which the registry records, and the number: `<a id="r14"></a>`. An anchor made from the text of a heading breaks at the first rewording; an explicit one survives any.
- **Refer to an item with a link to its anchor**, such as `[R14](requirements.md#r14)`. A bare number outside its own document can't be opened and goes stale unnoticed. In a code comment, write the bare number: there are no links in code.

### Relations

A link to an item may say how the referring place relates to the item: the word of the relation goes before the number inside the text of the link, as in `[implements R14](requirements.md#r14)`, and in code the same word goes before the number, as in `// implements R14: values are snapshotted on load`. The method fixes the relations and their keys; the project's registry gives a word for each key in the language of its documentation, and the check recognizes a relation by that word.

| Key | Meaning |
|---|---|
| `implements` | the code carries out a requirement or a decision |
| `verifies` | a test proves the item |
| `follows-from` | the item is derived from another one |
| `source` | where the item came from: research, an interview |
| `refines` | details an existing item |
| `supersedes` | replaces an item accepted earlier |
| `contradicts` | a discrepancy that no decision has resolved yet |
| `illustrates` | an example; neither a norm nor a decision |
| `blocks` | has to be done before the item |

The set is closed: a word that is not in the registry is an error, not a new relation. With an open set, synonyms pile up — "implements", "covers", "realizes" — and a question such as "what implements R14" finds half of the answers. A link without a relation is fine where the connection is plain from the text; give the relation when the link should be found by such a question.

## Domain cards

A domain card answers what an entity of the domain is, what state it is in, and why it was decided so. It is permanent: it lives as long as the entity.

- **The card holds decisions, not the composition.** The composition is in the code; the card repeats only what a test can compare with the code — names, whether a field is required, defaults, the values of an enumeration — so that a divergence fails the test. Whether the card matches the code is a test of the project; `verstat check` checks the form of the card.
- **What was rejected or postponed stays in the card, with its reason, in the same table as what is in force.** A field has one row for its whole life; without the rejected rows, the next change brings a field back as "obviously needed".
- **The header** has three more fields. `kind`: `model` — an entity with records; `enum` — a list of values; `catalog` — an enumeration whose values carry meanings. `status` of the entity as a decision: `proposed`, `discussing`, `approved`, `implemented`, `deferred`, `parked` or `rejected`. `decided`: the date it was approved, required from `approved` on, `none` before that.
- **Sections are found by anchors, not by headings**, so the headings are in the language of the documentation: `attributes`, `rules`, `permissions`, `questions` and `decisions` in a model; `values`, `meanings` (in a catalog only), `change-cost`, `questions` and `decisions` in an enumeration. A section has one table, and its columns are read by position, in the order of the template.
- **Closed sets of values are written as keys**, in the rows too: statuses, `yes`, `no` and `conditional` for whether a field is required. A key doesn't get inflected or misspelled; a word does, and breaks the reading silently.
- **Items are numbered by the card itself:** decisions and questions in one sequence, `m_<card>_<n>` in a model and `e_<card>_<n>` in an enumeration, where `<card>` is the file name. They take no prefix from the registry.
- **Never checked:** why, the rules of a value in words, the reasons of decisions. That is half of the card, and a green check says nothing about it.

## Task directories

A task directory, `work/<YYYY-MM-DD>-<slug>/`, holds what describes an intention and goes stale with the task: the statement, options, decomposition, claims to check, checklists, findings — anything from a to-do list to the plan of a large future task. The date is when the work started; the slug describes the task, not its author or a ticket number.

- Its `README.md` is the `task` document. Its header names the branch and the snapshot the work started from: without the snapshot, a measurement such as "there were 40 occurrences" can't be reproduced a week later. A ticket key, if there is one, goes into the text.
- Keep it as you go, not at the end: written at the end, it turns into a retelling where the reasons are reconstructed after the fact and assumptions look like considered decisions.
- What is written in it binds only this task. It becomes a rule of the project only when it moves into a decision, a reference or a guide.
- Research and interviews don't go there: they are evidence, dated and quoted for years — `research` documents.

### Closing a task

A task directory is temporary: when the task is accepted, what matters moves into permanent documents and the directory is deleted. No archives.

1. Before the directory is deleted, every reason that would otherwise be lost — why this approach, which class of errors it closes, what breaks on a rollback — gets a permanent home: a decision, a reference, the README of a layer. Schemas and listings need no move: they are in the code.
2. The README has a checklist under a heading marked with the anchor `<a id="before-deletion"></a>`: an item for each such reason and its new home. Add the item when the reason appears, not at the end. An empty checklist is allowed and means "nothing to move".
3. Every item number of the task that is referred to from elsewhere gets a new address, and the references are rewritten in the same change. The registry records the forwarding.

The check holds both ends. When every item of the checklist is closed, the directory has to be deleted: the check fails while it exists. And the directory can't be deleted while anything refers to it or to its items: the check fails on the broken references. The check reads only the marked checklist, not other checkboxes in the file: a checked item of a work plan means "done", not "moved".

Without these two checks the rule doesn't work. In one project "delete after acceptance" was the rule from the start, and still three plans were found hanging long after they were done, and one deleted plan left eleven references in the code pointing nowhere.

## Marking what is outdated or not accepted

A document written for one task often holds examples from the domain, and months later it reads like a decision. Don't rewrite such a document and don't delete the statement: mark it in place, with the date and the reason. A deleted statement disappears together with the reason it once seemed right, and the next reader comes to it again; a mark without a date and a reason itself needs a mark half a year later.

- **The whole document is outdated.** Set `status: outdated` in the header, and put a marker right under every `##` and `###` heading:

  ```markdown
  > [!OUTDATED] <the date, the reason, who will update it>
  ```

  An agent seldom reads a document whole: it searches for a word and reads what is around it, and a note at the top is not seen that way. A heading is the border of the piece that will be read, so the marker goes there. A decision with `status: superseded` is marked the same way, and its `superseded-by` names the decision that replaced it. The check fails when a section of such a document has no marker.

- **The document holds statements that were not accepted:** its examples are illustrations, while the document itself is in force. Put a marker right after the title:

  ```markdown
  > [!UNACCEPTED] <what the examples are, which event the document predates, where the current decisions are>
  ```

- **One statement was not accepted.** Put a marker next to it, without rewriting the text:

  ```markdown
  > [!UNACCEPTED] <what exactly, and a link to the current decision>
  ```

A mark doesn't cancel the mechanism next to it: mark the statement about the domain, not the technical decision beside it.

## Gaps are written down

Where a document reports coverage — a matrix of checks, an acceptance checklist, a table of requirements — every gap is written down: either a task, or a refusal with its reason. A refusal written as a reason costs one line; a gap left empty can't be told from a forgotten one, and it surfaces in the work of whoever builds on it.

## What the check fails on

`verstat check` fails when:

- a document has no header, no `type` or no `description`, or lacks a field its type requires;
- a link, an anchor, a path in a header or a path in a code comment doesn't resolve;
- a document is not on the map, or the map is behind the headers;
- a number, a prefix or a relation word is not in the registry, or a number points to an item that doesn't exist;
- every item of a task's checklist is closed, or something refers to a deleted task;
- a section of an outdated or superseded document has no marker;
- a path in `AGENTS.md` or in a rule doesn't exist;
- what the agent reads at the start of every session — the entry `AGENTS.md`, the root map and the digests of the installed packages — is longer than the limit: 40,000 characters together by default, `startup.maxCharacters` in `verstat.config.json`;
- the import lines in `AGENTS.md` don't match the installed `@verstat` packages;
- a domain card breaks its form.

It warns, without failing, when the code in a document's `code` field changed after the document. Don't let the number of warnings grow with your change.

## Templates

| Document | Template |
|---|---|
| `rule` | `node_modules/@verstat/method/templates/documents/rule.md` |
| `guide` | `node_modules/@verstat/method/templates/documents/guide.md` |
| `decision` | `node_modules/@verstat/method/templates/documents/decision.md` |
| `reference` | `node_modules/@verstat/method/templates/documents/reference.md` |
| `module` | `node_modules/@verstat/method/templates/documents/module.md` |
| `layer` | `node_modules/@verstat/method/templates/documents/layer.md` |
| `component` | `node_modules/@verstat/method/templates/documents/component.md` |
| `domain`, a model | `node_modules/@verstat/method/templates/documents/domain-model.md` |
| `domain`, an enumeration or a catalog | `node_modules/@verstat/method/templates/documents/domain-enum.md` |
| `task` | `node_modules/@verstat/method/templates/task/README.md` |
| `research` | `node_modules/@verstat/method/templates/documents/research.md` |
| `registry` | `node_modules/@verstat/method/templates/ids.md` |
| a skill | `node_modules/@verstat/method/templates/documents/skill.md` |

The map has no template: `verstat map` writes it.
