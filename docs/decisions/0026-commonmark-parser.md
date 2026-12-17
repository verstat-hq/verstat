---
type: decision
description: The command reads Markdown with mdast-util-from-markdown, a CommonMark parser, instead of its own reading line by line — the differences that brought it, the options with their measured weight, and what changes in the command. Read before changing how the command reads Markdown.
status: accepted
date: 2026-12-17
related: [docs/developing-the-command.md, docs/packaging.md, docs/releasing.md, docs/decisions/0025-first-release-behavior.md, packages/method/docs/rules/documentation.md]
---

# 0026. The command reads Markdown with a CommonMark parser

## Context

`parseMarkdown` in `packages/method/src/markdown.ts` reads a file line by line: it blanks the header, fenced code and HTML comments, and code spans for the prose; links, numbers and imports are read from the prose, headings by a regular expression. CommonMark decides much by blocks — paragraphs, lists, block quotes, HTML blocks — and a reading line by line can't follow it.

Compared with micromark 4, a CommonMark parser, on 2026-12-15 and 2026-12-16, the reading differs in sixteen cases.

- The check skips what it should read:
  - a link whose text runs onto the next line;
  - the rest of the document, or the text up to the next `-->`, after a `<!--` in a code span that runs onto the next line, a `<!--` in prose with no `-->` in its paragraph, an escaped `\<!--`, the empty comments `<!-->` and `<!--->`, or a comment that closes a paragraph later;
  - the rest of the document after a line that starts with an inline code span of three backticks, taken for a fence.
- The check fails a correct document:
  - a link is checked in an indented code block, in a fence indented four spaces in a nested list, and in a fence in a block quote;
  - a line `[x]: y` inside a paragraph is taken for a link definition;
  - an escape in a link destination is kept;
  - a setext heading and a heading in a block quote give no anchor;
  - on a line that starts with `<!--`, the text after `-->` is read, though CommonMark makes the whole line an HTML block.

Three more differences are in the anchors: a heading with `_emphasis_`, a heading with an entity such as `&amp;`, and a third heading `Notes` after `Notes` and `Notes 1`. They follow from how GitHub makes anchors, and were not compared with GitHub itself.

The documents of this repository don't show them: on its 73 Markdown files — 147 relative link addresses and 433 headings — the links and the anchors are the same as micromark's. Those documents follow the rules of the method: long lines, headings with `#`, fenced code. A project that connects to Verstat brings documents written otherwise: wrapped by width, with setext headings, with code in nested lists.

A runtime dependency is added only when the package can't do without it ([packaging](../packaging.md)); `@verstat/method` depends on `yaml` alone, 670 KiB. On 2026-12-16 the maintainer chose to read Markdown with a CommonMark parser, in 0.1.1, once this record — the library and its weight — is approved.

## Options

The weight is what a dry-run install of the library adds to a project: its packages and their unpacked size, by the registry on 2026-12-16.

### A. Fix the reading line by line

- No dependency.
- Each case writes a rule of CommonMark again — paragraphs, lists, block quotes, HTML blocks — into a parser of blocks of our own, whose differences come to light one at a time.

### B. mdast-util-from-markdown, CommonMark only: 35 packages, 1,172 KiB, MIT

- A tree of the document with the position of each node: links, definitions, headings of both kinds, code, HTML. It is micromark that reads, the parser the reading was compared with.
- The tree has types, `@types/mdast`, for the strict TypeScript of the command.
- Tables and checklists are extensions of GitHub, not CommonMark: they stay read by lines, as now. A footnote, `[^1]: …`, is a link definition in CommonMark, and is skipped by its label.
- 35 packages in every project: the micromark packages, `mdast-util-from-markdown` and `mdast-util-to-string`, types, `debug` and small helpers.

### C. micromark alone: 29 packages, 997 KiB, MIT

- The same parser, 6 packages fewer.
- The command builds from micromark's events what B gives as a tree: more code of our own.

### D. mdast-util-from-markdown with the extensions of GitHub: 59 packages, 2,041 KiB, MIT

- Tables and checklists come from the tree too.
- 24 packages more than B, `mdast-util-to-markdown` among them, which writes Markdown, and the command doesn't.

### E. markdown-it: 7 packages, 2,781 KiB; MIT, BSD-2-Clause and PSF-2.0

- The fewest packages.
- The heaviest. Its dependency `argparse` is under PSF-2.0; every other package of the options is under MIT or BSD-2-Clause. How it gives positions was not compared for this record.

## Decision

B, in 0.1.1: `mdast-util-from-markdown`, CommonMark only. It reads as the parser the command was compared with, it gives the position of every node without code of our own, and it weighs 1,172 KiB in 35 packages. Tables and checklists stay read by lines until a case shows that they need the tree.

`parseMarkdown` keeps what it gives the checks: the lines, and `masked`, `prose` and `spans` built from the positions of code, HTML and code spans in the tree, so that the checks that read lines — numbers, outdated marks, the paths of the rules — don't change. Links, definitions, headings and their anchors come from the tree. An anchor is made from the text of the heading as it is shown, and a repeated anchor is numbered as GitHub numbers it.

## Consequences

- The sixteen cases read as CommonMark reads them, each with a case in the tests.
- Every project installs 35 more packages, 1,172 KiB, with the method. Point 19 of [0025](0025-first-release-behavior.md) and [packaging](../packaging.md) name the new dependency, and [developing the command](../developing-the-command.md) describes the reading.
- A document may fail after the update where the reading line by line skipped a broken link, or where it links with an anchor that GitHub doesn't make. By [breaking changes](../releasing.md#breaking-changes), that makes the change breaking for a project whose documentation stops passing; on the documents above, none stops. The size of the change is decided with its changeset.
