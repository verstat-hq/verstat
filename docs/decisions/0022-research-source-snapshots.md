---
type: decision
description: Snapshots of external sources for research follow one technique — a snapshot records what its source said, with its provenance and the origin of its notes, and never reconciles sources — while each set of snapshots keeps its own form of records and its own manifest. Read before starting a set of snapshots of sources.
status: accepted
date: 2026-08-19
related: [packages/method/docs/rules/documentation.md]
---

# 0022. Snapshots of research sources follow one technique, and each set keeps its own form

## Context

A product built on Verstat needed the same thing twice: to take an external source, record its content as it is, and rely on it later.

**The first time, the catalog set.** Sources were snapshotted, and shown in a section of the showcase that renders the documentation. The goal was to build a catalog from them one day.

**The second time, the market set.** Sources about the market were snapshotted by the statement of a task. The goal was to answer the product's open questions with facts rather than with reasoning.

The technique was the same both times: **a snapshot records what the source said, and doesn't reconcile the sources with each other.** It was also written down twice: in a comment on the type of the records — "to reduce them to a common type is to begin reconciling" — and in the statement of the task about the market, in the same words. A rule written twice diverges at the first edit.

The market set also showed what the catalog set hadn't: **observations about a source are either read by a person or derived by counting.** A person read almost none of its snapshots. The distinction is of the same kind as the one already made for the catalog set, `provenance: header | restored`, and it can't be left unmarked: counting sees a word, not its meaning.

## Options

### Keep two independent sets

- Nothing is touched, and the debt of the catalog set doesn't surface.
- The technique is described in two places, and will diverge. The market set already has `notesOrigin`, which the catalog set lacks, though the distinction is general, not one of the market set.
- A third set — interviews, competitors, anything — will start by copying one of the two at random.

### Merge them fully, with one manifest and one type of record

- One mechanism, without exceptions.
- **The form of a record differs in essence.** In the catalog set, a record is an object with the named fields of its source. In the market set, a row of a table is an array of cells without names, because the source has no names for them. A common type would have to lie, or widen to `unknown`.
- **The manifest of the catalog set is written by hand not by choice, but because of a debt:** most of its snapshots have no header, and their provenance was restored by hand and marked `restored`. A generated manifest would simply lose them. Merging the manifests would mean fixing those files first, and so dragging someone else's debt into the task about the market.
- It hints that the market set will be reconciled into one list one day. It won't.

### Merge the concept, the transport and the showcase, and leave the form of records and the manifest to each set

- The rule is written once, and in a document, not in a comment on a type.
- The transport is almost common already: the loader is specific to the catalog set in exactly one line, where the key of the records is hard-coded in its schema.
- Different manifests honestly reflect different states: in the market set every snapshot has a header, in the catalog set most don't.
- "Merged, but not fully" needs an explanation, or it looks unfinished. The explanation is here.

## Decision

Merge the concept, the transport and the showcase, and leave the form of records and the manifest to each set.

1. **A snapshot records the source, not the truth.** Divergences between sources are recorded, not resolved. Resolving them is always a separate task, with a statement of its own.
2. **A header with the provenance is required in the file itself.** At least: which source, its address, the date it was taken, and what took it. A provenance restored from anything but the file is marked `provenance: "restored"`: a restored date is our claim, not an extract from the source.

   > [!UNACCEPTED] The released method has no files of snapshots and no field `provenance`: a document of `type: research` has the date of the research in its header and names each source with the date it was read: [the template of research](../../packages/method/templates/documents/research.md).

3. **The origin of observations is marked.** `notesOrigin: "authored"` means a person read the page; `"generated"` means the observations were derived by counting. An observation made by counting sees a word but not its meaning, and a month later only this mark tells the two apart.

   > [!UNACCEPTED] The released method has no field `notesOrigin`: its template of research asks only to say what is quoted and what is retold: [the template of research](../../packages/method/templates/documents/research.md).

4. **The records of a snapshot are not typed.** The variety of the sources is the material the set exists for. What is checked is the envelope of the file, not the records.

   > [!UNACCEPTED] The released command checks Markdown files and the comments of code, not files of data such as snapshots, so nothing in the method checks their envelopes: [the command](../../packages/method/docs/command.md).

5. **The form of the records and the way the manifest is kept belong to each set.** The catalog set has named records and a manifest written by hand; the market set has rows of a table and a generated manifest. The key of the records is declared in the manifest, not hard-coded in the loader.

   > [!UNACCEPTED] The released method has no manifests or loaders of sets: a document of `type: research` holds its sources and findings as text: [the template of research](../../packages/method/templates/documents/research.md).

6. **Reconciling is a property of a set, not of the technique.** The catalog set is to be reconciled into one catalog: that is its goal. The market set is never reconciled: each of its sources stays a testimony of its own. Matching between them, such as a search across all of them, is not reconciling.
7. **The showcase shows all the sets in one section.** The section answers "what have we collected, and how far can we trust it", not "which screen to open".

   > [!UNACCEPTED] The released method has no showcase: the maps that `verstat map` builds from the headers list a project's documents, research included: [the map](../../packages/method/docs/rules/documentation.md#the-map).

## Consequences

- **The cost paid at once:** the merge is incomplete, and it has to be explained to everyone who opens the code. Point 5 is the explanation.
- **The debt that stays:** most snapshots of the catalog set have no header. While its manifest is written by hand, it makes up for them. On the day it becomes generated, they drop out of the showcase, and fixing them becomes a must. That fix is outside this decision.
- **What gets cheaper:** a third set of snapshots starts from points 1 to 7, not from copying one of the two at random.
- **What the decision doesn't do:** it doesn't say how often snapshots are taken again. The catalog set has its rules of rebuilding; the market set has none, and watching the market over time was moved out of the task into a task of its own.

## History

- 2026-08-19: made in the repository the framework came from.
- 2026-12-15: moved to the framework with the method. The statements that the released method doesn't follow are marked where they stand.
