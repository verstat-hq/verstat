import{Cr as e,t,u as n,ur as r}from"./index-3IeczGmI.js";import{t as i}from"./ArticleLinks-CVsQhc9J.js";import{n as a,r as o,t as s}from"./Prose-D-ZCaox1.js";import{t as c}from"./CodeBlock-C9yvYZUT.js";import{t as l}from"./ExternalLink-B3RJ9Dcn.js";import{t as u}from"./ProseList-CGqcGxNW.js";import{t as d}from"./UnpublishedNote-DuWssJjR.js";var f=e(),p=`<CollectionShell
	collection={collection}
	title={t("repairs")}
	primaryAction={{ label: t("newRepair"), onClick: collection.create.open }}
	empty={{ icon: Wrench, title: t("noRepairsYet"), description: t("noRepairsHint") }}
/>`,m=`configureApiClient({
	client,
	onError: (report) => {
		// the collection says it by itself, once and with "Try again"
		if (isCollectionRead(report)) return;
		showError(report);
	},
});`;function h(){let{t:e}=r(`collectionStates`);return(0,f.jsxs)(o,{title:e(`states.title`),lead:e(`states.lead`),children:[(0,f.jsx)(d,{packageName:`collection`}),(0,f.jsxs)(a,{title:e(`states.empty.title`),children:[(0,f.jsx)(u,{items:[e(`states.empty.narrowed`),e(`states.empty.asked`),e(`states.empty.none`)]}),(0,f.jsx)(c,{code:p})]}),(0,f.jsxs)(a,{title:e(`states.failed.title`),children:[(0,f.jsx)(u,{items:[e(`states.failed.first`),e(`states.failed.again`),e(`states.failed.forbidden`)]}),(0,f.jsx)(s,{text:e(`states.failed.once`)}),(0,f.jsx)(c,{code:m})]}),(0,f.jsx)(a,{title:e(`states.kept.title`),children:(0,f.jsx)(u,{items:[e(`states.kept.address`),e(`states.kept.screen`)]})}),(0,f.jsxs)(a,{title:e(`states.next.title`),children:[(0,f.jsx)(i,{links:[{to:`/collection/live`,label:e(`states.next.live`)},{to:`/collection/component`,label:e(`states.next.component`)},{to:`/api-client/errors`,label:e(`states.next.errors`)}]}),(0,f.jsx)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:(0,f.jsx)(`li`,{children:(0,f.jsx)(l,{href:n(`packages/collection/docs/screen.md`),children:(0,f.jsx)(t,{text:e(`states.next.document`)})})})})]})]})}export{h as default};