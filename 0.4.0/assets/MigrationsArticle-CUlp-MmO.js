import{Jn as e,sr as t,t as n,u as r}from"./index-C93s8gDQ.js";import{t as i}from"./ArticleLinks-CZRI73Zu.js";import{n as a,r as o,t as s}from"./Prose-CJG1QdO9.js";import{t as c}from"./CodeBlock-CMYVUnjV.js";import{t as l}from"./ExternalLink-PeqzBtR1.js";import{t as u}from"./ProseList-Dk_wBOIe.js";import{t as d}from"./UnpublishedNote-BDNwoicU.js";var f=`-- apps/server/migrations/0001_services.sql
CREATE TABLE services (
	id TEXT PRIMARY KEY,
	title TEXT NOT NULL,
	price NUMERIC(14, 2) NOT NULL,
	duration INTERVAL,
	created_at TIMESTAMPTZ(3) NOT NULL,
	updated_at TIMESTAMPTZ(3) NOT NULL
);`,p=`// apps/server/scripts/migrate.ts
import { fileURLToPath } from "node:url";
import { applyMigrations } from "@verstat/server/migrator";
import { Client } from "pg";

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
	const { applied, refreshed } = await applyMigrations(
		(sql, params) => client.query(sql, params),
		fileURLToPath(new URL("../migrations/", import.meta.url)),
	);
	for (const name of applied) console.log(\`applied \${name}\`);
	for (const name of refreshed) console.log(\`only the comments changed: \${name}\`);
} finally {
	await client.end();
}`,m=t();function h(){let{t}=e(`serverMigrations`);return(0,m.jsxs)(o,{title:t(`migrations.title`),lead:t(`migrations.lead`),children:[(0,m.jsx)(d,{packageName:`server`}),(0,m.jsxs)(a,{title:t(`migrations.file.title`),children:[(0,m.jsx)(s,{text:t(`migrations.file.lead`)}),(0,m.jsx)(c,{code:f}),(0,m.jsx)(u,{items:[t(`migrations.file.order`),t(`migrations.file.transaction`),t(`migrations.file.frozen`)]})]}),(0,m.jsxs)(a,{title:t(`migrations.run.title`),children:[(0,m.jsx)(s,{text:t(`migrations.run.lead`)}),(0,m.jsx)(c,{code:p}),(0,m.jsx)(s,{text:t(`migrations.run.ledger`)})]}),(0,m.jsxs)(a,{title:t(`migrations.guard.title`),children:[(0,m.jsx)(s,{text:t(`migrations.guard.lead`)}),(0,m.jsx)(u,{items:[t(`migrations.guard.sql`),t(`migrations.guard.comments`),t(`migrations.guard.line`)]})]}),(0,m.jsxs)(a,{title:t(`migrations.twice.title`),children:[(0,m.jsx)(s,{text:t(`migrations.twice.lead`)}),(0,m.jsx)(s,{text:t(`migrations.twice.test`)})]}),(0,m.jsxs)(a,{title:t(`migrations.next.title`),children:[(0,m.jsx)(i,{links:[{to:`/server/layers`,label:t(`migrations.next.layers`)},{to:`/contract/model`,label:t(`migrations.next.model`)}]}),(0,m.jsxs)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:[(0,m.jsx)(`li`,{children:(0,m.jsx)(l,{href:r(`packages/server/docs/migrations.md`),children:(0,m.jsx)(n,{text:t(`migrations.next.document`)})})}),(0,m.jsx)(`li`,{children:(0,m.jsx)(l,{href:r(`packages/server/docs/testing.md`),children:(0,m.jsx)(n,{text:t(`migrations.next.testing`)})})})]})]})]})}export{h as default};