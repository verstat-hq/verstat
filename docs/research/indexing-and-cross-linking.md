---
type: research
description: How documentation was indexed and cross-linked for coding agents and checked by scripts, as of 2026-12-14 — formats and instruction files, maps of documentation in large projects, checks of links, structure and freshness, links as a graph, and measurements of the effect. Read for the evidence behind decision 0015, or before changing the header, the maps, the links or the checks of the method.
date: 2026-12-14
related: [docs/decisions/0015-indexing-and-cross-linking.md]
---

# Indexing and cross-linking of documentation for agents, and how it is checked

The collection behind this summary was made on 2026-12-14, its date checked with the `date` command, by an AI agent with web search and page fetching (the tools WebSearch and WebFetch), and recorded in Russian in the repository the framework came from. It links 145 distinct addresses: specifications and drafts, vendors' documentation, blogs and changelogs, source code, papers on arXiv, and a few retellings by third parties. Three files were downloaded with `curl` and read locally: Vercel's `docs/graph.json`, Aider's `aider/repomap.py` (branch `main`) and the scripts of adr-tools (branch `master`). The state of repositories — last push, last release, whether archived — came from the GitHub REST API without authorization, until its limit of 60 requests ran out; for Vale, markdownlint, Markdoc, remark-validate-links and llms.txt it is missing. No person read the pages.

The collection marks how each observation was obtained, and this summary keeps the marks. WebFetch returns a smaller model's retelling of a page, not its raw text, so numbers and wording are as exact as that retelling; sites hosted on Mintlify — the documentation of Claude Code, agentskills.io, Next.js — returned raw Markdown. "Search snippet" marks a fact taken from search results without opening the page; "by the collecting agent's count" marks figures the agent derived from a downloaded file.

This summary was written in English on 2026-12-15 from that collection; the sources were not read again for it. Everything is retold, except one sentence quoted as the collection recorded it; quotation marks also hold the names of sections, fields, banners and labels as the pages give them. Where sources disagree, their positions stand side by side, unresolved. Left out are the collecting agent's own inferences beyond what the sources say, and anything about what the framework should do, which is in [0015](../decisions/0015-indexing-and-cross-linking.md).

## Findings

### Standards and formats of documentation for LLMs and agents

- **llms.txt** ([llmstxt.org][llmstxt], v2.1, first published 2024-09-03; [changes][llmstxt-changes]) is an informal proposal from Answer.AI, with no IANA or IETF registration found: a Markdown file at the root of a site or under a subpath, with a required H1, an optional blockquote summary, and H2 sections of Markdown links, each with an optional note after a colon; a useful page has a Markdown version at its address with `.md` added. v2 (August 2026) added discovery links, scoped a file to the addresses under its path, and dropped the tool `llms_txt2ctx`: the agent reads the file and follows the links itself. v2.1 (November 2026) allowed relative links, and a short summary opening an H2 section to help the agent choose links.
  - The `Optional` section had a mechanical meaning in v1, became an allowed convention in v2 and was removed in v2.1; Mintlify generates one for external links, Vercel's `llms.txt` has one, and Common Crawl found `## Optional` in 9.71% of files.
  - There is no validator; [Lighthouse's audit][lighthouse] flags a server error and treats a 404 as not applicable, the file being optional for now.
- **llms-full.txt**, the whole documentation in one file, is not in v2.1. Two Mintlify posts differ on its origin ([What is llms.txt][mintlify-what]; [Simplifying docs with llms.txt][mintlify-simplifying]): one of 2025-04-02, updated 2026-11-18, says Mintlify developed it together with Anthropic; an earlier one of 2024-11-20 describes it without joint work, naming Anthropic only as a customer. No confirmation from Anthropic was found.
- **Markdown and indexes over HTTP.** Cloudflare's [Markdown for Agents][cf-md-ref] (beta) serves a page as Markdown to a client that sends `Accept: text/markdown`; [its blog][cf-md-blog] (2026-02-12) says Claude Code and OpenCode send that header, and describes a header `x-markdown-tokens` that the reference page doesn't mention. The sources also differ on:
  - the suffix of a Markdown version: `.md` at llmstxt.org, Stripe, GitBook, Next.js and Anthropic; `/index.md` at Cloudflare; `.md.txt` in links of Google's Developer Knowledge, unannounced in [its release notes][google-dk];
  - how the Markdown version and the index are announced: `rel="alternate"` and `rel="describedby"` in llms.txt v2; `rel="llms-txt"`, a header `X-Llms-Txt` and `/.well-known/llms.txt` at Mintlify; `rel="llm-context"` and `/.well-known/llm-context` in [an individual IETF Internet-Draft][ietf-llm-context] (2026-10-05), which recommends an index of at most 100,000 octets and sets no format, so an `llms.txt` conforms;
  - the path of an index of skills: `/.well-known/agent-skills/index.json` in Cloudflare's [Agent Skills Discovery][cf-skills-discovery] (Draft 0.2.0, updated 2026-03-12), served by Vercel and Mintlify; `/.well-known/skills/index.json` at [Stripe][stripe] and, as the original format, at [Mintlify][mintlify-skillmd].

  The Markdown pages of [code.claude.com][cc-memory] and [agentskills.io][skills-spec] opened with a blockquote "Documentation Index" telling the agent to read `llms.txt` before searching further.
- **AGENTS.md** ([agents.md][agentsmd]): plain Markdown without required fields, a README for agents, with no version, formal specification or release. Subprojects may have their own files, and "The closest AGENTS.md to the edited file wins"; the user's explicit instructions in the chat outrank any file. It came from joint work of OpenAI Codex, Amp, Jules, Cursor and Factory, and is OpenAI's contribution to the Agentic AI Foundation (AAIF) of the Linux Foundation, [announced on 2025-12-09][openai-aaif] with Anthropic and Block. The site lists more than twenty tools that adopted it, and 60k+ open-source projects.
- **Instruction files of the tools**, by each tool's documentation:

  | Tool | Read at start | Nested and parent files | Size |
  |---|---|---|---|
  | [Claude Code][cc-memory] | `CLAUDE.md`; `AGENTS.md` only where there is no `CLAUDE.md`; rules without `paths` | parents at start; a subdirectory's file when a file there is read | `CLAUDE.md` under 200 lines, advised |
  | [Grok Build][grok-rules], formerly Cursor | rules with `alwaysApply: true`; `AGENTS.md` | nested files add up, the more specific wins | a rule under 500 lines, advised |
  | [GitHub Copilot][gh-copilot] | `.github/copilot-instructions.md`; `AGENTS.md` | the nearest takes precedence | — |
  | [Codex][codex-agentsmd] | `AGENTS.override.md`, else `AGENTS.md` | from the project root down to the working directory, one per directory, nearer ones overriding | 32 KiB in total by default |
  | [Antigravity][antigravity-rules], which replaced Gemini CLI | `AGENTS.md` or `GEMINI.md`; rules with `trigger: always_on` | from the launch directory up to the repository root, added up; none below | 24,000 bytes a file; 20,000 tokens of always-on rules, past which the largest become pointers `- <path>: <description>` |
  | [Devin Desktop][devin-memories], formerly Windsurf | `AGENTS.md`; `global_rules.md`; rules with `always_on` | every directory from the root down to the working one | none given |
  | [Kiro][kiro] | `inclusion: always`; `AGENTS.md` | `AGENTS.md` in subdirectories | a warning past 40,000 characters in a file, or 100,000 in all |
  | [OpenCode][opencode] | `AGENTS.md`, else `CLAUDE.md` | on demand | — |

  - Rules tied to paths use `paths` (Claude Code, [Cline][cline]), `globs` (Grok Build, Antigravity, Devin Desktop), `applyTo` (Copilot) or `fileMatchPattern` (Kiro); rules that the agent picks itself are chosen by a `description`.
  - Faulty front matter: Claude Code loads the rule as if it had no `paths`; Antigravity silently drops a rule with a wrong `trigger`; Cline activates the rule as raw text; Grok Build's Agents Window ignores a rule without front matter, which its Terminal UI reads.
  - Including a file: Claude Code's `@path` inlines it, up to four levels, saving no context; Grok Build's `@file` doesn't inline; Antigravity inlines `@[label]` followed by a path, not `@filename`; Kiro uses `#[[file:path]]`. Override files: Codex reads `AGENTS.override.md`, Devin Desktop `AGENTS.local.md`; Claude Code reads neither, nor anything under `.agents/`, where `npx skills` installs a project's skills and Antigravity reads rules. Claude Code reads `AGENTS.md` directly since 2.1.277, or through a line `@AGENTS.md` in `CLAUDE.md`; a symbolic link `CLAUDE.md → AGENTS.md` breaks on Windows without special setup.
  - Addresses moved in 2026: Cursor's to docs.grok.com, Windsurf's to docs.devin.ai, Codex's to learn.chatgpt.com. The page of [Gemini CLI][gemini-md] says Antigravity CLI replaced it on 2026-06-18, while [Google's announcement of 2026-05-19][google-antigravity-blog] keeps it available through paid API keys. Older articles describe the old paths.
- **Agent Skills** ([specification][skills-spec]): a directory with `SKILL.md`, whose front matter requires `name`, equal to the directory's name, and `description`, up to 1,024 characters on what the skill does and when to use it. The metadata, about 100 tokens a skill, loads at start, the body (under 500 lines and 5,000 tokens, advised) on activation, other files on demand; `skills-ref validate` checks the front matter. Anthropic created the format and calls this progressive disclosure its core principle, without measurements ([engineering blog, 2025-10-16][anthropic-skills-eng]); it became an open standard on 2025-12-18 and passed to the AAIF on [2026-10-22][anthropic-skills-aaif]. Anthropic counts more than 70 platforms, the README of [`npx skills`][npx-skills] about 79 agents.
- **Documentation over MCP.** Microsoft Learn treats the descriptions of its tools as instructions for the agent, refined by automated evaluation; renaming one parameter broke 2–5% of requests ([engineering blog, 2026-02-11][learn-mcp-blog]). Google's skill for its Developer Knowledge server dates from 2026-09-25 by [the release notes][google-dk], from 2026-12-08 by a search snippet.

### How large projects give an agent a map and point to what to read next

- **Next.js** ([guide for AI agents][nextjs-agents], updated 2026-12-01) ships, since 16.2, the documentation of the installed version in `node_modules/next/dist/docs/`, laid out like the site, with an `llms.txt` to grep. Since 16.5, `next dev` keeps a managed block in `AGENTS.md`, between `<!-- BEGIN:nextjs-agent-rules -->` and `<!-- END:nextjs-agent-rules -->`, telling the agent that this version differs from its training data and to read the bundled guide before writing code; 16.1 and older wrote an index there with a codemod. A page in Markdown opens with front matter `docs_index`, `lastUpdated`, `prerequisites` and `related`, and ends with "Next Steps". The guide says its evals favor context that is always available over loading on demand, and keeps skills for multi-step processes.
- **TanStack Intent** ([overview][intent-overview], 0.x) ships skills inside npm packages, versioned with them, and keeps a short block for them in `AGENTS.md`, `CLAUDE.md` or `.cursorrules`. [`maintainer validate`][intent-validate] type-checks code snippets against the library's sources. [`maintainer stale`][intent-stale] flags any shift of the package's version from a skill's `library_version`, even a patch, declared sources without a stored sync SHA, and public packages without skills, exiting with 1 under `--check`; it doesn't compare the content of the sources. The `intent validate` page puts `sources` at the top level of the front matter and `library_version` under `metadata`; third-party retellings (search snippets) disagree among themselves.
- **Vercel**'s [`llms.txt`][vercel-llmstxt] links a taxonomy of product names and synonyms, a `sitemap.md` per section and [`docs/graph.json`][vercel-graph]. By the collecting agent's count, the graph (built 2026-12-14) covers 15 sites and 6,357 pages, each with `title`, `summary`, `outbound`, `inbound`, `requires`, `neighbors` by embeddings, and `related` with the `via` it came by: 27,968 links, 2,386 `requires`, 35,632 `related` (29,283 via a neighbor, 6,113 via an inbound link, 236 via `requires`); 2,321 pages have no incoming link in it.
- **Mintlify** ([llms.txt][mintlify-llmstxt]) builds `llms.txt` in the order of the navigation, describing each page by the first paragraph of its `description`, cut to 300 characters, and splits an index over 100,000 characters into files under `/_llms/`. [Cloudflare][cf-ai-consumability] (2026-08-20) makes its root `llms.txt` a catalog of the products' own `llms.txt` files, and wants the main answer in the body text, not only in tabs.
- **Aider** ([repository map][aider-repomap]; [`repomap.py`][aider-src]) sends with every request for a change a compressed map of the repository's main classes and functions with their signatures, ranking files by `networkx.pagerank` personalized toward the files and identifiers of the chat, within 1,024 tokens by default. No measurements of the benefit.
- **Google** ([Software Engineering at Google, chapter 10][swe-google]): g3doc keeps documentation next to the code, changed in the same change; a document carries the date of its last review, and an e-mail reminder goes out when one is untouched for, say, three months; a "Last reviewed by" line is tied to higher adoption; when GooWiki was retired, about 90% of its documents had gone unviewed and unchanged for months. [Its docguide][docguide] asks to delete dead documentation and to let a README say which files to read first.
- **Microsoft** ([Learn's metadata][learn-metadata], page of 2025-05-01) requires `author`, `description`, `ms.author` (the owner), `ms.date` (the last substantial edit or confirmation of freshness, MM/DD/YYYY) and `title`, else the build check will likely fail; the page's table gives a `description` of 75–300 characters, a comment in its template 115–145. [HVE Core][hve-core] (page of 2026-11-06) checks `ms.date`, written YYYY-MM-DD, in CI: a pull request fails on its changed files older than 90 days, and a weekly sweep opens an issue per stale file.
- **Meta** ([engineering blog, 2026-04-06][meta]): more than 50 specialized agents wrote 59 context files for a data pipeline of over 4,100 files, raising the coverage of modules from about 5% to 100%. A file has 25–35 lines (about 1,000 tokens) in four sections — Quick Commands, Key Files, Non-Obvious Patterns, See Also — to orient rather than cover everything; jobs every few weeks check its paths and fix stale references.
- **GitLab** ([metadata][gitlab-metadata]; [testing][gitlab-testing]): front matter requires `stage`, `group`, `info` and `title`; `group` names the owner, and CODEOWNERS is generated from it. A script checks that every page is in the navigation; CI checks relative links and anchors, and a redirect for each removed or renamed page.

### Checking documentation with scripts

- **Links and anchors.** [lychee][lychee-cli] (v0.24.2, 2026-05-01) checks links in Markdown and HTML — its repository's description adds reStructuredText and websites — with anchors under `--include-fragments`, and only local links under `--offline`. [markdown-link-check][mlc] (v3.15.0, 2026-07-28) checks that a link answers 200, with no check of anchors mentioned. [remark-validate-links][remark-validate-links] checks links to files and headings inside a Git repository, offline. markdownlint's [MD051][md051] matches a fragment against the anchors of headings by GitHub's algorithm, explicit `{#id}` or HTML `id`, apparently within one file.
- **Strict modes of generators.**
  - [Docusaurus][docusaurus-config] 3.10.2 throws on broken links by default, in production builds only, and only warns on broken anchors, which the [blog of the 3.1 release][docusaurus-31] (2024-01-05) advises making errors so that CI fails. The configuration page limits that check to anchors of its `Heading` component; by a search snippet, users reported false positives on GitHub.
  - [MkDocs][mkdocs-config] fails on any warning under `--strict`; since 1.6 a link to a missing file warns by default, while a broken anchor or a file left out of the navigation is only `info`. Its last release is 1.6.1 (2024-08-30); [the Material for MkDocs team][material-mkdocs2] (updated 2026-10-02) calls MkDocs 2.0 a rewrite incompatible with Material, proposes Zensical, and extends Material's critical maintenance to 2027-05-05, where a search snippet gives 2026-11-05.
  - [Sphinx][sphinx-build] warns on every reference without a target under `-n`; `-W` turns warnings into errors, and since 8.1 the build runs to the end before exiting with 1; `:orphan:` exempts a document that no table of contents includes.
- **Across projects.** Every HTML build of Sphinx writes `objects.inv`, mapping the names of objects to addresses, which [intersphinx][intersphinx] reads to link other projects. [Antora][antora-xref] addresses a page by coordinates — version, component, module, family, path — naming only those that differ from the current page.
- **Structure of records.** [remark-lint-frontmatter-schema][remark-fm-schema] checks front matter against a JSON Schema named in the file or matched by a glob. [Astro][astro] types collections with Zod and links entries with `reference()`; whether a violation fails the build, or a broken reference is caught, the page doesn't say.
- **Freshness.** Pages outside the navigation are reported by MkDocs, Sphinx and GitLab. Besides Google, Microsoft, TanStack and Meta (above), the [GOV.UK template][govuk-fm] has `last_reviewed_on`, `review_in` and `owner_slack`, and a bot checks the dates on weekdays and messages the owners in Slack; teams contributed more to the documentation after its launch ([GDS blog, 2020-09-25][gds-blog]).
- **Decision records.** [MADR][madr] 4.0.0 (2024-09-17) names files `NNNN-title-with-dashes.md` in `docs/decisions/`, with an optional `status` that may read `superseded by ADR-0123`; its page still says there are no tools for MADR 3.0.0 yet. [adr-tools][adr-tools] (last commit 2020-03-30) records supersession with `adr new -s` and any typed pair of links with `adr link`, as in `adr link 12 Amends 10 "Amended by"`, and draws a Graphviz graph of them. No checker of the integrity of such links was found.
- **Readiness for agents.** [AFDocs][afdocs-readme], implementing the Agent-Friendly Documentation Spec v0.6.0 (2026-09-13), has 28 checks in 7 categories, from discovery and Markdown availability to page size and the stability of URLs, and keeps a page and `llms.txt` each under 50,000 characters.
- **Instruction files.** Claude Code's `/doctor prompt-audit` looks for stale and conflicting instructions, Kiro warns about size, and faulty front matter fails silently (above). [arXiv 2606.09090][arxiv-2606] (2026-06-08) applied an existing checker of the consistency of READMEs and wikis to `CLAUDE.md`, `AGENTS.md` and `.cursorrules`, calling their staleness context rot.

### Cross-linking as a graph

- **Stable identifiers.** [Docusaurus][docusaurus-toc] derives a heading's id from its text; an explicit `{#my-explicit-id}` lets the heading change or be translated without breaking links, and `write-heading-ids` adds explicit ids to every document; lychee and markdownlint accept explicit ids too. The [Google developer documentation style guide][google-style-xref] asks to link the most relevant heading, with the page's exact title or a short unique phrase as the link's text, and never to give the same text to links to different pages.
- **Typed relations.** adr-tools writes "Supersedes" and "Superseded by", and pairs such as "Amends" and "Amended by"; MADR has `superseded by ADR-NNNN`. A [DITA 1.3 `reltable`][dita-reltable] (2018-06-19) relates topics outside their text, in typed columns (concept, task, reference): topics in different cells of one row are linked at build, and a cell with `linking="targetonly"` gets no links back. The [Backstage catalog][backstage-relations] has seven pairs of relations, such as `ownedBy`/`ownerOf` and `dependsOn`/`dependencyOf`, usually derived from fields, with no rules of validation on the page. Next.js pages have `prerequisites` and `related`; Vercel's graph has `requires` and `related`.
- **Backlinks and indexes.** [Foam][foam] shows backlinks, a graph and orphans. Besides `llms.txt` and its split and bundled forms, indexes for agents include [Claude Code's `MEMORY.md`][cc-memory], one line per note, of which the first 200 lines or 25 KB load at start; Antigravity's pointers; and the compressed index of Vercel's evals in `AGENTS.md` (January 2026), mapping directories to files separated by `|`.
- **What to read next.** Meta requires a "See Also" section in each context file; the Markdown pages of Next.js and of [Claude Code][cc-large] end with "Next Steps" or "Next steps", links with explanations. Google's style guide has no rules for such sections, and that Microsoft Learn requires "Related content" or "Next steps" was not confirmed.
- No measurements were found of typed relations, backlinks, "See also" sections, schemas of front matter, or graphs of documentation; Vercel publishes a graph, with no data on its use.

### Measurements of effectiveness

- **Context files.**
  - [Vercel's evals][vercel-blog-agentsmd] (2026-01-27) on APIs of Next.js 16 absent from training data, graded by build, lint and tests, without naming the number of tasks, the model or the agent: no documentation 53%, a skill 53%, a skill with an explicit instruction to use it 79%, an index of the documentation in `AGENTS.md` 100%. The skill went uninvoked in 56% of cases; the index shrank from about 40 KB to 8 KB without loss. The authors caution that the wording of instructions is fragile and that the gap may close as models get better at calling tools.
  - [Next.js's evals][nextjs-evals-agentsmd] (last run 2026-12-12; pass@4), with `AGENTS.md` pointing to the bundled documentation, never fall below the baseline: Claude Sonnet 5 82% → 100%, Kimi K3 86% → 100%, Cursor Composer 2.5 82% → 96%, and in earlier runs Claude Fable 5 79% both times. The number of tasks isn't given.
  - ["Evaluating AGENTS.md"][arxiv-2602-11988] (arXiv 2602.11988, v3 2026-09-29), by its abstract: context files overall don't raise the share of solved tasks and raise the cost of inference by more than 20%; agents usually follow their instructions; overviews of the repository don't help.
  - [arXiv 2601.20404][arxiv-2601] (v2 2026-03-30): on 124 pull requests in 10 repositories, `AGENTS.md` cut the median time by 28.64% and output tokens by 16.58%, at comparable completion.
  - [arXiv 2607.27250][arxiv-2607] (2026-07-28): in 288 runs of Claude Code and Codex CLI, context always loaded, read on demand from a wiki, or absent made no significant difference to correctness (53–59%); for Claude, the wiki on demand lowered cache-creation tokens.
  - ["Agent READMEs"][arxiv-2511] (arXiv 2511.12884, v2 2026-08-09): 2,303 files from 1,925 repositories most often describe testing (75.9%), implementation (70.8%) and architecture (68.1%), least often security (14.8%) and performance (14.5%), and grow by frequent small additions. In [arXiv 2606.09090][arxiv-2606], such files in 23.0% of 356 repositories refer to code that no longer exists.
- **Whether agents read llms.txt and Markdown.** The studies differ in samples, periods and definitions; the controlled experiments all come from vendors, and no peer-reviewed study or independent replication was found.
  - [Mintlify's benchmark][mintlify-bench] (2026-07-17; 2,400 runs of Claude Code and Codex on 20 sites): 404s per task were 2.23 with HTML, 1.42 with Markdown and 0.11 with Markdown linking to `llms.txt`, with accuracy in the mid-to-high 90s throughout.
  - [Mintlify and Ora][mintlify-ora] (2026-12-03; over 11,000 trajectories of agents): the index was requested in 23% of them. Seeing a page's entry in the index, the agent reached the page in 95% of cases; in 54% with a truncated index, and in 58% when the entry was in a secondary index left unopened. An index of 40,517 characters reached the model whole in 35% to 100% of cases depending on the tool, one of 1.6 million characters in at most 3%; labels on secondary indexes raised their opening from 11% to 26% and from 6% to 19%. Guessed addresses failed in 11.8% of cases, followed links in 1.7%. Claude Code requested `llms.txt` in 11% of runs with Sonnet 5 and 80% with Opus 5.5; a comment on a page pointing to its `.md` and `/llms.txt` raised the next request to one of them from 62% to 99%.
  - [Vercel and Ora][vercel-kb] (updated 2026-09-03; 1,033 runs on 25 sites, observational, six sites giving 66.9% of them): 86% of attributed requests for `llms.txt` came by a link; of the runs that reached it, 36% requested a page it lists and 36% took the final answer from it; documentation grounded 47% of answers.
  - [Mintlify's report on traffic][mintlify-traffic] (2026-07-29): agents made 66% of the measured traffic of documentation, up from 15.2% at the start of 2026; direct `.md` rose from 25.1% to 54.4% of their machine requests from February to July.
  - [Ahrefs][ahrefs] (2026-06-15; 137,210 customer domains in May 2026): 28% have `llms.txt`, an upper bound, as these customers are more technical than average; 97% of the files got no request in the month, 96% of the requests came from bots, and the agent `Claude-Code` requested the files more often than any AI crawler except GPTBot and statespace-indexer. A request is not a reading. The author of the [IETF draft][ietf-llm-context] reports from their own logs, user agents unverified, 46,155 requests of crawlers from 2026-08-28 to 2026-09-11, and none for `/llms.txt` or `/llms-full.txt`.
  - [Common Crawl][commoncrawl] (2026-08-31): of 584,107 files, 49.90% have the full structure, 22.56% have no links and 68.27% follow a template; 10 were classed as dangerous prompt injection.
  - [Cloudflare's][cf-ai-consumability] Workers page "Get Started" takes 2,110 tokens in Markdown instead of 15,229 in HTML, 7.22 times fewer.
- **Skills.** [SkillsBench][skillsbench] (arXiv 2602.12670, v4 2026-06-14; 87 tasks in 8 domains): curated skills raised the share of solved tasks from 33.9% to 50.5% (+16.6 points), and focused skills of at most three modules beat exhaustive sets. Earlier versions, by search snippets: 86 tasks in 11 domains and +16.2; 84 tasks and +16.4.
- **Maps of code.** [RepoGraph][repograph] (ICLR 2025) reports in its abstract a substantial gain on SWE-bench without a number; +32.8% relative comes only from a search snippet. [Meta][meta], preliminary, on six tasks: about 40% fewer tool calls and tokens per task.
- **Long context.** In [Chroma's study][chroma] (2025-07-14; 18 models), quality fell unevenly as input grew, and every model did better with a focused input of about 300 tokens than with the full one of about 113,000. [Anthropic][anthropic-context] (2025-09-29) describes keeping light references and loading data just in time, as Claude Code loads `CLAUDE.md` up front and finds the rest with glob and grep.
- **Context always loaded against loaded on demand**, side by side: Vercel, the index in `AGENTS.md` at 100% against a skill at up to 79%; Next.js, always-available context ahead; arXiv 2602.11988, no gain overall at a cost over 20% higher; arXiv 2601.20404, less time and fewer tokens at comparable completion; arXiv 2607.27250, no difference in correctness, and cheaper caching on demand for Claude; SkillsBench, 16.6 points gained from curated skills.

## Sources

The sources the findings cite, 88 of the collection's 145 addresses. Each was read on 2026-12-14, in the collection, through WebFetch unless marked as downloaded; the dates of releases and commits of lychee, markdown-link-check, MkDocs and adr-tools came from the GitHub REST API that day. Facts known only from search snippets have no entry of their own; a source's own date is with its finding.

- Answer.AI, read 2026-12-14: [llms.txt][llmstxt]; [its changes][llmstxt-changes].
- Chrome for Developers, read 2026-12-14: [Lighthouse audit of llms.txt][lighthouse].
- Cloudflare, read 2026-12-14: [Markdown for Agents][cf-md-ref]; [its blog post][cf-md-blog]; [AI consumability][cf-ai-consumability]; [Agent Skills Discovery via Well-Known URIs][cf-skills-discovery].
- IETF, read 2026-12-14: [Internet-Draft on LLM context discovery, -01][ietf-llm-context].
- Mintlify, read 2026-12-14: [What is llms.txt][mintlify-what]; [Simplifying docs with llms.txt][mintlify-simplifying]; [llms.txt][mintlify-llmstxt]; [skill.md][mintlify-skillmd]; [Docs URL Benchmark][mintlify-bench]; [How do agents use documentation][mintlify-ora]; [State of docs traffic][mintlify-traffic].
- Vercel and Next.js, read 2026-12-14: [llms.txt][vercel-llmstxt]; [`docs/graph.json`, downloaded][vercel-graph]; [`npx skills`][npx-skills]; [AGENTS.md outperforms skills in our agent evals][vercel-blog-agentsmd]; [Make your site readable by AI agents][vercel-kb]; [How Next.js supports AI coding agents][nextjs-agents]; [evals of AGENTS.md][nextjs-evals-agentsmd].
- Anthropic, read 2026-12-14: [How Claude remembers your project][cc-memory]; [large codebases][cc-large]; [Agent Skills, engineering blog][anthropic-skills-eng]; [Agent Skills given to the AAIF][anthropic-skills-aaif]; [Effective context engineering for AI agents][anthropic-context].
- Open formats, read 2026-12-14: [Agent Skills specification][skills-spec]; [agents.md][agentsmd]; [OpenAI on the Agentic AI Foundation][openai-aaif].
- Instruction files of the tools, read 2026-12-14: [Grok Build][grok-rules]; [GitHub Copilot][gh-copilot]; [Codex][codex-agentsmd]; [Gemini CLI][gemini-md]; [Google Developers Blog on Antigravity CLI][google-antigravity-blog]; [Antigravity][antigravity-rules]; [Devin Desktop][devin-memories]; [Kiro][kiro]; [Cline][cline]; [OpenCode][opencode].
- Stripe, read 2026-12-14: [Agents and AI on Stripe][stripe].
- Google, read 2026-12-14: [Developer Knowledge release notes][google-dk]; [Software Engineering at Google, chapter 10][swe-google]; [docguide][docguide]; [style guide on cross-references][google-style-xref].
- Microsoft, read 2026-12-14: [How we built the Microsoft Learn MCP server][learn-mcp-blog]; [Learn metadata][learn-metadata]; [HVE Core, documentation maintenance][hve-core].
- Other projects, read 2026-12-14: [TanStack Intent][intent-overview], [intent validate][intent-validate], [intent stale][intent-stale]; [Aider's repository map][aider-repomap], [`repomap.py`, downloaded][aider-src]; [Meta Engineering][meta]; [GitLab metadata][gitlab-metadata], [GitLab testing][gitlab-testing]; [GOV.UK tech-docs-gem][govuk-fm], [GDS blog][gds-blog].
- Tools, read 2026-12-14: [lychee][lychee-cli]; [markdown-link-check][mlc]; [remark-validate-links][remark-validate-links]; [markdownlint MD051][md051]; [Docusaurus configuration][docusaurus-config], [3.1][docusaurus-31], [headings][docusaurus-toc]; [MkDocs configuration][mkdocs-config]; [Material for MkDocs on MkDocs 2.0][material-mkdocs2]; [sphinx-build][sphinx-build]; [intersphinx][intersphinx]; [Antora xref][antora-xref]; [Astro content collections][astro]; [remark-lint-frontmatter-schema][remark-fm-schema]; [AFDocs][afdocs-readme]; [MADR][madr]; [adr-tools, whose scripts were downloaded from `master`][adr-tools]; [DITA 1.3 reltable][dita-reltable]; [Backstage relations][backstage-relations]; [Foam][foam].
- arXiv, read 2026-12-14: [2602.11988][arxiv-2602-11988]; [2601.20404][arxiv-2601]; [2607.27250][arxiv-2607]; [2511.12884][arxiv-2511]; [2606.09090][arxiv-2606]; [2602.12670][skillsbench]; [2410.14684][repograph].
- Other measurements, read 2026-12-14: [Ahrefs][ahrefs]; [Common Crawl][commoncrawl]; [Chroma][chroma].

[llmstxt]: https://llmstxt.org/
[llmstxt-changes]: https://llmstxt.org/changes.html
[lighthouse]: https://developer.chrome.com/docs/lighthouse/agentic-browsing/llms-txt
[cf-md-ref]: https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents/
[cf-md-blog]: https://blog.cloudflare.com/markdown-for-agents/
[cf-ai-consumability]: https://developers.cloudflare.com/style-guide/how-we-docs/ai-consumability/
[cf-skills-discovery]: https://github.com/cloudflare/agent-skills-discovery-rfc
[ietf-llm-context]: https://www.ietf.org/archive/id/draft-arsentev-llm-context-discovery-01.html
[mintlify-what]: https://www.mintlify.com/blog/what-is-llms-txt
[mintlify-simplifying]: https://www.mintlify.com/blog/simplifying-docs-with-llms-txt
[mintlify-llmstxt]: https://www.mintlify.com/docs/ai/llmstxt
[mintlify-skillmd]: https://www.mintlify.com/docs/ai/skillmd
[mintlify-bench]: https://www.mintlify.com/blog/llms-txt-agent-benchmark
[mintlify-ora]: https://www.mintlify.com/blog/how-agents-use-documentation
[mintlify-traffic]: https://mintlify.com/blog/state-of-docs-traffic
[vercel-llmstxt]: https://vercel.com/llms.txt
[vercel-graph]: https://vercel.com/docs/graph.json
[npx-skills]: https://github.com/vercel-labs/skills
[vercel-blog-agentsmd]: https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals
[vercel-kb]: https://vercel.com/kb/guide/make-your-site-readable-by-ai-agents
[nextjs-agents]: https://nextjs.org/docs/app/guides/ai-agents
[nextjs-evals-agentsmd]: https://nextjs.org/evals/agents-md
[cc-memory]: https://code.claude.com/docs/en/memory
[cc-large]: https://code.claude.com/docs/en/large-codebases
[anthropic-skills-eng]: https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills
[anthropic-skills-aaif]: https://www.anthropic.com/news/donating-agent-skills-to-the-agentic-ai-foundation
[anthropic-context]: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
[skills-spec]: https://agentskills.io/specification
[agentsmd]: https://agents.md/
[openai-aaif]: https://openai.com/index/agentic-ai-foundation/
[grok-rules]: https://docs.grok.com/build/agents-window/rules
[gh-copilot]: https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions
[codex-agentsmd]: https://learn.chatgpt.com/docs/agent-configuration/agents-md
[gemini-md]: https://geminicli.com/docs/cli/gemini-md/
[google-antigravity-blog]: https://developers.googleblog.com/an-important-update-transitioning-gemini-cli-to-antigravity-cli/
[antigravity-rules]: https://antigravity.google/docs/rules.md
[devin-memories]: https://docs.devin.ai/desktop/cascade/memories
[kiro]: https://kiro.dev/docs/steering/
[cline]: https://docs.cline.bot/features/cline-rules
[opencode]: https://opencode.ai/docs/rules/
[stripe]: https://docs.stripe.com/building-with-llms
[google-dk]: https://developers.google.com/knowledge/release-notes
[swe-google]: https://abseil.io/resources/swe-book/html/ch10.html
[docguide]: https://google.github.io/styleguide/docguide/best_practices.html
[google-style-xref]: https://developers.google.com/style/cross-references
[learn-mcp-blog]: https://devblogs.microsoft.com/engineering-at-microsoft/how-we-built-the-microsoft-learn-mcp-server/
[learn-metadata]: https://learn.microsoft.com/en-us/contribute/content/metadata
[hve-core]: https://microsoft.github.io/hve-core/docs/contributing/documentation-maintenance
[intent-overview]: https://tanstack.com/intent/latest/docs/overview
[intent-validate]: https://tanstack.com/intent/latest/docs/cli/intent-validate
[intent-stale]: https://tanstack.com/intent/latest/docs/cli/intent-stale
[aider-repomap]: https://aider.chat/docs/repomap.html
[aider-src]: https://raw.githubusercontent.com/Aider-AI/aider/main/aider/repomap.py
[meta]: https://engineering.fb.com/2026/04/06/developer-tools/how-meta-used-ai-to-map-tribal-knowledge-in-large-scale-data-pipelines/
[gitlab-metadata]: https://docs.gitlab.com/development/documentation/metadata/
[gitlab-testing]: https://docs.gitlab.com/development/documentation/testing/
[govuk-fm]: https://alphagov.github.io/tech-docs-gem/configure_project/frontmatter/
[gds-blog]: https://technology.blog.gov.uk/2020/09/25/keeping-tech-docs-up-to-date-with-daniel-the-manual-spaniel
[lychee-cli]: https://lychee.cli.rs/guides/cli/
[mlc]: https://github.com/tcort/markdown-link-check
[remark-validate-links]: https://github.com/remarkjs/remark-validate-links
[md051]: https://github.com/DavidAnson/markdownlint/blob/main/doc/md051.md
[docusaurus-config]: https://docusaurus.io/docs/api/docusaurus-config
[docusaurus-31]: https://docusaurus.io/blog/releases/3.1
[docusaurus-toc]: https://docusaurus.io/docs/markdown-features/toc
[mkdocs-config]: https://www.mkdocs.org/user-guide/configuration/
[material-mkdocs2]: https://squidfunk.github.io/mkdocs-material/blog/2026/02/18/mkdocs-2.0/
[sphinx-build]: https://www.sphinx-doc.org/en/master/man/sphinx-build.html
[intersphinx]: https://www.sphinx-doc.org/en/master/usage/extensions/intersphinx.html
[antora-xref]: https://docs.antora.org/antora/latest/page/xref/
[astro]: https://docs.astro.build/en/guides/content-collections/
[remark-fm-schema]: https://github.com/JulianCataldo/remark-lint-frontmatter-schema
[afdocs-readme]: https://raw.githubusercontent.com/agent-ecosystem/afdocs/main/README.md
[madr]: https://adr.github.io/madr/
[adr-tools]: https://github.com/npryce/adr-tools
[dita-reltable]: https://docs.oasis-open.org/dita/dita/v1.3/errata02/os/complete/part3-all-inclusive/langRef/base/reltable.html
[backstage-relations]: https://backstage.io/docs/features/software-catalog/well-known-relations
[foam]: https://docs.foam.md/
[arxiv-2602-11988]: https://arxiv.org/abs/2602.11988
[arxiv-2601]: https://arxiv.org/abs/2601.20404
[arxiv-2607]: https://arxiv.org/html/2607.27250v1
[arxiv-2511]: https://arxiv.org/abs/2511.12884
[arxiv-2606]: https://arxiv.org/abs/2606.09090
[skillsbench]: https://arxiv.org/abs/2602.12670
[repograph]: https://arxiv.org/abs/2410.14684
[ahrefs]: https://ahrefs.com/blog/llmstxt-study/
[commoncrawl]: https://commoncrawl.org/blog/a-content-analysis-of-llms-txt-files-from-the-july-2026-crawl-archive
[chroma]: https://www.trychroma.com/research/context-rot
