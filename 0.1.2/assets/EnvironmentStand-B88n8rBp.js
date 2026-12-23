import{On as e,Tn as t,_t as n,ft as r,gt as i,ht as a,i as o,lt as s,mt as c,on as l,pt as u,ut as d,wn as f}from"./index-K5cjVqDv.js";import{t as p}from"./CodeBlock-Bp-FTh8N.js";import{t as m}from"./ComponentShowcase-B9ElyP2q.js";import{t as h}from"./ExampleValue-CENUlKZ6.js";import{t as g}from"./ShowcasePanel-CcwNt17Z.js";import{t as _}from"./StandHeader-BI-X-jm7.js";import{t as v}from"./StandNotes-BWtkGEg-.js";import{t as y}from"./DocumentLink-xiIoP-ya.js";var b=e(f(),1),x=t(),S=`import {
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
const environment = detectEnvironmentState();`;function C({values:e}){return(0,x.jsx)(`div`,{className:`grid grid-cols-1 gap-2 sm:grid-cols-2`,children:e.map(([e,t])=>(0,x.jsx)(h,{name:e,value:t},e))})}function w(){let e=d(),t=s(),{viewport:n,device:r,capabilities:i,app:a}=e;return(0,x.jsx)(C,{values:[[`viewport.width`,n.width],[`viewport.height`,n.height],[`viewport.orientation`,n.orientation],[`device.type`,r.type],[`device.os`,r.os],[`device.isIPad`,r.isIPad],[`capabilities.hasTouch`,i.hasTouch],[`capabilities.pointer`,i.pointer],[`capabilities.canHover`,i.canHover],[`app.isStandalone`,a.isStandalone],[`useLayoutMode()`,t]]})}function T(){let{viewport:e}=d(),{width:t,height:o}=e,{userAgent:s,platform:l,maxTouchPoints:f}=navigator,m=n(t,o),h=u(s,t,f);return(0,x.jsxs)(`div`,{className:`space-y-4`,children:[(0,x.jsx)(C,{values:[[`navigator.userAgent`,s],[`navigator.platform`,l],[`navigator.maxTouchPoints`,f]]}),(0,x.jsx)(C,{values:[[`detectOrientation(${t}, ${o})`,m],[`detectIsIPad(navigator)`,a(navigator)],[`detectOS(userAgent, ${JSON.stringify(l)}, ${f})`,i(s,l,f)],[`detectDevice(userAgent, ${t}, ${f})`,h],[`calculateLayoutMode(${JSON.stringify(h)}, ${JSON.stringify(m)}, ${t})`,r(h,m,t)]]}),(0,x.jsxs)(`div`,{children:[(0,x.jsx)(`p`,{className:`mb-2 font-mono text-xs text-on-surface-variant`,children:`detectEnvironmentState(window)`}),(0,x.jsx)(p,{value:c(window),className:`max-h-80`})]})]})}function E(){let{t:e}=l(`kitFoundations`),t=d(),[n]=(0,b.useState)(()=>[{name:`deviceType`,type:`select`,label:`deviceType`,options:[`mobile`,`tablet`,`desktop`],defaultValue:t.device.type},{name:`orientation`,type:`select`,label:`orientation`,options:[`portrait`,`landscape`],defaultValue:t.viewport.orientation},{name:`width`,type:`number`,label:`width`,defaultValue:t.viewport.width}]);return(0,x.jsxs)(`div`,{className:`space-y-8`,children:[(0,x.jsxs)(`div`,{children:[(0,x.jsx)(_,{title:e(`environment.title`),lead:(0,x.jsx)(o,{text:e(`environment.lead`)})}),(0,x.jsx)(y,{document:`environment.md`})]}),(0,x.jsx)(g,{title:e(`environment.state.title`),lead:e(`environment.state.lead`),children:(0,x.jsx)(w,{})}),(0,x.jsx)(g,{title:e(`environment.detectors.title`),lead:e(`environment.detectors.lead`),children:(0,x.jsx)(T,{})}),(0,x.jsx)(m,{title:e(`environment.rule.title`),description:e(`environment.rule.description`),controls:n,renderPreview:e=>{let t=e.deviceType,n=e.orientation,i=Number(e.width);return(0,x.jsxs)(`div`,{className:`space-y-2 text-center`,children:[(0,x.jsx)(`p`,{className:`font-mono text-sm text-on-surface-variant`,children:`calculateLayoutMode(${JSON.stringify(t)}, ${JSON.stringify(n)}, ${i})`}),(0,x.jsx)(`p`,{className:`font-mono text-2xl font-semibold text-primary`,children:r(t,n,i)})]})},renderValue:e=>({layoutMode:r(e.deviceType,e.orientation,Number(e.width))})}),(0,x.jsx)(v,{title:e(`environment.usage.title`),lead:e(`environment.usage.lead`),notes:[e(`environment.notes.hooks`),e(`environment.notes.components`),e(`environment.notes.initialState`)],code:S}),(0,x.jsx)(v,{title:e(`environment.notes.title`),notes:[e(`environment.notes.rule`),e(`environment.notes.updates`)]})]})}export{E as default};