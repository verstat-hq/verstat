import{Tn as e,i as t,on as n,r,t as i}from"./index-D5vQYZHG.js";import{n as a,r as o,t as s}from"./Prose-LGct5eUI.js";import{n as c}from"./StandHeader-1ZPKtMok.js";import{t as l}from"./PageLink-29eV27fX.js";import{t as u}from"./ProseList-SC_Zn8nV.js";var d=Object.assign({"../../../packages/i18n/CHANGELOG.md":`# @verstat/i18n

## 0.1.3

No changes in this release.

## 0.1.2

### Patch Changes

- 6053083: The first release: i18next set up with the languages a product declares, the dictionaries of each namespace, and the hooks of react-i18next.
`,"../../../packages/method/CHANGELOG.md":"# @verstat/method\n\n## 0.1.3\n\n### Patch Changes\n\n- 9f19ba1: The installation reads the template of `AGENTS.md` at the tag `v<version>`, which a release now has instead of a tag for each package.\n\n## 0.1.2\n\n### Patch Changes\n\n- a81738d: The digest of the method no longer points to the map of the package and to the procedures to install and to update Verstat: the root map, the template and the check lead there.\n- d20aff6: The installation makes git ignore `node_modules/` before anything is installed: it creates `.gitignore` in a project without one, and checks the one a project has.\n- d20aff6: The installation asks for the name of the project, and whether to commit the installation as one commit.\n- d20aff6: The rule of documentation says that the text of the maps stays in English, while their descriptions come from the headers in the language of the documentation.\n\n## 0.1.1\n\n### Patch Changes\n\n- 20f187b: The project's own rules in `AGENTS.md` ask only for what the agent can't learn from Verstat or from the project's files: the language of the documentation, the package manager, the project's own commands and rules.\n- c408bd0: In a new project, the installation first asks the user, in one message, everything that needs their decision, and changes nothing before the answers.\n- cd2f1d9: The installation creates a git repository when there is none, asks the user for the author of commits, the license and the confirmation of each list of actions, and writes the project's part of `AGENTS.md` in the language of its documentation.\n- 9bf49ac: `verstat check` warns about a placeholder of the template, such as `<Project name>`, left in the project's `AGENTS.md`.\n\n## 0.1.0\n\n### Minor Changes\n\n- The agent's rules — verified claims, task scope, the work report, documents for the agent and the conversation for the user, documentation first, documentation kept like code, similar code nearby is not an argument, file edits with edit tools, decisions and consent — in short in `AGENTS.md`, which the project's `AGENTS.md` imports, and in full in `docs/rules/`.\n- The rules of documentation: a header with the type of every document, maps built from the headers, links, anchors and numbered items that resolve, domain cards, task directories that close and are deleted, marks of what is outdated.\n- The gate before every push: `verstat check`, then the project's `check`, `test` and `build` scripts and its own commands.\n- Templates: the project's `AGENTS.md` with its two lists of actions, `verstat.config.json`, the registry of item numbers, a document of every type, and a task directory.\n- The command `verstat`: `check` checks the documentation and how Verstat is connected to the project, `map` builds the maps of the documents, `gate` runs the gate; `docs/command.md` is its reference.\n- The procedures by which the agent installs Verstat in a project and updates it, following the upgrade note of every version in `docs/upgrades/`.\n","../../../packages/ui/CHANGELOG.md":`# @verstat/ui

## 0.1.3

No changes in this release.

## 0.1.2

### Patch Changes

- 6053083: The first release: the React kit — the components of an interface, the shell of an application, the pickers of dates and times, a light and a dark theme of semantic tokens on Tailwind CSS 4, and its dictionary in Ukrainian, English and Russian.
- Updated dependencies [6053083]
  - @verstat/i18n@0.1.2
  - @verstat/values@0.1.2
`,"../../../packages/values/CHANGELOG.md":`# @verstat/values

## 0.1.3

No changes in this release.

## 0.1.2

### Patch Changes

- 6053083: The first release: dates and time, durations, money, phone numbers, colors, weights and the codes of countries, currencies and time zones, each with its zod schema and the functions that count and format it.
`});function f(e,t){let n=`## ${t}\n`,r=e.startsWith(n)?0:e.indexOf(`\n${n}`);if(r===-1)return;let i=e.slice(e.indexOf(n,r)+n.length),a=i.indexOf(`
## `);return a===-1?i:i.slice(0,a)}function p(e){return e.split(`
`).filter(e=>e.startsWith(`- `)).map(e=>e.slice(2).replace(/^[0-9a-f]{7,40}: /,``))}function m(e,t=d){return Object.entries(t).map(([e,t])=>({packageName:e.split(`/`).at(-2)??``,text:t})).sort((e,t)=>e.packageName.localeCompare(t.packageName)).flatMap(({packageName:t,text:n})=>{let r=f(n,e);return r===void 0?[]:[{packageName:t,items:p(r)}]})}var h=Object.keys({"../../../../../packages/i18n/docs/upgrades/0.1.1.md":0,"../../../../../packages/i18n/docs/upgrades/0.1.2.md":0,"../../../../../packages/i18n/docs/upgrades/0.1.3.md":0,"../../../../../packages/method/docs/upgrades/0.1.0.md":0,"../../../../../packages/method/docs/upgrades/0.1.1.md":0,"../../../../../packages/method/docs/upgrades/0.1.2.md":0,"../../../../../packages/method/docs/upgrades/0.1.3.md":0,"../../../../../packages/ui/docs/upgrades/0.1.1.md":0,"../../../../../packages/ui/docs/upgrades/0.1.2.md":0,"../../../../../packages/ui/docs/upgrades/0.1.3.md":0,"../../../../../packages/values/docs/upgrades/0.1.1.md":0,"../../../../../packages/values/docs/upgrades/0.1.2.md":0,"../../../../../packages/values/docs/upgrades/0.1.3.md":0});function g(e,t,n=h){let r=`packages/${e}/docs/upgrades/${t}.md`;return n.some(e=>e.endsWith(`/${r}`))?r:void 0}var _=e();function v(){let{t:e}=n(`verstatWhatsNew`),d=m(i),f={version:i};return(0,_.jsxs)(o,{title:e(`whatsNew.title`,f),lead:e(`whatsNew.lead`),children:[d.length===0&&(0,_.jsx)(a,{title:e(`whatsNew.none.title`),children:(0,_.jsx)(s,{text:e(`whatsNew.none.lead`,f)})}),d.map(n=>{let o=g(n.packageName,i);return(0,_.jsxs)(a,{title:e(`whatsNew.package`,{name:n.packageName}),children:[n.items.length>0?(0,_.jsx)(u,{items:n.items}):(0,_.jsx)(s,{text:e(`whatsNew.noItems`)}),o&&(0,_.jsx)(`p`,{className:`text-on-surface leading-relaxed`,children:(0,_.jsx)(c,{href:r(o),children:(0,_.jsx)(t,{text:e(`whatsNew.note`,{name:n.packageName,...f})})})})]},n.packageName)}),(0,_.jsxs)(a,{title:e(`whatsNew.update.title`),children:[(0,_.jsx)(s,{text:e(`whatsNew.update.lead`)}),(0,_.jsx)(`p`,{className:`text-on-surface leading-relaxed`,children:(0,_.jsx)(l,{to:`/method/install`,children:e(`whatsNew.update.more`)})})]})]})}export{v as default};