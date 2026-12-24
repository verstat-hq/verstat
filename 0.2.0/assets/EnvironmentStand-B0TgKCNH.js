import{In as e,Mn as t,Nn as n,_t as r,dt as i,ft as a,gt as o,ht as s,i as c,mn as l,mt as u,vt as d,yt as f}from"./index-DNhkuvmf.js";import{t as p}from"./CodeBlock-C3hgx_1Z.js";import{t as m}from"./ComponentShowcase-iQROsSXv.js";import{t as h}from"./ExampleValue--R57Q8rv.js";import{t as g}from"./ShowcasePanel-DtY575cp.js";import{t as _}from"./StandHeader-C2E_Cjrf.js";import{t as v}from"./StandNotes-vQiCaHPH.js";import{t as y}from"./DocumentLink-BToXwgRV.js";var b=e(t(),1),x=n(),S=`import {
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
const environment = detectEnvironmentState();`;function C({values:e}){return(0,x.jsx)(`div`,{className:`grid grid-cols-1 gap-2 sm:grid-cols-2`,children:e.map(([e,t])=>(0,x.jsx)(h,{name:e,value:t},e))})}function w(){let e=a(),t=i(),{viewport:n,device:r,capabilities:o,app:s}=e;return(0,x.jsx)(C,{values:[[`viewport.width`,n.width],[`viewport.height`,n.height],[`viewport.orientation`,n.orientation],[`device.type`,r.type],[`device.os`,r.os],[`device.isIPad`,r.isIPad],[`capabilities.hasTouch`,o.hasTouch],[`capabilities.pointer`,o.pointer],[`capabilities.canHover`,o.canHover],[`app.isStandalone`,s.isStandalone],[`useLayoutMode()`,t]]})}function T(){let{viewport:e}=a(),{width:t,height:n}=e,{userAgent:i,platform:c,maxTouchPoints:l}=navigator,m=f(t,n),h=s(i,t,l);return(0,x.jsxs)(`div`,{className:`space-y-4`,children:[(0,x.jsx)(C,{values:[[`navigator.userAgent`,i],[`navigator.platform`,c],[`navigator.maxTouchPoints`,l]]}),(0,x.jsx)(C,{values:[[`detectOrientation(${t}, ${n})`,m],[`detectIsIPad(navigator)`,r(navigator)],[`detectOS(userAgent, ${JSON.stringify(c)}, ${l})`,d(i,c,l)],[`detectDevice(userAgent, ${t}, ${l})`,h],[`calculateLayoutMode(${JSON.stringify(h)}, ${JSON.stringify(m)}, ${t})`,u(h,m,t)]]}),(0,x.jsxs)(`div`,{children:[(0,x.jsx)(`p`,{className:`mb-2 font-mono text-xs text-on-surface-variant`,children:`detectEnvironmentState(window)`}),(0,x.jsx)(p,{value:o(window),className:`max-h-80`})]})]})}function E(){let{t:e}=l(`kitFoundations`),t=a(),[n]=(0,b.useState)(()=>[{name:`deviceType`,type:`select`,label:`deviceType`,options:[`mobile`,`tablet`,`desktop`],defaultValue:t.device.type},{name:`orientation`,type:`select`,label:`orientation`,options:[`portrait`,`landscape`],defaultValue:t.viewport.orientation},{name:`width`,type:`number`,label:`width`,defaultValue:t.viewport.width}]);return(0,x.jsxs)(`div`,{className:`space-y-8`,children:[(0,x.jsxs)(`div`,{children:[(0,x.jsx)(_,{title:e(`environment.title`),lead:(0,x.jsx)(c,{text:e(`environment.lead`)})}),(0,x.jsx)(y,{document:`environment.md`})]}),(0,x.jsx)(g,{title:e(`environment.state.title`),lead:e(`environment.state.lead`),children:(0,x.jsx)(w,{})}),(0,x.jsx)(g,{title:e(`environment.detectors.title`),lead:e(`environment.detectors.lead`),children:(0,x.jsx)(T,{})}),(0,x.jsx)(m,{title:e(`environment.rule.title`),description:e(`environment.rule.description`),controls:n,renderPreview:e=>{let t=e.deviceType,n=e.orientation,r=Number(e.width);return(0,x.jsxs)(`div`,{className:`space-y-2 text-center`,children:[(0,x.jsx)(`p`,{className:`font-mono text-sm text-on-surface-variant`,children:`calculateLayoutMode(${JSON.stringify(t)}, ${JSON.stringify(n)}, ${r})`}),(0,x.jsx)(`p`,{className:`font-mono text-2xl font-semibold text-primary`,children:u(t,n,r)})]})},renderValue:e=>({layoutMode:u(e.deviceType,e.orientation,Number(e.width))})}),(0,x.jsx)(v,{title:e(`environment.usage.title`),lead:e(`environment.usage.lead`),notes:[e(`environment.notes.hooks`),e(`environment.notes.components`),e(`environment.notes.initialState`)],code:S}),(0,x.jsx)(v,{title:e(`environment.notes.title`),notes:[e(`environment.notes.rule`),e(`environment.notes.updates`)]})]})}export{E as default};