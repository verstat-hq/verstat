import{Gt as e,Ht as t,Jn as n,Kt as r,Ut as i,Vt as a,ar as o,ct as s,lt as c,qt as l,sr as u,t as d,ur as f}from"./index-C93s8gDQ.js";import{t as p}from"./CodeBlock-CMYVUnjV.js";import{t as m}from"./ComponentShowcase-BReW2_A1.js";import{t as h}from"./ExampleValue-B9Dfg3Kx.js";import{t as g}from"./ShowcasePanel-BZ71kXzu.js";import{t as _}from"./StandHeader-DxX_ildr.js";import{t as v}from"./StandNotes-rodSmFv0.js";import{t as y}from"./DocumentLink-DvcR29y2.js";var b=f(o(),1),x=u(),S=`import {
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
const environment = detectEnvironmentState();`;function C({values:e}){return(0,x.jsx)(`div`,{className:`grid grid-cols-1 gap-2 sm:grid-cols-2`,children:e.map(([e,t])=>(0,x.jsx)(h,{name:e,value:t},e))})}function w(){let e=c(),t=s(),{viewport:n,device:r,capabilities:i,app:a}=e;return(0,x.jsx)(C,{values:[[`viewport.width`,n.width],[`viewport.height`,n.height],[`viewport.orientation`,n.orientation],[`device.type`,r.type],[`device.os`,r.os],[`device.isIPad`,r.isIPad],[`capabilities.hasTouch`,i.hasTouch],[`capabilities.pointer`,i.pointer],[`capabilities.canHover`,i.canHover],[`app.isStandalone`,a.isStandalone],[`useLayoutMode()`,t]]})}function T(){let{viewport:n}=c(),{width:o,height:s}=n,{userAgent:u,platform:d,maxTouchPoints:f}=navigator,m=l(o,s),h=t(u,o,f);return(0,x.jsxs)(`div`,{className:`space-y-4`,children:[(0,x.jsx)(C,{values:[[`navigator.userAgent`,u],[`navigator.platform`,d],[`navigator.maxTouchPoints`,f]]}),(0,x.jsx)(C,{values:[[`detectOrientation(${o}, ${s})`,m],[`detectIsIPad(navigator)`,e(navigator)],[`detectOS(userAgent, ${JSON.stringify(d)}, ${f})`,r(u,d,f)],[`detectDevice(userAgent, ${o}, ${f})`,h],[`calculateLayoutMode(${JSON.stringify(h)}, ${JSON.stringify(m)}, ${o})`,a(h,m,o)]]}),(0,x.jsxs)(`div`,{children:[(0,x.jsx)(`p`,{className:`mb-2 font-mono text-xs text-on-surface-variant`,children:`detectEnvironmentState(window)`}),(0,x.jsx)(p,{value:i(window),className:`max-h-80`})]})]})}function E(){let{t:e}=n(`kitFoundations`),t=c(),[r]=(0,b.useState)(()=>[{name:`deviceType`,type:`select`,label:`deviceType`,options:[`mobile`,`tablet`,`desktop`],defaultValue:t.device.type},{name:`orientation`,type:`select`,label:`orientation`,options:[`portrait`,`landscape`],defaultValue:t.viewport.orientation},{name:`width`,type:`number`,label:`width`,defaultValue:t.viewport.width}]);return(0,x.jsxs)(`div`,{className:`space-y-8`,children:[(0,x.jsxs)(`div`,{children:[(0,x.jsx)(_,{title:e(`environment.title`),lead:(0,x.jsx)(d,{text:e(`environment.lead`)})}),(0,x.jsx)(y,{document:`environment.md`})]}),(0,x.jsx)(g,{title:e(`environment.state.title`),lead:e(`environment.state.lead`),children:(0,x.jsx)(w,{})}),(0,x.jsx)(g,{title:e(`environment.detectors.title`),lead:e(`environment.detectors.lead`),children:(0,x.jsx)(T,{})}),(0,x.jsx)(m,{title:e(`environment.rule.title`),description:e(`environment.rule.description`),controls:r,renderPreview:e=>{let t=e.deviceType,n=e.orientation,r=Number(e.width);return(0,x.jsxs)(`div`,{className:`space-y-2 text-center`,children:[(0,x.jsx)(`p`,{className:`font-mono text-sm text-on-surface-variant`,children:`calculateLayoutMode(${JSON.stringify(t)}, ${JSON.stringify(n)}, ${r})`}),(0,x.jsx)(`p`,{className:`font-mono text-2xl font-semibold text-primary`,children:a(t,n,r)})]})},renderValue:e=>({layoutMode:a(e.deviceType,e.orientation,Number(e.width))})}),(0,x.jsx)(v,{title:e(`environment.usage.title`),lead:e(`environment.usage.lead`),notes:[e(`environment.notes.hooks`),e(`environment.notes.components`),e(`environment.notes.initialState`)],code:S}),(0,x.jsx)(v,{title:e(`environment.notes.title`),notes:[e(`environment.notes.rule`),e(`environment.notes.updates`)]})]})}export{E as default};