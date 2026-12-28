import{$t as e,Cr as t,Er as n,Qt as r,_t as i,en as a,gt as o,in as s,nn as c,rn as l,t as u,ur as d,xr as f}from"./index-3IeczGmI.js";import{t as p}from"./CodeBlock-C9yvYZUT.js";import{t as m}from"./ComponentShowcase-DRD1Iltr.js";import{t as h}from"./ExampleValue-B1joxBny.js";import{t as g}from"./ShowcasePanel-Cu8P8G-x.js";import{t as _}from"./StandHeader-DeRMsuwJ.js";import{t as v}from"./StandNotes-DU2etj93.js";import{t as y}from"./DocumentLink-Dj_pypdV.js";var b=n(f(),1),x=t(),S=`import {
  detectEnvironmentState,
  EnvironmentProvider,
  useEnvironment,
  useLayoutMode,
} from "@verstat/ui";

export function App() {
  return (
    <EnvironmentProvider>
      <MainLayout />
    </EnvironmentProvider>
  );
}

function MainLayout() {
  const layoutMode = useLayoutMode(); // "mobile" | "desktop"
  const { capabilities } = useEnvironment();

  return layoutMode === "mobile" ? <PhoneLayout /> : <WideLayout hover={capabilities.canHover} />;
}

// Without React, and on a server, where it takes a window of 1024 × 768 px: a desktop.
const environment = detectEnvironmentState();`;function C({values:e}){return(0,x.jsx)(`div`,{className:`grid grid-cols-1 gap-2 sm:grid-cols-2`,children:e.map(([e,t])=>(0,x.jsx)(h,{name:e,value:t},e))})}function w(){let e=i(),t=o(),{viewport:n,device:r,capabilities:a,app:s}=e;return(0,x.jsx)(C,{values:[[`viewport.width`,n.width],[`viewport.height`,n.height],[`viewport.orientation`,n.orientation],[`device.type`,r.type],[`device.os`,r.os],[`device.isIPad`,r.isIPad],[`capabilities.hasTouch`,a.hasTouch],[`capabilities.pointer`,a.pointer],[`capabilities.canHover`,a.canHover],[`app.isStandalone`,s.isStandalone],[`useLayoutMode()`,t]]})}function T(){let{viewport:t}=i(),{width:n,height:o}=t,{userAgent:u,platform:d,maxTouchPoints:f}=navigator,m=s(n,o),h=e(u,n,f);return(0,x.jsxs)(`div`,{className:`space-y-4`,children:[(0,x.jsx)(C,{values:[[`navigator.userAgent`,u],[`navigator.platform`,d],[`navigator.maxTouchPoints`,f]]}),(0,x.jsx)(C,{values:[[`detectOrientation(${n}, ${o})`,m],[`detectIsIPad(navigator)`,c(navigator)],[`detectOS(userAgent, ${JSON.stringify(d)}, ${f})`,l(u,d,f)],[`detectDevice(userAgent, ${n}, ${f})`,h],[`calculateLayoutMode(${JSON.stringify(h)}, ${JSON.stringify(m)}, ${n})`,r(h,m,n)]]}),(0,x.jsxs)(`div`,{children:[(0,x.jsx)(`p`,{className:`mb-2 font-mono text-xs text-on-surface-variant`,children:`detectEnvironmentState(window)`}),(0,x.jsx)(p,{value:a(window),className:`max-h-80`})]})]})}function E(){let{t:e}=d(`kitFoundations`),t=i(),[n]=(0,b.useState)(()=>[{name:`deviceType`,type:`select`,label:`deviceType`,options:[`mobile`,`tablet`,`desktop`],defaultValue:t.device.type},{name:`orientation`,type:`select`,label:`orientation`,options:[`portrait`,`landscape`],defaultValue:t.viewport.orientation},{name:`width`,type:`number`,label:`width`,defaultValue:t.viewport.width}]);return(0,x.jsxs)(`div`,{className:`space-y-8`,children:[(0,x.jsxs)(`div`,{children:[(0,x.jsx)(_,{title:e(`environment.title`),lead:(0,x.jsx)(u,{text:e(`environment.lead`)})}),(0,x.jsx)(y,{document:`environment.md`})]}),(0,x.jsx)(g,{title:e(`environment.state.title`),lead:e(`environment.state.lead`),children:(0,x.jsx)(w,{})}),(0,x.jsx)(g,{title:e(`environment.detectors.title`),lead:e(`environment.detectors.lead`),children:(0,x.jsx)(T,{})}),(0,x.jsx)(m,{title:e(`environment.rule.title`),description:e(`environment.rule.description`),controls:n,renderPreview:e=>{let t=e.deviceType,n=e.orientation,i=Number(e.width);return(0,x.jsxs)(`div`,{className:`space-y-2 text-center`,children:[(0,x.jsx)(`p`,{className:`font-mono text-sm text-on-surface-variant`,children:`calculateLayoutMode(${JSON.stringify(t)}, ${JSON.stringify(n)}, ${i})`}),(0,x.jsx)(`p`,{className:`font-mono text-2xl font-semibold text-primary`,children:r(t,n,i)})]})},renderValue:e=>({layoutMode:r(e.deviceType,e.orientation,Number(e.width))})}),(0,x.jsx)(v,{title:e(`environment.usage.title`),lead:e(`environment.usage.lead`),notes:[e(`environment.notes.hooks`),e(`environment.notes.components`),e(`environment.notes.initialState`)],code:S}),(0,x.jsx)(v,{title:e(`environment.notes.title`),notes:[e(`environment.notes.rule`),e(`environment.notes.updates`)]})]})}export{E as default};