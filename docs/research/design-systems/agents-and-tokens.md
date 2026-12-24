---
type: research
description: How design systems serve coding agents, and how tokens serve several brands, as of 2026-12-24 — servers, skills, llms.txt and DESIGN.md, measurements of what helps an agent, the failures of agents in interfaces and what stops them, copying components against a dependency, and generating an accessible palette from a brand's color. Read before changing what the kit tells an agent, or how a product's palette is made.
date: 2026-12-24
related: [docs/research/design-systems/README.md, docs/decisions/0045-design-system.md]
---

# Design systems for coding agents, and tokens for several brands

A part of [the research into design systems](README.md) of 2026-12-24. An AI agent with web search and page fetching collected it and retold it in its own words; inferences of the agent stand apart from what the sources say, and gaps are named.

Marks: **[vendor]** = measured by the party that sells or maintains the thing; **[computed]** = my arithmetic on the cited data; **[secondary]** = primary not opened. "SoA" = "State of AI in Design Systems", an independent audit of 21 systems, data of 26–28 July 2026.

## 1. Who ships what for agents

### Takeaway
Agent tooling is now table stakes: nearly every major system has an MCP server and a skill, so its presence doesn't separate candidates. What separates them is whether the machine-readable data is tied to the installed version, works offline, and comes with a mechanical check.

### Cited Findings
- Of 21 systems, by the audit's front page: 20 have an MCP server, 19 a skill, 15 llms.txt, 11 a registry, 3 Figma Code Connect — [SoA](https://state-of-ai-in-design-systems.netlify.app/). Its insights page says 18 official MCP servers and 18 official skills; the counts conflict, probably official vs any — [SoA insights](https://state-of-ai-in-design-systems.netlify.app/insights)
- **shadcn/ui**: MCP with 7 tools (search, view, examples, add command, audit checklist); skill with six rule files of Incorrect/Correct pairs and `evals.json`; CLI `info --json`, `docs`, `add --diff` (July) — [SoA](https://state-of-ai-in-design-systems.netlify.app/systems/shadcn-ui). The skill injects project context (Tailwind version, base library, installed components) — [docs](https://ui.shadcn.com/docs/skills). Base UI became the default in July 2026; Radix stays supported — [changelog](https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default)
- **Ant Design**: the strongest offline CLI found. `info`, `doc`, `demo`, `token`, `lint`, `migrate`, `doctor`, `mcp`; bundled metadata for v3–v6, 55+ per-minor snapshots, no network — [docs](https://ant.design/docs/react/cli.md)
- **Mantine**: MCP (4 tools, "experimental"), per-component JSON registry and llms files rebuilt each release, 3 skills (July) — [SoA](https://state-of-ai-in-design-systems.netlify.app/systems/mantine)
- **MUI**: MCP (docs free, `generateReactCode` paid), 4 skills pinned to `>=9 <10`, per-package llms.txt; no Storybook integration, no component registry (July) — [SoA](https://state-of-ai-in-design-systems.netlify.app/systems/material-ui)
- **Chakra**: MCP with 10 tools that validates component names and reviews v2→v3 code; 3 skills (build, migrate, refactor) — [SoA](https://state-of-ai-in-design-systems.netlify.app/systems/chakra-ui)
- **Carbon**: hosted MCP behind IBMid login; the skill tells the model to trust the index over its own memory; about 86 Code Connect files — [SoA](https://state-of-ai-in-design-systems.netlify.app/systems/carbon-design-system)
- **Atlassian**: one structured TypeScript source (components, tokens, icons, lint rules) generates the MCP content, the skill and DESIGN.md (June) — [Atlassian](https://www.atlassian.com/blog/ai-at-work/teaching-ai-to-speak-our-design-language)
- **Astryx (Meta)**: MIT, React 19 + StyleX, beta, 150+ components. An npm dependency, not copy-in; themes are overrides of CSS custom properties; `swizzle` ejects one component; `init` writes a guide into AGENTS.md/CLAUDE.md; CLI docs and codemods — [GitHub](https://github.com/facebook/astryx); announced [18 June 2026](https://astryx.atmeta.com/blog/introducing-astryx)
- **Storybook 11** (1 Dec 2026): four skills (component-docs, write-stories, test-stories, ui-review), docs from the CLI without a running Storybook; MCP still supported — [Storybook](https://storybook.js.org/blog/storybook-11/)
- **Figma MCP**: variables, components and layout from a file; can generate a rules file from a codebase — [Figma guide](https://github.com/figma/mcp-server-guide) [secondary]. Code Connect adds the real import and prop values to the response — [Figma](https://figma.com/blog/the-benefits-of-code-connect-in-mcp)

### Inferences
- For an npm package, the closest models are Ant Design (offline data at the installed version) and Astryx (dependency + CLI + AGENTS.md), not hosted MCP servers.

### Gaps
- Fluent, Polaris, SLDS and React Aria were not checked one by one. Library details from SoA are five months old.

## 2. DESIGN.md

### Takeaway
A Google Labs format, open but still alpha: widely copied, not a standard. The only published comparison found it the most expensive way to deliver a real component system. It suits describing a brand.

### Cited Findings
- Open-sourced from Google Stitch on 21 April 2026 as a draft; the post names no outside adopters and claims no standards body — [Google](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-design-md/)
- YAML tokens (`colors`, `typography`, `rounded`, `spacing`, `motion`, `components`) plus Markdown sections in a fixed order. CLI `lint` (including `contrast-ratio`), `diff`, `export` to Tailwind 3, Tailwind 4 `@theme` and DTCG. Version `alpha`, Apache-2.0 — [repo](https://github.com/google-labs-code/design.md)
- October 2026 snapshot: 36,906 conforming files in 15,794 public repositories; 77.5% of the repositories have no stars. No test of whether it improves UI — [arXiv 2611.17713](https://arxiv.org/html/2611.17713v1)
- Atlassian publishes one, about 80 KB — [SoA insights](https://state-of-ai-in-design-systems.netlify.app/insights). Its test (login screen; run count and model not stated; by its own words not conclusive) **[vendor]** — [Atlassian, June 2026](https://www.atlassian.com/blog/how-we-build/atlassians-design-md-is-here-what-we-learned-testing-portable-design-context-in-practice):

| Context | System context available | Tokens | Time |
|---|---|---|---|
| none | ~5% | 4.20M | 6m 19s |
| MCP | ~80% | 3.75M | 5m 01s |
| skill | ~80% | 4.43M | 5m 23s |
| DESIGN.md | ~30% | 7.21M | 6m 46s |

- With DESIGN.md agents tended to recreate components instead of importing them (same source).

### Inferences
- DESIGN.md could be an *input* for a product's brand or a generated export, not the package's main documentation.

### Gaps
- No evidence of standardization in 2026.

## 3. Evidence

### Takeaway
No independent benchmark compares MUI, Mantine, Ant and shadcn on agent output. The best public data is Meta's own ledger, where plain shadcn/Tailwind beats Meta's agent-first system. Several sources agree that structured component context helps.

### Cited Findings
**Library vs library**
- Astryx nightly "vibe tests", 0–100, 126 nights from 20 March to 1 September 2026 (the last row when read) — [ledger](https://github.com/facebook/astryx/wiki/Vibe-Test-Scores). **[vendor; computed]** Best score: shadcn/Tailwind 68 nights, Astryx 24, Astryx+Tailwind 13, ties 20, Astryx and Astryx+Tailwind jointly 1. Means: shadcn 94.6, Astryx 90.9, raw HTML 81.3. On the 75 nights all three ran: shadcn 95.0, Astryx+Tailwind 93.9, Astryx 92.3. Astryx fell below 85 on 20 nights, the baseline never.
- Its caveats: the page names no model, and early runs were contaminated by inherited agent memory — [method](https://github.com/facebook/astryx/wiki/Vibe-Evaluation). Nobody has audited the scoring functions — [SoA](https://state-of-ai-in-design-systems.netlify.app/systems/astryx)

**What models reach for**
- Claude Code, prompts naming no tool (February 2026, Sonnet 4.5 to Opus 4.6): shadcn/ui 64 of 71 UI picks (90.1%), Tailwind 52 of 76 styling picks (68.4%) — [Amplifying](https://amplifying.ai/research/claude-code-picks). This measures preference, not quality.

**With vs without context**
- CHI EA '26 paper: a component registry beat instructions and context in the prompt — [DOI](https://doi.org/10.1145/3772363.3798616) (page blocked; read through search). The figure of 95.08% adherence comes from [Klai](https://getklai.com/blog/design-system-ai-agents-enforcement/) [secondary].
- Storybook 11, 650 runs, Opus 5: mistakes in component reuse ~4% vs ~8%; up to 41% faster, up to 31% fewer tokens; no methodology link **[vendor]** — [Storybook](https://storybook.js.org/blog/storybook-11/)
- Atlassian MCP vs none: code 4.9% more accurate, 11% fewer errors, 34% faster **[vendor]** — [Atlassian](https://www.atlassian.com/blog/ai-at-work/teaching-ai-to-speak-our-design-language). CLI vs MCP: same quality, about 8% less time and tokens — [Atlassian, Sept](https://www.atlassian.com/blog/ai-at-work/giving-ai-agents-design-system-context-from-the-terminal-what-we-learned-building-a-cli)
- Figma Code Connect, 27 cases: 29.5% fewer tokens, 19.6% less time, quality 2→3 of 4 **[vendor]** — [Figma, Aug](https://figma.com/blog/the-benefits-of-code-connect-in-mcp)
- TaoD2C-Bench (421 designs evaluated, 8 models, library docs supplied): mean F1 57 for component choice, 37 for props, 23 for alignment. Supplying explicit requirements added 18, 24 and 18 points while visual scores barely moved: a screen can look right and be built wrong — [arXiv 2610.10374](https://arxiv.org/html/2610.10374)

**Old versions and documentation delivery**
- Python libraries only: 25–38% of outputs used deprecated APIs, 70–90% when the surrounding code was itself outdated — [ICSE 2025](https://yebof.github.io/assets/pdf/wang2025icse.pdf) [secondary]
- Next.js, January 2026: no docs 53%, skill 53% (not invoked in 56% of cases), skill with explicit instructions 79%, an 8 KB index in AGENTS.md 100% **[vendor]** — [Vercel](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals)
- By 12 December 2026 the gap had closed for the strongest models (Opus 5.5 and Fable 5.2 at 100% either way) but not weaker ones (Sonnet 5: 82→100%; GPT 6 Luna: 86→96%) — [Next.js evals](https://nextjs.org/evals/agents-md)
- Whole-app tasks remain hard: best first-attempt pass 44%, with a docs pointer included — [Next.js evals, 22 Dec](https://nextjs.org/evals.md)

### Inferences
- Familiar vocabulary (Tailwind utilities, shadcn-like names and composition) is an asset; an unfamiliar styling layer costs reliability. Astryx+Tailwind scoring above plain Astryx on the same nights points the same way.
- A new major version is a risk that version-matched docs in the package largely offset.

### Gaps
- No measurement for UI libraries of old-version harm (Tailwind 3→4, MUI 9, Mantine 9): only anecdotes. Design Arena was not examined.

## 4. Failure modes, countermeasures, copy-in vs dependency

### Takeaway
Recurring failures: ignored components, literal colors, wrong or invented props, wrong layout. The best-supported remedy is a closed, enumerated set of components plus deterministic checks; prose rules are the weakest layer.

### Cited Findings
- monday.com without system context: components bypassed, colors hard-coded, typography overridden, needless CSS. Fix: component, prop and token data derived from code and types. No numbers — [monday](https://engineering.monday.com/?p=11682)
- Techniques in use: allow-lists of exports (Ant, against invented `Box`/`Stack`), a mandatory first tool call (Primer), a validator the agent must run (Polaris), a linter (SLDS), a merge gate with no LLM in it (Astryx) — [SoA insights](https://state-of-ai-in-design-systems.netlify.app/insights)
- Klai found 32 real color violations despite a 997-line style guide; a token-aware lint rule brought them to zero with no false alarms. — [Klai](https://getklai.com/blog/design-system-ai-agents-enforcement/)
- Tailwind 4: `--color-*: initial` removes default utilities such as `bg-red-500`, leaving only your own — [Tailwind](https://tailwindcss.com/docs/theme)
- Astryx's guidance: an invented prop is a hint the API should have it; naming matters a great deal, stated without data — [evaluation](https://github.com/facebook/astryx/wiki/Vibe-Evaluation), [design](https://github.com/facebook/astryx/wiki/Designing-Vibe-Tests)
- "AI look": models score 0.59 on originality vs 0.76 for humans, and 0.58 vs 0.90 on range, while appropriateness is on par — [arXiv 2610.11539](https://arxiv.org/abs/2610.11539). Over 25% of design rationales stated by generative UI tools weren't implemented — [arXiv 2607.22928](https://arxiv.org/abs/2607.22928)

**Copy-in vs dependency**
- `components.json` doesn't record which components were installed or when, so updates are manual merges — [Wingo](https://wingo-ui.com/blog/update-shadcn-components-without-losing-edits) [secondary].
- shadcn's answer is agent-run migration: 60+ components in about 25 minutes, roughly 10k tokens each **[vendor]** — [shadcn](https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default)

### Inferences
- For several products, a versioned dependency with an eject option avoids N diverging copies; one fix reaches all. Copy-in's edge (the agent sees the source) can be matched by shipping readable source, types and docs in the package.
- Order of strength: impossible (types, removed utilities) > caught (lint, gate) > told (docs).

### Gaps
- No team was found reporting measured drift cost or a move from copy-in to a package. No controlled comparison of the countermeasures.

## 5. Tokens, brands, themes, contrast

### Takeaway
DTCG 2025.10 is stable and fits as an interchange format. For "one or two brand colors → two themes", the best-documented contrast guarantee is Material's tone-based role pairs; a brand color alone guarantees nothing.

### Cited Findings
- First stable DTCG version 2025.10, 28 October 2025 — [designtokens.org](https://www.designtokens.org/). A Community Group report, not a W3C Standard nor on the Standards Track. The Resolver module defines sets, modifiers (theme, brand) and resolution order — [Resolver](https://www.w3.org/community/reports/design-tokens/CG-FINAL-resolver-20251028/)
- Layers. Primer: base → functional → component, the last for component CSS only — [Primer](https://primer.style/product/primitives/token-names). Ant: seed → map → alias, with default, dark and compact algorithms; the page states no contrast guarantee — [Ant](https://ant.design/docs/react/customize-theme.md)
- Material HCT: a tone difference of 40 guarantees ≥3:1, 50 guarantees ≥4.5:1. Default schemes guarantee 4.5:1 for all text and icons and 3:1 for required non-text elements; medium and high contrast levels exist — [MCU](https://github.com/material-foundation/material-color-utilities/blob/main/concepts/contrast_for_accessibility.md)
- Radix: 12 steps, each with a use; steps 11 and 12 guarantee APCA Lc 60 and 90 on step 2 — [Radix](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale). The custom generator (accent, gray, background; light/dark) states no guarantee — [Radix custom](https://www.radix-ui.com/colors/custom)
- WCAG 3's contrast algorithm was still undecided in April 2026 — [Roselli](https://adrianroselli.com/2026/04/wcag3-contrast-as-of-april-2026.html) [secondary]
- `contrast-color()`: Chrome 147, Firefox 146, Safari 26; 83.86% of users — [Can I use](https://caniuse.com/wf-contrast-color). Returns only black or white; tinting the result can break the ratio — [Smashing, May](https://smashingmagazine.com/2026/05/building-self-correcting-color-systems-contrast-color)
- Tailwind 4: `@theme` variables create utilities; `@theme inline` is for variables that reference others; a theme can be published to npm as CSS — [Tailwind](https://tailwindcss.com/docs/theme)

### Inferences (a synthesis, not a published standard)
1. The product supplies 1–2 colors and a font; a generator makes tonal scales (HCT, or OKLCH with a solver) for light and dark separately, not by inversion.
2. Components see only semantic role pairs (surface/on-surface, primary/on-primary) as CSS variables; `@theme inline` maps them to utilities, and the raw palette is removed.
3. The exact brand color may fail as text or a button fill: keep it as a separate brand role and let the generator pick the accessible `primary`.
4. Test every declared pair in both themes in CI against WCAG 2.2 AA; treat APCA as advisory. Generate at build time; `contrast-color()` is a fallback, not the mechanism.
5. Keep component tokens few and internal. DTCG is worth it as import/export, not as a runtime need.

### Gaps
- Leonardo and OKLCH generators, Style Dictionary's resolver support and native DTCG export from Figma were not confirmed in primary sources. No study measures whether semantic token names improve agent output.
