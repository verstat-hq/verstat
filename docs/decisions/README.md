---
type: guide
description: The decisions of the framework — why its packages, its method, its repository and its releases are as they are, and what else was considered — a record for each decision or group of related ones, in one sequence of numbers. Read before changing something a decision settled, or to find out why the framework is as it is.
---

# Decisions of the framework

Each decision of the framework has a record here: `NNNN-<slug>.md`, numbered in one sequence, with the header of a decision — `type: decision`, `status`, `date` — and the sections of the template, `packages/method/templates/documents/decision.md`: the context, the options considered, the decision and its consequences. The map of this directory lists them all.

- A new decision gets the next number. Write it when the user has made the decision, and link it from the documents it shapes.
- When a decision changes in part, its record says what it is now, and its section "History" keeps what changed, when, and by which decision. A decision replaced as a whole keeps its text, with `status: superseded`, `superseded-by`, and a marker right under each heading, as the rule of documentation says: `packages/method/docs/rules/documentation.md`.
- A statement of a record that the released method doesn't follow keeps its place, with an `[!UNACCEPTED]` marker that says what the method does instead.
- Projects don't get these records: why the framework decided something stays in this repository.
- The decisions 0018–0023, 0036–0039, 0045–0056, 0061–0064 and 0069–0071 are older than the framework repository, or than the package they are about here: 0018–0023 were made on the method before it moved here, and came with it; 0036–0039 came with the code of values and i18n; 0045–0056, the decisions of the parts of the kit, came with the kit; 0061–0064 came with the contract of data; 0069–0071 came with the base of a server. Where a later decision changed one of them, its record says what holds now, and its history what it was.
