import{Jn as e,sr as t,t as n,u as r}from"./index-C93s8gDQ.js";import{n as i,r as a,t as o}from"./Prose-CJG1QdO9.js";import{t as s}from"./CodeBlock-CMYVUnjV.js";import{t as c}from"./ExternalLink-PeqzBtR1.js";import{t as l}from"./ProseList-Dk_wBOIe.js";var u=t(),d=`pnpm exec verstat check
pnpm exec verstat map
pnpm exec verstat gate`,f=`verstat check — 42 documents, 3 maps, 2 instruction files, 0 skill files, 120 code files; at the start of a session the agent reads 9,800 of 40,000 characters

✗ docs/guides/repairs.md:12 — the link [the old guide](old.md) leads nowhere: there is no docs/guides/old.md [links]
⚠ docs/architecture/prices.md — src/prices/ changed after the document: its last commit is of 2026-03-02, the document's of 2026-01-15 [freshness]

✗ the check failed: 1 error, 1 warning`,p=`wrote docs/MAP.md
✓ 1 map updated, 3 unchanged`,m=`▸ verstat check
verstat check — 42 documents, 3 maps, 2 instruction files, 0 skill files, 120 code files; at the start of a session the agent reads 9,800 of 40,000 characters

✓ the check passed
▸ pnpm run check
…
▸ pnpm run test
…
▸ pnpm run build
…
▸ pnpm lint
…
✓ the gate passed`,h=`{
	"map": { "exclude": ["CHANGELOG.md", ".github/"] },
	"startup": { "maxCharacters": 40000 },
	"gate": { "commands": ["pnpm lint"] }
}`;function g(){let{t}=e(`methodCommand`);return(0,u.jsxs)(a,{title:t(`command.title`),lead:t(`command.lead`),children:[(0,u.jsxs)(i,{title:t(`command.run.title`),children:[(0,u.jsx)(o,{text:t(`command.run.lead`)}),(0,u.jsx)(l,{items:[t(`command.run.check`),t(`command.run.map`),t(`command.run.gate`),t(`command.run.help`),t(`command.run.version`)]}),(0,u.jsx)(s,{code:d}),(0,u.jsx)(o,{text:t(`command.run.project`)})]}),(0,u.jsxs)(i,{title:t(`command.check.title`),children:[(0,u.jsx)(o,{text:t(`command.check.lead`)}),(0,u.jsx)(s,{code:f}),(0,u.jsx)(o,{text:t(`command.check.checks`)}),(0,u.jsx)(l,{items:[t(`command.check.headers`),t(`command.check.map`),t(`command.check.links`),t(`command.check.numbers`),t(`command.check.domain`),t(`command.check.tasks`),t(`command.check.outdated`),t(`command.check.rulePaths`),t(`command.check.startup`),t(`command.check.imports`),t(`command.check.versionPin`),t(`command.check.config`),t(`command.check.packages`),t(`command.check.freshness`),t(`command.check.placeholders`),t(`command.check.versionUpdate`)]})]}),(0,u.jsxs)(i,{title:t(`command.map.title`),children:[(0,u.jsx)(o,{text:t(`command.map.lead`)}),(0,u.jsx)(s,{code:p})]}),(0,u.jsxs)(i,{title:t(`command.gate.title`),children:[(0,u.jsx)(o,{text:t(`command.gate.lead`)}),(0,u.jsx)(l,{ordered:!0,items:[t(`command.gate.check`),t(`command.gate.scripts`),t(`command.gate.commands`)]}),(0,u.jsx)(o,{text:t(`command.gate.manager`)}),(0,u.jsx)(s,{code:m})]}),(0,u.jsx)(i,{title:t(`command.codes.title`),children:(0,u.jsx)(l,{items:[t(`command.codes.ok`),t(`command.codes.failed`),t(`command.codes.usage`)]})}),(0,u.jsxs)(i,{title:t(`command.settings.title`),children:[(0,u.jsx)(o,{text:t(`command.settings.lead`)}),(0,u.jsx)(s,{code:h}),(0,u.jsx)(l,{items:[t(`command.settings.exclude`),t(`command.settings.maxCharacters`),t(`command.settings.commands`)]}),(0,u.jsx)(o,{text:t(`command.settings.wrong`)}),(0,u.jsx)(`p`,{className:`text-on-surface leading-relaxed`,children:(0,u.jsx)(c,{href:r(`packages/method/docs/command.md`),children:(0,u.jsx)(n,{text:t(`command.settings.reference`)})})})]})]})}export{g as default};