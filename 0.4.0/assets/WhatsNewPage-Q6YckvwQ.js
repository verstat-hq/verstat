import{Jn as e,a as t,sr as n,t as r,u as i}from"./index-C93s8gDQ.js";import{n as a,r as o,t as s}from"./Prose-CJG1QdO9.js";import{t as c}from"./ExternalLink-PeqzBtR1.js";import{t as l}from"./PageLink-Ct_4r54i.js";import{t as u}from"./ProseList-Dk_wBOIe.js";var d=Object.assign({"../../../packages/api-client/CHANGELOG.md":`# @verstat/api-client

## 0.4.0

No changes in this release.

## 0.3.0

### Patch Changes

- c1153c3: The first release: reading and saving the records of a React application through an API, its own or a foreign one, with one hook for a collection and one form of an error.
- Updated dependencies [c1153c3]
  - @verstat/contract@0.3.0
`,"../../../packages/contract/CHANGELOG.md":`# @verstat/contract

## 0.4.0

### Patch Changes

- Updated dependencies [ea47ced]
  - @verstat/values@0.4.0

## 0.3.0

### Patch Changes

- c1153c3: The first release: the language in which an entity is described once for the server and the front end, the form of the answers and the errors of an API, and the common codes of errors.
- Updated dependencies [cdbd9be]
  - @verstat/values@0.3.0
`,"../../../packages/i18n/CHANGELOG.md":`# @verstat/i18n

## 0.4.0

No changes in this release.

## 0.3.0

No changes in this release.

## 0.2.0

### Patch Changes

- e8754f2: The documents say how to give i18next the type of the dictionaries, so that a misspelled key of \`t()\` doesn't compile.

## 0.1.3

No changes in this release.

## 0.1.2

### Patch Changes

- 6053083: The first release: i18next set up with the languages a product declares, the dictionaries of each namespace, and the hooks of react-i18next.
`,"../../../packages/method/CHANGELOG.md":"# @verstat/method\n\n## 0.4.0\n\nNo changes in this release.\n\n## 0.3.0\n\nNo changes in this release.\n\n## 0.2.0\n\n### Patch Changes\n\n- c8427a1: What the user approved — a look, a text, a plan — the agent carries out as approved, and speaks of a departure before it makes one.\n- a545ca2: A project may have packages of its own with a name under `@verstat/`: `verstat check` no longer takes them for packages of Verstat.\n- b1e20a0: `verstat check` warns of a path that leads out of the project to a file that is there only on this machine.\n\n## 0.1.3\n\n### Patch Changes\n\n- 9f19ba1: The installation reads the template of `AGENTS.md` at the tag `v<version>`, which a release now has instead of a tag for each package.\n\n## 0.1.2\n\n### Patch Changes\n\n- a81738d: The digest of the method no longer points to the map of the package and to the procedures to install and to update Verstat: the root map, the template and the check lead there.\n- d20aff6: The installation makes git ignore `node_modules/` before anything is installed: it creates `.gitignore` in a project without one, and checks the one a project has.\n- d20aff6: The installation asks for the name of the project, and whether to commit the installation as one commit.\n- d20aff6: The rule of documentation says that the text of the maps stays in English, while their descriptions come from the headers in the language of the documentation.\n\n## 0.1.1\n\n### Patch Changes\n\n- 20f187b: The project's own rules in `AGENTS.md` ask only for what the agent can't learn from Verstat or from the project's files: the language of the documentation, the package manager, the project's own commands and rules.\n- c408bd0: In a new project, the installation first asks the user, in one message, everything that needs their decision, and changes nothing before the answers.\n- cd2f1d9: The installation creates a git repository when there is none, asks the user for the author of commits, the license and the confirmation of each list of actions, and writes the project's part of `AGENTS.md` in the language of its documentation.\n- 9bf49ac: `verstat check` warns about a placeholder of the template, such as `<Project name>`, left in the project's `AGENTS.md`.\n\n## 0.1.0\n\n### Minor Changes\n\n- The agent's rules — verified claims, task scope, the work report, documents for the agent and the conversation for the user, documentation first, documentation kept like code, similar code nearby is not an argument, file edits with edit tools, decisions and consent — in short in `AGENTS.md`, which the project's `AGENTS.md` imports, and in full in `docs/rules/`.\n- The rules of documentation: a header with the type of every document, maps built from the headers, links, anchors and numbered items that resolve, domain cards, task directories that close and are deleted, marks of what is outdated.\n- The gate before every push: `verstat check`, then the project's `check`, `test` and `build` scripts and its own commands.\n- Templates: the project's `AGENTS.md` with its two lists of actions, `verstat.config.json`, the registry of item numbers, a document of every type, and a task directory.\n- The command `verstat`: `check` checks the documentation and how Verstat is connected to the project, `map` builds the maps of the documents, `gate` runs the gate; `docs/command.md` is its reference.\n- The procedures by which the agent installs Verstat in a project and updates it, following the upgrade note of every version in `docs/upgrades/`.\n","../../../packages/server/CHANGELOG.md":`# @verstat/server

## 0.4.0

### Patch Changes

- 5a3ac3a: The first release: the base of a server, which stores records in PostgreSQL and gives them through an API.
- Updated dependencies [ea47ced]
  - @verstat/values@0.4.0
  - @verstat/contract@0.4.0
`,"../../../packages/ui/CHANGELOG.md":`# @verstat/ui

## 0.4.0

### Minor Changes

- bf250c6: A choice gives a value of the type of its state and takes records of any type, a person's theme outlives a reload, and five components no longer get in the way of a whole screen.
- de5e4ec: A toast that tells what is done and undoes it, and a menu for a button, a right click and a row of a table.
- 3c082f3: An empty state that says what to do, a skeleton in the shape of what comes, and records that stay bright while they are read again.
- 2d5b04d: A new look: a product gives one color and gets a palette in both themes, panels lie on a tinted page, controls are bigger under a finger than under a mouse, and the font is Onest.

### Patch Changes

- 403f369: \`Button\` with \`asChild\` is drawn: it threw "Slot failed to slot onto its children".
- ae250e0: A document that says which component to take and how to put a screen together, and two rules of it for the agent of a project.
- ea47ced: The documents of the components say how each behaves and where its limits are, and no longer how it is made.
- 738fc61: A guide to moving people to a new version of an application without breaking what they do, with the code to copy.
- Updated dependencies [ea47ced]
  - @verstat/values@0.4.0
  - @verstat/i18n@0.4.0

## 0.3.0

### Patch Changes

- Updated dependencies [cdbd9be]
  - @verstat/values@0.3.0
  - @verstat/i18n@0.3.0

## 0.2.0

### Minor Changes

- d97faf4: Everything that is pressed answers at once, by one mechanism: a wave, a fill or a fill with a shrink, which a product chooses by \`configurePress\`; an element of its own gets it by \`pressable()\`; and a clickable \`Card\` can hold buttons.

### Patch Changes

- 5eaddd0: The caption of the calendar begins with a capital and keeps the rest small: «Листопад 2026 р.», not «Листопад 2026 Р.».
- 677d071: The cells of \`Table\` take the whole height of the row when the last column is pinned, and a click on selected text opens the row at once.
- 2d21be6: A press on a button, a link or a field in a cell of \`Table\` no longer opens the row.
- 9351a7c: A disabled picker of a date, a time or a duration can't be cleared or opened.
- 7620c8f: The header of the next group in \`VirtualList\` and \`Table\` is seen whole all its way up: it pushes the stuck headers out instead of going under them.
- 6b1c529: A product can show its own logo in \`Logo\` and in the side panel: \`configureBrand({ logo })\` takes a full picture and a compact one, each for the light theme and for the dark, of any format and proportions.
- cfadbf0: The pickers open by a press anywhere on the field, and from the keyboard.
- 0aafc6b: The fields of the time in the panel of \`DateTimeRangePicker\` show the whole time on a phone: "23:59", not "23:5".
- 750571a: An application with \`declaration: true\` compiles when it exports a type inferred from \`DateTimeRangeValue\`.
- 5d5d72a: A required field tells a screen reader that it is required.
- 2d52016: The text of a control can't be selected any more, by quick clicks, a drag or a held finger, and data still can.
- 58197d3: A new rule for the agent of a project: a form always has a way out without saving.
- fd8fcd3: The documents of the components say where a photo is cut and where a long text ends in an ellipsis.
- 6a1aae8: A window gives the focus back when it closes, and a bottom sheet tells of its end after its animation, not before it.
- 830d42b: A window pads its content below as much as at the sides, with buttons and without, and a word longer than the line breaks in the title of a window and in a question of \`useConfirm\`.
- Updated dependencies [e8754f2]
  - @verstat/i18n@0.2.0
  - @verstat/values@0.2.0

## 0.1.3

No changes in this release.

## 0.1.2

### Patch Changes

- 6053083: The first release: the React kit — the components of an interface, the shell of an application, the pickers of dates and times, a light and a dark theme of semantic tokens on Tailwind CSS 4, and its dictionary in Ukrainian, English and Russian.
- Updated dependencies [6053083]
  - @verstat/i18n@0.1.2
  - @verstat/values@0.1.2
`,"../../../packages/values/CHANGELOG.md":`# @verstat/values

## 0.4.0

### Patch Changes

- ea47ced: The document of the time zone of the device says when the gate holds its rule: only when the project's lint is in the gate.

## 0.3.0

### Minor Changes

- cdbd9be: Rename the enum of the codes of values, \`ValidationErrorCode\`, to \`ValueErrorCode\`.

## 0.2.0

No changes in this release.

## 0.1.3

No changes in this release.

## 0.1.2

### Patch Changes

- 6053083: The first release: dates and time, durations, money, phone numbers, colors, weights and the codes of countries, currencies and time zones, each with its zod schema and the functions that count and format it.
`});function f(e,t){let n=`## ${t}\n`,r=e.startsWith(n)?0:e.indexOf(`\n${n}`);if(r===-1)return;let i=e.slice(e.indexOf(n,r)+n.length),a=i.indexOf(`
## `);return a===-1?i:i.slice(0,a)}function p(e){return e.split(`
`).filter(e=>e.startsWith(`- `)).map(e=>e.slice(2).replace(/^[0-9a-f]{7,40}: /,``))}function m(e,t=d){return Object.entries(t).map(([e,t])=>({packageName:e.split(`/`).at(-2)??``,text:t})).sort((e,t)=>e.packageName.localeCompare(t.packageName)).flatMap(({packageName:t,text:n})=>{let r=f(n,e);return r===void 0?[]:[{packageName:t,items:p(r)}]})}var h=Object.keys({"../../../../../packages/api-client/docs/upgrades/0.2.0.md":0,"../../../../../packages/api-client/docs/upgrades/0.3.0.md":0,"../../../../../packages/api-client/docs/upgrades/0.4.0.md":0,"../../../../../packages/contract/docs/upgrades/0.2.0.md":0,"../../../../../packages/contract/docs/upgrades/0.3.0.md":0,"../../../../../packages/contract/docs/upgrades/0.4.0.md":0,"../../../../../packages/i18n/docs/upgrades/0.1.1.md":0,"../../../../../packages/i18n/docs/upgrades/0.1.2.md":0,"../../../../../packages/i18n/docs/upgrades/0.1.3.md":0,"../../../../../packages/i18n/docs/upgrades/0.2.0.md":0,"../../../../../packages/i18n/docs/upgrades/0.3.0.md":0,"../../../../../packages/i18n/docs/upgrades/0.4.0.md":0,"../../../../../packages/method/docs/upgrades/0.1.0.md":0,"../../../../../packages/method/docs/upgrades/0.1.1.md":0,"../../../../../packages/method/docs/upgrades/0.1.2.md":0,"../../../../../packages/method/docs/upgrades/0.1.3.md":0,"../../../../../packages/method/docs/upgrades/0.2.0.md":0,"../../../../../packages/method/docs/upgrades/0.3.0.md":0,"../../../../../packages/method/docs/upgrades/0.4.0.md":0,"../../../../../packages/server/docs/upgrades/0.3.0.md":0,"../../../../../packages/server/docs/upgrades/0.4.0.md":0,"../../../../../packages/ui/docs/upgrades/0.1.1.md":0,"../../../../../packages/ui/docs/upgrades/0.1.2.md":0,"../../../../../packages/ui/docs/upgrades/0.1.3.md":0,"../../../../../packages/ui/docs/upgrades/0.2.0.md":0,"../../../../../packages/ui/docs/upgrades/0.3.0.md":0,"../../../../../packages/ui/docs/upgrades/0.4.0.md":0,"../../../../../packages/values/docs/upgrades/0.1.1.md":0,"../../../../../packages/values/docs/upgrades/0.1.2.md":0,"../../../../../packages/values/docs/upgrades/0.1.3.md":0,"../../../../../packages/values/docs/upgrades/0.2.0.md":0,"../../../../../packages/values/docs/upgrades/0.3.0.md":0,"../../../../../packages/values/docs/upgrades/0.4.0.md":0});function g(e,t,n=h){let r=`packages/${e}/docs/upgrades/${t}.md`;return n.some(e=>e.endsWith(`/${r}`))?r:void 0}var _=n();function v(){let{t:n}=e(`verstatWhatsNew`),d=m(t),f={version:t};return(0,_.jsxs)(o,{title:n(`whatsNew.title`,f),lead:n(`whatsNew.lead`),children:[d.length===0&&(0,_.jsx)(a,{title:n(`whatsNew.none.title`),children:(0,_.jsx)(s,{text:n(`whatsNew.none.lead`,f)})}),d.map(e=>{let o=g(e.packageName,t);return(0,_.jsxs)(a,{title:n(`whatsNew.package`,{name:e.packageName}),children:[e.items.length>0?(0,_.jsx)(u,{items:e.items}):(0,_.jsx)(s,{text:n(`whatsNew.noItems`)}),o&&(0,_.jsx)(`p`,{className:`text-on-surface leading-relaxed`,children:(0,_.jsx)(c,{href:i(o),children:(0,_.jsx)(r,{text:n(`whatsNew.note`,{name:e.packageName,...f})})})})]},e.packageName)}),(0,_.jsxs)(a,{title:n(`whatsNew.update.title`),children:[(0,_.jsx)(s,{text:n(`whatsNew.update.lead`)}),(0,_.jsx)(`p`,{className:`text-on-surface leading-relaxed`,children:(0,_.jsx)(l,{to:`/method/install`,children:n(`whatsNew.update.more`)})})]})]})}export{v as default};