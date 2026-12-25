---
type: decision
description: The framework shows itself on a site of its own, outside any product — a front end without a backend on the shell of the kit, with the stands of the components, demos on data in memory and short texts on how a part is used, in English and Ukrainian, on the kit's neutral default; each release has a site of its own, which the framework publishes itself on GitHub Pages, built from its tag at an address of its own and never changed after it, the root opens the latest release, and a switcher at the top leads to the others; the first site is that of the nearest release, the whole kit, values, i18n and the method, with all that release gives and nothing of the releases to come, made in this repository before its tag, where a component of the kit and its stand change in one commit. Read before changing a component of the kit that has a stand or a checklist, adding a page to the site, or building or deploying it.
status: accepted
date: 2026-12-01
related: [docs/decisions/0002-repository-of-its-own.md, docs/decisions/0006-versions-and-releases.md, docs/decisions/0024-git.md, docs/git.md, docs/decisions/0031-code-in-layers.md, docs/decisions/0039-languages.md, docs/decisions/0040-moving-values-and-i18n.md, docs/decisions/0043-package-boundaries.md, docs/decisions/0045-design-system.md, docs/decisions/0046-navigation.md, docs/decisions/0051-palette-of-a-product.md, docs/decisions/0052-shell-and-switchers.md, docs/decisions/0054-table-and-virtual-list.md, docs/decisions/0073-test-project-on-the-kit.md, docs/kit/README.md, docs/kit/stands.md, docs/releasing.md]
---

# 0056. The framework's site: stands, demos and texts in an application of its own, with a site for each release

## Context

The components of the kit were first shown in a sandbox inside the front end of one product, chosen over Storybook with the design system ([0045](0045-design-system.md)): a workspace of its own in the shell of the product, open to any member of any tenant. While there was one product, that was convenient. By December 2026 it no longer was:

- **The framework served several products, and its showcase belonged to one of them** — to the one whose support the maintainer was ending.
- **The sandbox showed only the kit.** The stands of the larger parts were scattered: the table and the virtual list were checked on a page inside another product ([0054](0054-table-and-virtual-list.md)), the chart on a screen of a third, and the collection of the UI by model had no stand at all: it was seen only on the working screens of the products.
- **The documentation of the repository was written for whoever changes the framework:** decisions with their reasons and amendments, lists of requirements, guides for the agent. Whoever uses the framework needs something else: what there is, how it behaves, how to connect it.

On 2026-12-22 the question was where the site lives. The framework had a repository of its own by then ([0002](0002-repository-of-its-own.md)), and the kit had moved into it with its checklists of manual testing, each run on the stand of its component ([the kit, for its developers](../kit/README.md)). The site is still in the repository the framework came from, and builds the kit from the sources there. Besides the stands of the kit, it holds demos of code that hasn't moved and is still there ([0043](0043-package-boundaries.md)): the workspace of the collection stands on the UI by model, and the workspace of entities on the packages of screens and of the UI by model — its screens of a tenant on the first, the example of its live form on the second, while its pages of the data layer and of the preview describe them in text. Of the sixteen other pages of text, those of the overview, the foundations and the server, eleven describe packages that haven't moved either: the six pages about the server describe the package of the server, the four of the foundations on access and on the model describe the contract, tenancy and the check of permissions on the server and in the screens, and the page of the packages in the overview lays out the packages of that repository. The code that hasn't moved waits for more: the UI by model stands on the packages of screens and on the language of models, which is part of the contract, and the contract stays there with tenancy until the packages of the server and of the screens move ([0031](0031-code-in-layers.md)).

The same day the maintainer took up the site as a whole. It was designed before the framework had its method, and much of the framework was reworked since, so its structure follows a framework that no longer is. A project installs one exact version of all the packages ([0006](0006-versions-and-releases.md)), while the site showed one state, whatever the version. And a site that shows only what a release gives needs nothing that comes later, so it can be made now, for the nearest release: the whole kit, values, i18n and the method. The two releases before it, 0.1.0 and 0.1.1, hold only the method.

## Options

### The sandbox stays in the product

- Nothing to build.
- The showcase of the framework disappears with the product it lives in.
- To see a component, a reader has to sign in to a product that isn't theirs and choose a tenant.
- The demos of the collection and of the server have nowhere to go.

### Storybook

- A ready tool, with an ecosystem of its own.
- Rejected with the design system already, and for the same reason: it shows the components outside the shell they live in, and the shell is part of the framework ([0045](0045-design-system.md)).
- A page that demonstrates a whole collection, and texts in two languages, don't fit into it.

### An application of its own, on the shell of the framework

- The site is built of the same packages and on the same `AppShell` as the products, and is an example itself.
- One place for the stands, the demos and the explanations.
- One more application in the repository, and its deployment.
- The texts of the site partly repeat what the documents of the repository already describe.

### One site, of the latest state

- One build, at one address.
- A project installs an exact version, and would read of what its version doesn't have yet, or no longer has.

### A site for each minor version

- Fewer builds than releases.
- While the version is 0.x, a new component comes in a patch, and a project installs an exact version ([0006](0006-versions-and-releases.md)): the site of a minor version would show what some of its patches don't have.

### A site for each release

- A project reads the site of the version it installed, and a build never changes after its release.
- A build and an address for each release, and a list of the versions kept outside every build, for the switcher.

### The old site moves here right after the first release of the kit, with marks on what waits

- The stands come next to the kit as soon as it is released.
- The site keeps the structure of a framework that no longer is, and is cut apart at the move: the pages of packages not in the release stay behind, marked as moving later.

### The whole old site waits for the packages of screens and of the UI by model

- The site moves once and whole, with all the demos it holds.
- Those packages wait for the contract and tenancy, so for long the stands would live apart from the kit, and the site would show the former kit of that repository, without the fixes made here.

### The stands of the kit move here now, and the rest of the old site later

- The stands would be next to the kit at once.
- The site would be cut apart now, before the release of the kit, and moved in parts: needless work, in the maintainer's view.

### The site is published by the script of deployment of the repository the framework came from

- The deployment stays as it is now.
- The framework's way of publishing its site would live outside the framework, in the repository of the products.

### A repository of deployment of its own

- One place for deploying the framework's site and the projects.
- Such a repository is rather about particular projects, in the maintainer's view, and whether it will exist at all isn't certain.

### The framework publishes its site itself

- The way of publishing lives in this repository, with the site, and a release of the framework needs nothing outside it to get its site.
- The way itself is one of the next three.

### The framework's CI puts the builds on a machine of the maintainer

- The domain of the maintainer from the start, and no built files in this repository.
- The address and the key of the machine in the secrets of a public repository, a user on the machine shut in the directory of the site, the domain and its certificate there. Old builds are kept as they are only by the script and the rights on the machine, with no history, and the site lives as long as the machine does.

### GitHub Pages, a directory for each version, in a branch of builds

- No machine and no secrets: the default token of a workflow writes the branch, and a workflow publishes it. Every build stays in the history of the branch, the address is GitHub's, and a domain of its own can come later, in the settings of Pages.
- A second long branch, of built files, which every clone fetches, about a megabyte a release by an estimate, and an exception in the rules of git.

### A static hosting of a third party

- A network of delivery, as on Pages.
- An account and a token of a third party in the secrets.

## Decision

An application of its own, on the shell of the framework (the maintainer, 2026-12-01), with a site for each release, which the framework publishes itself (the maintainer, 2026-12-22).

1. **An application of its own:** a front end without a backend, without sign-in and without tenants, built into static files, and public.
2. **What the site has, and what it doesn't.** It has the stands of the components, demos on data in memory, short texts, and references built from the code, such as the roles of the kit's palette in both themes; and beside its pages it holds the demo of the kit, an application of its own at `/<version>/demo/`, where the components work together ([0073](0073-test-project-on-the-kit.md)). It doesn't carry the documentation of the framework: the decisions, the documents of the packages and the checklists of manual testing stay in the framework's repository, and a stand links to the document of its component and to its checklist. The rule of the texts of the site: the rules and the reasons live only in the documents of the framework, and a page of the site describes how a part is used, resting on a live example next to it. The document of a component is not shown on the site.
3. **Its languages are English, its default and its fallback, and Ukrainian:** the site is for developers, whatever the languages of the products. It declares them in `setupI18n`, as a product does ([0039](0039-languages.md)). All its text is in dictionaries. When the site is assembled here, its keys are compared once, in every language of the site (the maintainer, 2026-12-22), and as soon as the check of `@verstat/i18n` comes out, in the release after the first ([0040](0040-moving-values-and-i18n.md)), the site connects to it, its first user.
4. **Its navigation is the levels of the shell** ([0046](0046-navigation.md), [0052](0052-shell-and-switchers.md)): the first workspace is the framework as a whole, and each of the others a package of the release; a module is a part of it; and only in the kit does a module have tabs, each a page. The address of a page is `/<version>/<workspace>/<module>`, and in the kit `/<version>/kit/<module>/<tab>`. The rules:
   - **three to five modules in a workspace** (the maintainer, 2026-12-22): the bottom navigation of a phone shows five, and a phone can't reach a sixth ([0046](0046-navigation.md)), and one or two buttons there look bare; a small package is split into modules without tabs, rather than given one module with tabs;
   - **tabs only in the kit:** a module of the kit is a group of its components, whose first tab is an overview, the grid of the group, and each component is a tab with its stand;
   - **a workspace appears with its first content:** the navigation has no item with nothing behind it;
   - **a package that waits for its first publication has its workspace in `next` alone,** with a note that it can't be installed yet: a release shows what it gives, and its site stays as it is for good.

   A test of the site fails on a workspace with fewer than three modules or more than five, on a tab outside the kit, on a module of the kit without tabs, and on a page without its item of the navigation or an item without its page.
5. **A page is a file in the directory of its workspace and module;** its texts are in the namespace of its module, with its keys under its name.
6. **The site has no palette of its own:** it shows the framework on the kit's neutral default, as a product gets it before it brings its own palette ([0051](0051-palette-of-a-product.md)).
7. **No product keeps a sandbox of the kit.** The stand of a component is a page of the site, the stands of `Table` and `VirtualList` among them: stands of their own, with data of the volume they need, up to 20,000 rows, rather than switches of props ([0054](0054-table-and-virtual-list.md)).
8. **No references of the server** (the maintainer, 2026-12-02). Reference migrations and the tables of identity and of a tenant would show, on a public site, how the products in production sign in, and a reader couldn't take them anyway: the packages of the server aren't published, and their repository is closed. The site tells of the server in concepts, and of what the author of a product writes: no tables, columns or SQL, no contents of migrations, no names of cookies or headers, no lifetimes, parameters of hashing or limits.
9. **Each release has a site of its own** (the maintainer, 2026-12-22). It is built from the tag of the release and lives at an address of its own, `/<version>/`; after the release its build never changes. A release has its site, not a minor version: while the version is 0.x, a new component comes in a patch, and a project installs an exact version ([0006](0006-versions-and-releases.md)). The root address opens the latest release. Beside the releases, a build of `main` lives at `/next/` (the maintainer, 2026-12-22): for the development of the framework, where the checklists of the kit are run between releases, on a phone too; it is built from every push to `main`, marked at the top as not a release, and its commands of installation name the latest release. A switcher of versions stands at the top — on a wide screen in the slot at the top of the side panel, under the logo, and on a phone in its header, in the slot of its right part (the maintainer, 2026-12-22) — and lists the releases that have a site, and `next`. It reads the list from outside its build, so the site of an old release learns of the newer ones without being built again, and shows at the top that a newer release is out, with a link to the same page in it, or to its first page where it has no such page (the maintainer, 2026-12-22).
10. **The site knows its version.** Its first page names it, such as "Verstat 0.1.2"; the page of what's new shows the entries of the changelogs of that version; the commands of installation name that exact version; and a stand links to the document and the checklist of its component at the tag of the release.
11. **The first site is that of the nearest release** (the maintainer, 2026-12-22): the whole kit, values, i18n and the method, with everything that release gives and nothing of the releases to come. 0.1.0 and 0.1.1, which hold only the method, have no site. Its workspaces, from the prototype that the maintainer took as the basis:
    - **Verstat:** what Verstat is, starting a project, the packages, and what's new;
    - **the method:** how it works, its rules, its command, and installing and updating;
    - **values:** dates and time, money, and the other values;
    - **i18n:** languages, dictionaries, text in components, and the rules of text;
    - **the kit:** its foundations, with the tabs of colors, of shape and type, of the theme and the palette, of icons and of the environment; and its components in four groups — input, dates and time, display, and overlays and the shell.
12. **The old site is material.** Its stands of the kit and its texts, in the repository the framework came from, are moved under the new structure; what they say of packages not in a release stays there, and comes with the release that brings its package. No page is marked as moving later: each version shows only its own packages. A site is built from the tag of its release, so the site of the nearest release is made in this repository before that tag, before the first publication of the kit.
13. **The stands are here.** Since 2026-12-22 the stand of a component is its tab in a group of the kit on the site in this repository, `/kit/<group>/<component>`, such as `/kit/dates/date-time-picker`, and each checklist of manual testing names the page of its stand ([the stands](../kit/stands.md)). A component of the kit and its stand change in the same commit.
14. **The framework publishes its site itself** (the maintainer, 2026-12-22): the way the site is published lives in this repository, with the site, and the deployment of the products is decided apart. The way is GitHub Pages (the maintainer, 2026-12-22): the builds of the releases live in `site-builds`, a branch of this repository that holds only built files and to which the publishing only adds ([git](../git.md)); a workflow of the repository publishes that branch, with the build of `main`, on Pages, with no secrets. It runs after the release workflow has succeeded, on every push to `main`: the gate has passed by then, and a release has its tag, while a push of a tag by the token of a workflow starts no other. A release has a site when it has the tag `v<version>`, one for all packages since 0.1.3 ([0024](0024-git.md)); the site of 0.1.2 was built from the tag of the kit. How the publishing works: [the site](../../site/README.md#the-publishing). The address is the one GitHub Pages gives the repository, and a domain of its own comes later, in the settings of Pages, so no address of a server and no domain goes into this repository, which is public ([0003](0003-github-organization-open-repository.md)). A build doesn't know its address — its files refer to each other by relative paths, and it finds its root when it starts — so if the branch grows heavy, the builds move to a repository of their own without being built again.

Not chosen: a sandbox kept in a product; Storybook; one site, of the latest state; a site for each minor version; sites for 0.1.0 and 0.1.1, which hold only the method; the old site moved here right after the first release of the kit, with marks on what waits, as decided earlier the same day; the whole old site waiting for the packages of screens and of the UI by model; the stands of the kit moved here now, with the rest of the old site later; the site published by the script of deployment of the repository the framework came from; a repository of deployment of its own; the builds put on a machine of the maintainer by the framework's CI; and a static hosting of a third party.

## Consequences

- The framework has a place that depends on no product and needs no sign-in.
- The shell has a consumer that uses every level of its navigation, with several workspaces; the products had one or two.
- The texts of the stands are translated and checked: in the sandbox they were strings in the code, in a mix of two languages.
- A page of the site and a document of the framework may describe the same thing from two sides. They mustn't diverge, and nothing but attention checks them.
- The site is public: anyone can download its built code.
- A project reads the site of the exact version it installed, and the site of a release shows the code of that release, built from the sources at its tag.
- The builds accumulate, one for each release, and stay as they are; only the root, the list of versions and `next` change.
- The repository has a second long branch, `site-builds`, of built files only, which every clone fetches; if it grows heavy, the builds move to a repository of their own ([git](../git.md)).
- The kit has a place in the header of a phone, the slot of its right part, which any application may fill; the site fills it with the switcher of versions. It fills the other slots of the shell as any application does ([0046](0046-navigation.md)): the switcher of versions at the top of the side panel, and the switches of the theme and of the language at the bottom of the side panel and in the system menu.
- The first publication of the kit waits for its site, which is made before the tag.
- Making the site has work of its own: the material is moved under the new structure; the shell of the old site and its registration of dictionaries are detached from the packages of screens and of the UI by model; its code that uses the package of a kernel, which the framework doesn't have ([0031](0031-code-in-layers.md)), goes over to `@verstat/values`; the pages of the method, of values and of i18n, what's new and the switcher of versions are written anew; the keys are compared once, in every language of the site; and the code and its comments go into English, as everything here is.
- A component of the kit and its stand live in one repository, and change in one commit. A checklist is run on the stand once the stand shows the change.
- How a page is added to the site is described next to the site.

## History

- 2026-12-01: made in the repository the framework came from. The stands of the kit left the sandbox inside the front end of a product for the site, and the stand of the table and the list left a page of another product. The rule of that repository that a component of the kit isn't finished without its page came to mean a page of the site, and the exception the table and the list had from it was lifted. The documentation that stayed off the site was that repository's, in Russian, with a README beside each component. Whether the site shows references of the server was left to be decided before they appeared.
- 2026-12-02: the maintainer decided that the site shows no references of the server.
- 2026-12-22: the maintainer decided, as the agent recommended, that the whole site stays in the repository the framework came from and moves here with the packages of screens and of the UI by model, since it holds their demos too and isn't to be cut in two by moving the stands of the kit first; until then, an agent of the framework that changes a component with a stand or a checklist names in its report the stand that needs a change.
- 2026-12-22: the same day the maintainer changed the time of the move: the site moves here right after the first release of the kit, all but the collection and the live form, which are marked as moving later. Splitting the site up now, before the release, would be needless work, and waiting for the packages would keep the stands apart from the kit for long. The rule of the report holds until the move. Moved to the framework with the kit: the documentation that stays off the site is now this repository's, in English — the decisions, the documents of the packages, where the document of a component takes the place of its README, and the checklists of manual testing in `docs/kit/manual-tests/`. What the record said of the code and the paths of the site, its address, the details of its deployment, and the order in which the site was filled is left out.
- 2026-12-22: the maintainer settled two points of the move, as the agent recommended. The live form left behind is the whole workspace of entities — the screens of a tenant, the pages of forms and of selects with the live form, and those of the data layer and of the preview — which waits whole for the packages of screens and of the UI by model, marked once on the moved site; until then the record left behind the live form alone, as standing on the data layer, and counted the pages of text with what moves. And the move doesn't wait for the check of translations: until then point 3 had the site judged by the check of translations of the repository it lives in, and this repository has none for an application before the release after the first.
- 2026-12-22: the maintainer decided, as the agent recommended, that a page of the site that describes a package the framework doesn't have yet waits for that package, marked as moving later, for the reason the workspace of entities waits. Besides the collection and the entities, the workspace of the server and the modules of access and of the model of the foundations wait; the page of the packages in the overview is rewritten at the move, and the sample of the page of languages takes the dictionary of the kit. Until then the record moved the pages about the server and all the foundations with the site.
- 2026-12-22: the maintainer decided that each release has a site of its own, built from its tag and never changed after it, that the root opens the latest release and a switcher of versions leads to the others, and that the first site is that of the nearest release — the whole kit, values, i18n and the method — with everything that release gives and nothing of the releases to come, while 0.1.0 and 0.1.1 get none. The site was designed before the framework had its method, so its structure was made anew, from a prototype that the maintainer took as the basis, adding that a workspace has three to five modules, and a small package is split into modules without tabs. The agent recommended a site for each release rather than for each minor version, since a new component comes in a patch. The agent took the maintainer's words on planning the work so as consent to make the site here before the tag of its release, and told them so. This replaced the move of the old site right after the first release of the kit, with marks on the pages that wait: no page is marked any more, and the stands and the texts of the old site are the material of the new one. Until then the navigation had at most five modules in a workspace and a page as a tab of a module in every workspace.
- 2026-12-22: the maintainer decided that the framework publishes its site itself, by a way that lives in this repository, and that the deployment of the products is decided apart. Of the ways known until then, the script of deployment of the repository the framework came from and a repository of deployment of its own dropped out; the framework's CI remained, and GitHub Pages joined it. Until then the record left the way of deployment wholly open.
- 2026-12-22: the maintainer accepted the plan of the site and decided its open points, as the agent recommended: the site is published on GitHub Pages from a branch of builds, by a workflow and with no secrets, at the address GitHub gives it, with a domain of its own later; the build of `main` lives at `/next/`; the switcher of versions stands, on a phone, in the header, in a place the kit gets for it, as the prototype had it; and the site of an older release says at the top that a newer one is out. Until then the record left `next`, the switcher on a phone and the way of publishing open.
- 2026-12-22: the site was made here, with the stands of the kit moved from the old site under the new structure, so a component and its stand now change in one commit. Until then the stands were pages of the old site, and an agent that changed a component with a stand or a checklist named in its report the stand that needed a change.
- 2026-12-22: with the navigation of the kit made anew, its frame the kit's and what stands in it the application's ([0046](0046-navigation.md)), the place the kit got that day for the switcher of versions in the header of a phone became the slot of the right part of the header, open to any application, and the switches of the theme and of the language, which the shell drew until then, became the site's own, in the slots of the shell.
- 2026-12-23: specified, with the workflow that publishes the site: when it runs, and by which tag a release has a site. Until then point 14 said only that a workflow publishes the branch. The record doesn't say where the root leads while no release has a site: the workflow leads it to `next`, as the agent recommends, and the maintainer hasn't decided on it yet.
- 2026-12-23: changed by [0024](0024-git.md): from 0.1.3 on, a release has one tag for all packages, `v<version>`, and its site is built from it. Until then a release had a site when it had the tag of the kit, `@verstat/ui@<version>`. The site of 0.1.2, the only one built so, stays as it is, with its links to the old tags.
- 2026-12-25: specified by the agent, with the first package that came here before its publication, `@verstat/contract` ([0065](0065-moving-the-contract.md)): where its workspace is shown until then. Until then point 4 spoke only of the packages of a release.
- 2026-12-25: the maintainer decided that the demo of the kit stays and is kept up to date, and the agent made it a part of every build of the site ([0073](0073-test-project-on-the-kit.md)). Until then the site showed the components only alone, on their stands.
