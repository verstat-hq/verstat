---
type: research
description: What the design systems of companies gave, as of 2026-12-24 — Carbon, Ant Design, Fiori, Cloudscape, PatternFly, Spectrum 2, Primer, Atlassian, Polaris, SLDS 2, GOV.UK — which of them the license lets one build on, how they fit a phone, their theming and density, and a table of the best reference for each pattern of a business application, from a data table to a destructive action. Read before designing a pattern of a screen, to open its best reference.
date: 2026-12-24
related: [docs/research/design-systems/README.md, docs/decisions/0045-design-system.md]
---

# The design systems of companies as a base and as a reference

A part of [the research into design systems](README.md) of 2026-12-24. An AI agent with web search and page fetching collected it and retold it in its own words; inferences of the agent stand apart from what the sources say, and gaps are named.

Versions and dates come from the npm registry, read 2026-12-24. Legal points are my reading of the texts, not legal advice. sap.com refuses automated reading (403), so Fiori guideline facts marked † come from search-index extracts of the page, not from the page itself.

## 1. Status, license: which ones can legally be a base

### Takeaway
Legally usable under a neutral MIT product: Ant Design, Primer, PatternFly, GOV.UK (MIT); Carbon, Cloudscape, UI5 Web Components, Spectrum 2 (Apache-2.0). Out as a base: Polaris, Atlassian, SLDS 2, Elastic EUI.

### Cited Findings

| System | Latest (date) | Code license | State |
|---|---|---|---|
| Carbon | [@carbon/react 1.123.0](https://www.npmjs.com/package/@carbon/react) (2026-12-16) | [Apache-2.0](https://github.com/carbon-design-system/carbon/blob/main/LICENSE) | v11 stable; **v12 in beta**: alpha.0 on 2026-09-29, beta.15 on 2026-12-22 |
| Ant Design | [antd 6.7.4](https://ant.design/changelog) (2026-12-14); 6.0.0 on 2025-11-21 | [MIT](https://github.com/ant-design/ant-design/blob/master/LICENSE) | Monthly minors; [pro-components 3.0.0](https://www.npmjs.com/package/@ant-design/pro-components) on 2026-12-15 |
| Fiori / UI5 | [UI5 Web Components for React 2.29.2](https://www.npmjs.com/package/@ui5/webcomponents-react) (2026-12-22); [SAPUI5 1.154](https://github.com/SAP-docs/sapui5/blob/main/docs/01_Whats-New/what-s-new-in-sapui5-1-154-56c2cf1.md) | [Apache-2.0](https://github.com/UI5/webcomponents/blob/main/LICENSE.txt) | Active |
| Cloudscape | [3.0.1442](https://www.npmjs.com/package/@cloudscape-design/components) (2026-12-23); 3.0.0 on 2022-07-18 | [Apache-2.0](https://github.com/cloudscape-design/components/blob/main/LICENSE) | Continuous releases, no major in 4 years |
| PatternFly | [6.7](https://www.patternfly.org/releases/release-highlights/) (October 2026); 6.0.0 on 2024-10-24 | [MIT](https://github.com/patternfly/patternfly/blob/main/LICENSE.txt) | Active |
| Spectrum 2 | [S2 1.9.0](https://react-spectrum.adobe.com/releases/) (2026-12-02); [1.0](https://react-spectrum.adobe.com/releases/v1-0-0) on 2025-12-16 | [Apache-2.0](https://github.com/adobe/react-spectrum/blob/main/LICENSE) | Stable, near-monthly minors; peer dependency is React 19 only |
| Primer | [@primer/react 38.50.0](https://www.npmjs.com/package/@primer/react) (2026-12-16) | [MIT](https://github.com/primer/react/blob/main/LICENSE) | Active |
| Atlassian | [@atlaskit/tokens 20.17.0](https://www.npmjs.com/package/@atlaskit/tokens) (2026-12-17) | Packages Apache-2.0, **design restricted** | Active, frequent majors |
| Polaris | [@shopify/polaris 13.9.5](https://www.npmjs.com/package/@shopify/polaris) (2025-03-26) | **Restricted** | React deprecated |
| SLDS 2 | [2.264.2](https://www.npmjs.com/package/@salesforce-ux/design-system-2) (2026-09-10) | **Salesforce Terms of Use** | CSS package |
| GOV.UK | [govuk-frontend 6.6.0](https://www.npmjs.com/package/govuk-frontend) (2026-10-15) | MIT | Active |

- **Carbon v12** promises a new visual expression, more motion, ready layout blocks, agent skills, industry-standard token names, so that open-source users can theme it, and the internal Carbon for Products library (21 components, 24 complex patterns) opened to the public — [Carbon Next, updated 2026-08-12](https://www.carbondesignsystem.com/carbon-next). It drops React 16/17 and deprecates 18 — [Deprecations](https://www.carbondesignsystem.com/deprecations).
- **Polaris**: the README says the repository is archived and has no maintenance, and sends people to web components (released 2025-10-01) — [README](https://github.com/Shopify/polaris). The license limits use to apps that integrate with Shopify; stand-alone apps must look different from Shopify, as Shopify alone decides — [LICENSE](https://github.com/Shopify/polaris/blob/main/LICENSE.md).
- **Atlassian**: the design system license (updated 2025-03-13) covers only add-ons that work with Atlassian products, and forbids derivative works and transfer to third parties — [License](https://atlassian.design/license). The npm packages checked (button, tokens, icon) declare Apache-2.0, and the license page says open-source terms may give extra rights to the code.
- **SLDS**: the SLDS 1 repository is archived, last push 2026-06-02 — [GitHub](https://github.com/salesforce-ux/design-system) (its code is BSD-3-Clause). The SLDS 2 package's LICENSE.txt does allow derivatives and redistribution, but its terms must travel with every copy and the user must indemnify Salesforce — [npm package](https://www.npmjs.com/package/@salesforce-ux/design-system-2).
- **Elastic EUI**: SSPL / Elastic License 2.0 by default — [LICENSE](https://github.com/elastic/eui/blob/main/LICENSE.txt).
- **Uber Base Web**: MIT, but its maintainers say they limit their work on it — [README](https://github.com/uber/baseweb).
- **GOV.UK**: guidance is under the Open Government License; the GDS Transport font is not for other domains — [Typeface](https://design-system.service.gov.uk/styles/typeface/).

### Inferences
- Apache-2.0 code can be a dependency of, or adapted in, an MIT project if its notices are kept; those files stay Apache-2.0. MIT sources are simpler to copy from.
- Reading Atlassian, Polaris or SLDS for ideas is a different matter from copying text, tokens, icons or components. The second should be avoided.
- Choosing Carbon today means choosing v12, not v11: look and token names are about to change.

### Gaps
- No published date for the final Carbon v12.
- Whether Atlassian's visual refresh is complete: the results only say "in progress", undated.
- Terms for the brand fonts (Adobe Clean, SAP 72) and for the text of the Fiori guidelines were not verified.

## 2. Fit for phones

### Takeaway
None of these gives one component set that is good both at dense desktop work and at one-handed phone use. Fiori has the most complete written model of adaptation; Ant Design splits into two libraries; Primer has the most usable single idea (one dialog, bottom sheet when narrow). Bottom navigation has to come from elsewhere.

### Cited Findings
- **No bottom sheet or bottom navigation**: a text search for "bottom sheet", "bottom nav", "tab bar" and "tray" found nothing in the machine-readable indexes of [Carbon](https://www.carbondesignsystem.com/llms.txt), [Cloudscape](https://cloudscape.design/llms.txt), [Spectrum 2](https://react-spectrum.adobe.com/llms.txt) and [Ant Design](https://ant.design/llms.txt), nor in Atlassian's full [component document](https://atlassian.design/llms-components.txt).
- **Fiori / UI5**
  - Touch devices get "cozy" density (44 px touch area), mouse and keyboard get "compact" (32 px), set once for the whole app; the launchpad forces cozy on phones and tablets † — [Content density](https://www.sap.com/design-system/fiori-design-web/v1-136/foundations/visual/cozy-compact).
  - Tables hide less important columns or move them into a "pop-in" area under the row — [SAPUI5 docs](https://github.com/SAP-docs/sapui5/blob/main/docs/10_More_About_Controls/configuring-responsive-behavior-of-a-table-38855e0.md).
  - The list-detail layout shows up to three columns on desktop, two on tablet, one on phone † — [Flexible column layout](https://www.sap.com/design-system/fiori-design-web/v1-108/page-types/page-layouts/flexible-column-layout).
  - In the React-usable set, a responsive popover becomes a dialog on a phone — [source](https://github.com/UI5/webcomponents/blob/main/packages/main/src/ResponsivePopover.ts).
- **Ant Design**: its FAQ says `antd` isn't optimized for mobile and points to Ant Design Mobile — [FAQ](https://ant.design/docs/react/faq). That is a separate library ([5.43.0](https://www.npmjs.com/package/antd-mobile), 2026-09-14; major 5 since 2022) with [bottom popup](https://mobile.ant.design/components/popup/) and [tab bar](https://mobile.ant.design/components/tab-bar/). It ships **no Ukrainian locale**, while `antd` does — [antd-mobile locales](https://github.com/ant-design/ant-design-mobile/tree/master/src/locales), [antd uk_UA](https://github.com/ant-design/ant-design/blob/master/components/locale/uk_UA.ts).
- **Spectrum 2**: sizes grow by 1.25 on touch devices — [source](https://github.com/adobe/react-spectrum/blob/main/packages/@react-spectrum/s2/src/page.macro.ts). Popovers do not become sheets on phones yet: a comment in the code says so, until the library has trays — [Popover.tsx](https://github.com/adobe/react-spectrum/blob/main/packages/@react-spectrum/s2/src/Popover.tsx).
- **Primer**: `position={{narrow: 'bottom', regular: 'center'}}` turns a dialog into a bottom sheet — [Dialog](https://primer.style/product/components/dialog/). Minimum target is 24 px, 44 px (AAA) is the aim; it warns that `coarse`/`fine` pointer queries are unreliable — [Responsive](https://primer.style/product/getting-started/foundations/responsive/).
- **PatternFly**: table cells carry labels for the mobile view — [Table](https://www.patternfly.org/components/table/); list-detail shows one pane at a time on mobile — [Primary-detail](https://www.patternfly.org/patterns/primary-detail/design-guidelines/); 6.7 added touch support to drag and drop — [Highlights](https://www.patternfly.org/releases/release-highlights/).
- **Cloudscape**: asks for a review at 320 px and forbids cutting functions on small screens — [Responsive design](https://cloudscape.design/foundation/core-principles/responsive-design/); the detail panel always moves to the bottom on mobile — [App layout](https://cloudscape.design/components/app-layout/).
- **Carbon**: in the data-table guidelines the only mobile rule found is that row menus stay visible without hover; the dialog guidelines gave no phone layout — [Data table](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines), [Dialogs](https://www.carbondesignsystem.com/building-blocks/core/patterns/dialogs).

### Inferences
- With Ant Design, one app for phone and desktop means two libraries, two APIs, two looks and a missing translation.
- Fiori's rules "density is set per app by input type" and "columns have an importance; the less important fold under the row" transfer to any implementation.
- Conflict to settle: Fiori keys density on the device's input, Primer says not to trust pointer detection. A user-visible density setting (as Cloudscape prescribes) covers both.

### Gaps
- Nothing was tested on a real phone; this is from documents and source code.
- The text search did not cover PatternFly, Primer and Fiori, which have no such index that I could read, so a bottom navigation there is not ruled out; I came across none.

## 3. Theming, density, brand neutrality, guidance for agents

### Takeaway
Ant Design and Carbon open the most to theming; PatternFly documents custom themes most clearly. Cloudscape allows limited changes; Spectrum 2 documents no brand theme at all.

### Cited Findings
- **Ant Design**: tokens, dark and compact algorithms — [Customize theme](https://ant.design/docs/react/customize-theme). Its own design.md says themed forms, tables and navigation should still be recognizable as Ant Design; base 14 px font, 32 px controls — [design.md](https://ant.design/design.md).
- **Carbon**: role-based tokens whose values a theme replaces — [Themes](https://www.carbondesignsystem.com/building-blocks/foundations/themes/overview); five table row heights, 24–64 px — [Data table](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines).
- **PatternFly**: two ready themes (Default, Red Hat's Project Felt), custom themes by overriding tokens, plus separate layers for light/dark and contrast — [Theming](https://www.patternfly.org/foundations-and-styles/theming/).
- **Cloudscape**: only colors, typeface and radii, only tokens marked themeable; no new tokens — [Theming](https://cloudscape.design/foundation/visual-foundation/theming/). Comfortable and compact density across all components — [Content density](https://cloudscape.design/foundation/visual-foundation/content-density/). No Ukrainian among built-in locales, but own messages can be supplied — [Internationalization](https://cloudscape.design/get-started/for-developers/internationalization/).
- **Spectrum 2**: the Provider sets color scheme and locale and loads Adobe's font from Typekit — [Provider](https://react-spectrum.adobe.com/Provider), [Fonts.tsx](https://github.com/adobe/react-spectrum/blob/main/packages/@react-spectrum/s2/src/Fonts.tsx). I found no documented brand override there or in [Styling](https://react-spectrum.adobe.com/styling). The docs build custom components from the unstyled React Aria Components.
- **For coding agents**
  - Ant Design: offline CLI with docs, tokens, lint, an MCP server and a skill — [For agents](https://ant.design/docs/react/for-agents).
  - Carbon: [MCP](https://www.carbondesignsystem.com/getting-started/carbon-mcp/overview) and Markdown pages.
  - Cloudscape: every guideline page as Markdown — [AI tools support](https://cloudscape.design/get-started/for-developers/ai-tools-support/).
  - MCP packages also exist for Primer, PatternFly, Spectrum, Atlassian and UI5 (UI5's is 0.1.2) — [npm](https://www.npmjs.com/package/@primer/mcp).

### Inferences
- Agent support is no longer a differentiator between systems. What differs is whether the *UX rules*, not only the API, are in Markdown: Cloudscape and Carbon lead here.
- How recognizable the origin stays (my judgement): Fiori, Spectrum 2 and Carbon high; Ant Design medium-high; Cloudscape medium; PatternFly Default lowest.

### Gaps
- UI5 theming for a non-SAP brand was not checked in depth.

## 4. Verdict: base or reference

### Takeaway
No candidate meets all four needs (phone and desktop, neutral brand, dark theme and density, permissive license). The set works better as a source of UX rules than as a base.

### Inferences
| System | As a base | As a reference |
|---|---|---|
| Ant Design 6 | Strongest ready-made option if phones are secondary | Page templates (list, form, workbench) |
| PatternFly 6 | Best legal and brand fit; desktop-first | List-detail, dashboards, filters on mobile |
| Carbon | Wait for v12 | Dialogs, forms, notifications, hidden vs disabled |
| Cloudscape | Limited theming | **Best overall for business patterns**, with explicit decision criteria |
| Fiori / UI5 | Strong SAP look; web components under a React wrapper | **Best for phone/desktop adaptation** and density |
| Spectrum 2 | No: Adobe's brand, React 19 only | Table interaction; its unstyled layer (React Aria) is the reusable part |
| Primer | No: made for GitHub; data table still experimental | Saving, responsive dialogs, degraded states |
| Atlassian | No (license) | Content and message writing |
| Polaris, SLDS 2, EUI | No (license) | Low value now |
| GOV.UK | No (public-service look) | **Best for form errors** |

## 5. Pattern → best references

### Takeaway
Cloudscape leads in most rows because it states *when to choose which variant*.

### Cited Findings
All pages below answered on 2026-12-24, except † (index only). I read the pages marked ✓ at least in part; the other choices rest on the page's description.

| Pattern | First | Second |
|---|---|---|
| Data table | [Cloudscape: table view](https://cloudscape.design/patterns/resource-management/view/table-view/) ✓ | [Carbon: data table](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines) ✓; phone: [SAPUI5 pop-in](https://github.com/SAP-docs/sapui5/blob/main/docs/10_More_About_Controls/configuring-responsive-behavior-of-a-table-38855e0.md) ✓ |
| Grouped rows, inline edit | [Grouped resources](https://cloudscape.design/patterns/resource-management/view/table-with-grouped-resources/index.html.md) | [Inline edit](https://cloudscape.design/patterns/resource-management/edit/inline-edit/index.html.md) |
| Filtering | [Cloudscape: criteria for three filter types](https://cloudscape.design/patterns/general/filter-patterns/) ✓ | [PatternFly: filters, with mobile](https://www.patternfly.org/patterns/filters/design-guidelines/) ✓ |
| Forms | [Carbon: forms](https://www.carbondesignsystem.com/building-blocks/core/patterns/forms) ✓ | [Ant Design: form page](https://ant.design/docs/spec/research-form) ✓ |
| Validation | [GOV.UK: validation errors](https://design-system.service.gov.uk/patterns/validation/) ✓ and [error summary](https://design-system.service.gov.uk/components/error-summary/) ✓ | [Cloudscape: validation](https://cloudscape.design/patterns/general/errors/validation/) |
| Saving, unsaved changes | [Primer: saving](https://primer.style/product/ui-patterns/saving/) ✓ | [Cloudscape: unsaved changes](https://cloudscape.design/patterns/general/unsaved-changes/) |
| Dialog vs page | [Carbon: dialogs](https://www.carbondesignsystem.com/building-blocks/core/patterns/dialogs) ✓ | [Atlassian: modal usage](https://atlassian.design/components/modal-dialog/usage) ✓ |
| List-detail | [PatternFly: primary-detail](https://www.patternfly.org/patterns/primary-detail/design-guidelines/) ✓ | [Cloudscape: split view](https://cloudscape.design/patterns/resource-management/view/split-view/) |
| Empty states | [Cloudscape](https://cloudscape.design/patterns/general/empty-states/) | [Carbon](https://www.carbondesignsystem.com/building-blocks/core/patterns/empty-states) |
| Notifications, feedback | [Carbon: notifications](https://www.carbondesignsystem.com/building-blocks/core/patterns/notifications) | [Cloudscape: feedback mechanisms](https://cloudscape.design/patterns/general/user-feedback/) |
| Navigation shell | [Cloudscape: app layout](https://cloudscape.design/components/app-layout/) ✓ | [PatternFly: navigation](https://www.patternfly.org/components/navigation/design-guidelines/); phone: [antd-mobile tab bar](https://mobile.ant.design/components/tab-bar/) |
| Dashboards | [Cloudscape: configurable dashboard](https://cloudscape.design/patterns/general/service-dashboard/configurable-dashboard/) | [PatternFly: dashboard](https://www.patternfly.org/patterns/dashboard/design-guidelines/) |
| Density | [Fiori: cozy and compact](https://www.sap.com/design-system/fiori-design-web/v1-136/foundations/visual/cozy-compact) † | [Cloudscape: density settings](https://cloudscape.design/patterns/general/density-settings/) ✓ |
| Date and time | [Cloudscape: timestamps](https://cloudscape.design/patterns/general/timestamps/) | [Atlassian: date and time](https://atlassian.design/foundations/content/date-time) |
| Content, writing | [Atlassian: designing messages](https://atlassian.design/foundations/content/designing-messages/) | [PatternFly: content design](https://www.patternfly.org/content-design/overview/) |
| Permissions | [Carbon: hidden vs disabled](https://www.carbondesignsystem.com/building-blocks/core/patterns/disabled-states) ✓ | [Cloudscape: disabled and read-only, with the reason stated](https://cloudscape.design/patterns/general/disabled-and-read-only-states/) ✓ |
| Destructive actions | [Cloudscape: three levels of delete friction](https://cloudscape.design/patterns/resource-management/delete/) ✓ | [Fiori: delete objects](https://www.sap.com/design-system/fiori-design-web/v1-136/foundations/best-practices/global-patterns/object-handling/delete-objects) † |

### Gaps
- Calendars and scheduling: I did not look for a dedicated pattern page.
- Polaris' old pattern guidance: the archive address in its README now opens a Storybook, and the one patterns path I tried returned 404.
- Atlassian's old patterns page now redirects to AI ("Rovo") UI guidance.
