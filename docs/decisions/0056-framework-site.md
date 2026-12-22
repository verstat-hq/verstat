---
type: decision
description: The framework shows itself on a site of its own, outside any product — a front end without a backend on the shell of the kit, with the stands of the components as pages /kit/<module>/<component>, demos on data in memory and short texts on how a part is used, in English and Ukrainian, on the kit's neutral default and with no references of the server; the site moves into this repository right after the first release of the kit, with no wait for the check of translations, and with only what a project can install, since a page that describes a package the framework doesn't have yet — the collection, the entities with the live form, the server, the access and the model of the foundations — waits for that package, marked as moving later; until then an agent of the framework that changes a component with a stand or a checklist names in its report the stand that needs a change. Read before changing a component of the kit that has a stand or a checklist, adding a page to the site, or moving the site.
status: accepted
date: 2026-12-01
related: [docs/decisions/0002-repository-of-its-own.md, docs/decisions/0031-code-in-layers.md, docs/decisions/0039-languages.md, docs/decisions/0043-package-boundaries.md, docs/decisions/0045-design-system.md, docs/decisions/0051-palette-of-a-product.md, docs/decisions/0052-shell-and-switchers.md, docs/decisions/0054-table-and-virtual-list.md, docs/kit/README.md, docs/kit/stands.md]
---

# 0056. The framework's site: stands, demos and texts in an application of its own, which moves here after the first release of the kit

## Context

The components of the kit were first shown in a sandbox inside the front end of one product, chosen over Storybook with the design system ([0045](0045-design-system.md)): a workspace of its own in the shell of the product, open to any member of any tenant. While there was one product, that was convenient. By December 2026 it no longer was:

- **The framework served several products, and its showcase belonged to one of them** — to the one whose support the maintainer was ending.
- **The sandbox showed only the kit.** The stands of the larger parts were scattered: the table and the virtual list were checked on a page inside another product ([0054](0054-table-and-virtual-list.md)), the chart on a screen of a third, and the collection of the UI by model had no stand at all: it was seen only on the working screens of the products.
- **The documentation of the repository was written for whoever changes the framework:** decisions with their reasons and amendments, lists of requirements, guides for the agent. Whoever uses the framework needs something else: what there is, how it behaves, how to connect it.

On 2026-12-22 the question was where the site lives. The framework had a repository of its own by then ([0002](0002-repository-of-its-own.md)), and the kit had moved into it with its checklists of manual testing, each run on the stand of its component ([the kit, for its developers](../kit/README.md)). The site is still in the repository the framework came from, and builds the kit from the sources there. Besides the stands of the kit, it holds demos of code that hasn't moved and is still there ([0043](0043-package-boundaries.md)): the workspace of the collection stands on the UI by model, and the workspace of entities on the packages of screens and of the UI by model — its screens of a tenant on the first, the example of its live form on the second, while its pages of the data layer and of the preview describe them in text. Of the sixteen other pages of text, those of the overview, the foundations and the server, eleven describe packages that haven't moved either: the six pages about the server describe the package of the server, the four of the foundations on access and on the model describe the contract, tenancy and the check of permissions on the server and in the screens, and the page of the packages in the overview lays out the packages of that repository. The code that hasn't moved waits for more: the UI by model stands on the packages of screens and on the language of models, which is part of the contract, and the contract stays there with tenancy until the packages of the server and of the screens move ([0031](0031-code-in-layers.md)).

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
- One place for the stands, the demos and the explanations, which grows by tabs.
- One more application in the repository, and one more deployment.
- The texts of the site partly repeat what the documents of the repository already describe.

### The site moves here right after the first release of the kit, all but the pages of packages not yet here

- The stands come next to the kit as soon as it is released, and the site shows the kit of this repository.
- The pages that stand on packages not yet here, or describe them, stay behind, marked on the moved site as moving later.
- At the move, the shell of the site and its dictionaries have to be detached from those packages.

### The whole site waits for the packages of screens and of the UI by model

- The site moves once and whole, with all the demos it holds.
- Those packages wait for the contract and tenancy, so for long the stands would live apart from the kit, and the site would show the former kit of that repository, without the fixes made here.

### The stands of the kit move here now, and the rest of the site later

- The stands would be next to the kit at once.
- The site would be cut apart now, before the release of the kit, and moved in parts: needless work, in the maintainer's view.

### The screens of a tenant and the pages of text of the workspace of entities move with the site

- The moved site would show more of the framework at once.
- The screens of a tenant can't move without the package of screens they stand on, and the pages of text describe packages the framework doesn't have yet: a project would read of what it can't install.

### The site moves with the check of translations, a release later

- The site would be held by the check of translations from its first day here.
- The move, and the stands with it, would wait one release more.

### The other pages of packages not here yet move as they are

- The moved site keeps all its pages of text at once.
- A project would read of packages it can't install, with samples of code that import them.

### Each page is decided at the move

- A page is weighed as it is at the move.
- Until the move, what moves is unknown, and each page needs a decision of its own then.

## Decision

An application of its own, on the shell of the framework (the maintainer, 2026-12-01). It moves into this repository right after the first release of the kit, all but the pages of packages the framework doesn't have yet (the maintainer, 2026-12-22).

1. **An application of its own:** a front end without a backend, without sign-in and without tenants, built into static files, and public.
2. **What the site has, and what it doesn't.** It has the stands of the components, demos on data in memory, short texts, and references built from the code, such as the roles of the kit's palette in both themes. It doesn't carry the documentation of the framework: the decisions, the documents of the packages and the checklists of manual testing stay in the framework's repository. The rule of the texts of the site: the rules and the reasons live only in the documents of the framework, and a page of the site describes how a part is used, resting on a live example next to it. The document of a component is not shown on the site.
3. **Its languages are English, its default and its fallback, and Ukrainian:** the site is for developers, whatever the languages of the products. It declares them in `setupI18n`, as a product does ([0039](0039-languages.md)). All its text is in dictionaries. Until the move, the check of translations of the repository the framework came from judges the site as it judges the products there: the exception the sandbox had is gone. The move doesn't wait for a check of translations here (the maintainer, 2026-12-22): at the move, the keys of the site are compared once, in every language of the site, and as soon as the check of `@verstat/i18n` comes out, in the release after the first ([0040](0040-moving-values-and-i18n.md)), the site connects to it, its first user.
4. **Its navigation is the three levels of the shell** ([0046](0046-navigation.md), [0052](0052-shell-and-switchers.md)): a workspace is a large part of the framework, a module a topic in it, and a tab of a module a page. The address of a page is made of the three, `/<workspace>/<module>/<tab>`, such as `/kit/input/button`. The rules:
   - **no more than five modules in a workspace:** the bottom navigation of a phone shows five, and drops a sixth without a word;
   - **a new page is a tab of an existing module,** and a new module comes only while the workspace has fewer than five;
   - **a workspace appears with its first content:** the navigation has no item with nothing behind it.

   A test of the site fails on a sixth module in a workspace, on a module without a tab, and on a tab without its page or a page without its tab.
5. **A page is a file in the directory of its workspace and module;** its texts are in the namespace of its module, with its keys under its name.
6. **The site has no palette of its own:** it shows the framework on the kit's neutral default, as a product gets it before it brings its own palette ([0051](0051-palette-of-a-product.md)).
7. **No product keeps a sandbox of the kit.** The stand of a component is a page of the site, the stands of `Table` and `VirtualList` among them: stands of their own, with data of the volume they need, up to 20,000 rows, rather than switches of props ([0054](0054-table-and-virtual-list.md)).
8. **No references of the server** (the maintainer, 2026-12-02). Reference migrations and the tables of identity and of a tenant would show, on a public site, how the products in production sign in, and a reader couldn't take them anyway: the packages of the server aren't published, and their repository is closed. The site tells of the server in concepts, and of what the author of a product writes: no tables, columns or SQL, no contents of migrations, no names of cookies or headers, no lifetimes, parameters of hashing or limits.
9. **The site moves into this repository right after the first release of the kit, with what a project can install** (the maintainer, 2026-12-22): the stands of the kit; the overview — what Verstat is, how a product starts, and the page of the packages, which is rewritten at the move by what the framework has; the foundations of values, the dates and the money, and of i18n, the languages, whose sample registers the dictionary of the kit instead of that of the UI by model; and its shell, the code of the site around its pages. **A page that describes a package the framework doesn't have yet waits for that package** (the maintainer, 2026-12-22), marked on the moved site as moving later: a project would read of what it can't install. So these stay in the repository the framework came from:
   - **the workspace of the collection,** which stands on the UI by model;
   - **the workspace of entities:** the screens of a tenant, which stand on the package of screens and can't move without it; the pages of forms and of selects, with the live form, whose example stands on the UI by model; and the pages of the data layer and of the preview, which import no package of the framework, but describe packages it doesn't have yet;
   - **the workspace of the server,** whose six pages — external access, sessions, the tenant, migrations, the layers and the routes — describe the package of the server, two of them with samples of code that import it;
   - **two modules of the foundations:** access, whose pages describe the codes and the form of the errors of the contract, the roles of tenancy and the check of permissions on the server and in the screens; and the model, whose pages describe the language of models, part of the contract.

   Each workspace that waits is marked once, as a whole, and so is each of the two modules. Each waits for its packages and moves with them; the contract and tenancy come with the packages of the server and of the screens ([0031](0031-code-in-layers.md)). The move doesn't start before the first release of the kit.
10. **Until the site moves, its stands are there.** The stand of a component is its page, `/kit/<module>/<component>`, such as `/kit/choice/date-time-picker`, and each checklist of manual testing names the page of its stand ([the stands](../kit/stands.md)). An agent of the framework that changes a component with a stand or a checklist says in its report which stand needs a change, and the stand is changed where the site is.
11. **The deployment.** Until the move, the site is deployed as the products of its repository are, with no backend, no database and no backup. How it is deployed from this repository is decided at the move, and no address of a server goes into this repository, which is public ([0003](0003-github-organization-open-repository.md)).

Not chosen: a sandbox kept in a product; Storybook; the whole site waiting for the packages of screens and of the UI by model, with the stands apart from the kit for long and the site showing the former kit; the stands of the kit moved here now, with the rest of the site later; the screens of a tenant or the pages of text of the workspace of entities moved with the site at once; the move waiting for the check of translations, a release later; the other pages of packages not here yet moved as they are; and each page decided at the move.

## Consequences

- The framework has a place that depends on no product and needs no sign-in.
- The shell has a consumer that uses every level of its navigation, with several workspaces; the products had one or two.
- The texts of the stands are translated and checked: in the sandbox they were strings in the code, in a mix of two languages.
- A page of the site and a document of the framework may describe the same thing from two sides. They mustn't diverge, and nothing but attention checks them.
- The site is public: anyone can download its built code, and until the move the demos of packages that aren't published with it.
- The moved site is smaller than the one it leaves, and grows back as the packages move, each with the pages that wait for it.
- The site builds the packages from the sources of the repository it lives in, as the front ends there do, and the decision changes nothing in how the packages are packed and published. So until the move, a change of a component made here doesn't reach the site by itself: a component of the kit and its stand change in two repositories, and only the report of the agent links the two changes. A checklist is run on the stand once the stand shows the change.
- The move has work of its own: the shell of the site and its registration of dictionaries are detached from the packages of screens and of the UI by model; the code of the site that uses the package of a kernel, which the framework doesn't have ([0031](0031-code-in-layers.md)), goes over to `@verstat/values`, and what values doesn't give is decided then; the page of the packages is rewritten, and the sample of the page of languages takes the dictionary of the kit; the keys of the site are compared once, in every language of the site; and the code and its comments go into English, as everything here is.
- How a page is added to the site is described next to the site, and comes here with it.

## History

- 2026-12-01: made in the repository the framework came from. The stands of the kit left the sandbox inside the front end of a product for the site, and the stand of the table and the list left a page of another product. The rule of that repository that a component of the kit isn't finished without its page came to mean a page of the site, and the exception the table and the list had from it was lifted. The documentation that stayed off the site was that repository's, in Russian, with a README beside each component. Whether the site shows references of the server was left to be decided before they appeared.
- 2026-12-02: the maintainer decided that the site shows no references of the server.
- 2026-12-22: the maintainer decided, as the agent recommended, that the whole site stays in the repository the framework came from and moves here with the packages of screens and of the UI by model, since it holds their demos too and isn't to be cut in two by moving the stands of the kit first; until then, an agent of the framework that changes a component with a stand or a checklist names in its report the stand that needs a change.
- 2026-12-22: the same day the maintainer changed the time of the move: the site moves here right after the first release of the kit, all but the collection and the live form, which are marked as moving later. Splitting the site up now, before the release, would be needless work, and waiting for the packages would keep the stands apart from the kit for long. The rule of the report holds until the move. Moved to the framework with the kit: the documentation that stays off the site is now this repository's, in English — the decisions, the documents of the packages, where the document of a component takes the place of its README, and the checklists of manual testing in `docs/kit/manual-tests/`. What the record said of the code and the paths of the site, its address, the details of its deployment, and the order in which the site was filled is left out.
- 2026-12-22: the maintainer settled two points of the move, as the agent recommended. The live form left behind is the whole workspace of entities — the screens of a tenant, the pages of forms and of selects with the live form, and those of the data layer and of the preview — which waits whole for the packages of screens and of the UI by model, marked once on the moved site; until then the record left behind the live form alone, as standing on the data layer, and counted the pages of text with what moves. And the move doesn't wait for the check of translations: until then point 3 had the site judged by the check of translations of the repository it lives in, and this repository has none for an application before the release after the first.
- 2026-12-22: the maintainer decided, as the agent recommended, that a page of the site that describes a package the framework doesn't have yet waits for that package, marked as moving later, for the reason the workspace of entities waits. Besides the collection and the entities, the workspace of the server and the modules of access and of the model of the foundations wait; the page of the packages in the overview is rewritten at the move, and the sample of the page of languages takes the dictionary of the kit. Until then the record moved the pages about the server and all the foundations with the site.
