import{Fn as e,gn as t,l as n,t as r}from"./index-Ctdt8beH.js";import{n as i,r as a,t as o}from"./Prose-vp-Bba_m.js";import{t as s}from"./CodeBlock-KIUKF0hx.js";import{n as c}from"./StandHeader-D3rv1tXL.js";import{t as l}from"./ProseList-CoUF4Y2n.js";var u=e(),d=`pnpm exec verstat check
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
}`;function g(){let{t:e}=t(`methodCommand`);return(0,u.jsxs)(a,{title:e(`command.title`),lead:e(`command.lead`),children:[(0,u.jsxs)(i,{title:e(`command.run.title`),children:[(0,u.jsx)(o,{text:e(`command.run.lead`)}),(0,u.jsx)(l,{items:[e(`command.run.check`),e(`command.run.map`),e(`command.run.gate`),e(`command.run.help`),e(`command.run.version`)]}),(0,u.jsx)(s,{code:d}),(0,u.jsx)(o,{text:e(`command.run.project`)})]}),(0,u.jsxs)(i,{title:e(`command.check.title`),children:[(0,u.jsx)(o,{text:e(`command.check.lead`)}),(0,u.jsx)(s,{code:f}),(0,u.jsx)(o,{text:e(`command.check.checks`)}),(0,u.jsx)(l,{items:[e(`command.check.headers`),e(`command.check.map`),e(`command.check.links`),e(`command.check.numbers`),e(`command.check.domain`),e(`command.check.tasks`),e(`command.check.outdated`),e(`command.check.rulePaths`),e(`command.check.startup`),e(`command.check.imports`),e(`command.check.versionPin`),e(`command.check.config`),e(`command.check.packages`),e(`command.check.freshness`),e(`command.check.placeholders`),e(`command.check.versionUpdate`)]})]}),(0,u.jsxs)(i,{title:e(`command.map.title`),children:[(0,u.jsx)(o,{text:e(`command.map.lead`)}),(0,u.jsx)(s,{code:p})]}),(0,u.jsxs)(i,{title:e(`command.gate.title`),children:[(0,u.jsx)(o,{text:e(`command.gate.lead`)}),(0,u.jsx)(l,{ordered:!0,items:[e(`command.gate.check`),e(`command.gate.scripts`),e(`command.gate.commands`)]}),(0,u.jsx)(o,{text:e(`command.gate.manager`)}),(0,u.jsx)(s,{code:m})]}),(0,u.jsx)(i,{title:e(`command.codes.title`),children:(0,u.jsx)(l,{items:[e(`command.codes.ok`),e(`command.codes.failed`),e(`command.codes.usage`)]})}),(0,u.jsxs)(i,{title:e(`command.settings.title`),children:[(0,u.jsx)(o,{text:e(`command.settings.lead`)}),(0,u.jsx)(s,{code:h}),(0,u.jsx)(l,{items:[e(`command.settings.exclude`),e(`command.settings.maxCharacters`),e(`command.settings.commands`)]}),(0,u.jsx)(o,{text:e(`command.settings.wrong`)}),(0,u.jsx)(`p`,{className:`text-on-surface leading-relaxed`,children:(0,u.jsx)(c,{href:n(`packages/method/docs/command.md`),children:(0,u.jsx)(r,{text:e(`command.settings.reference`)})})})]})]})}export{g as default};