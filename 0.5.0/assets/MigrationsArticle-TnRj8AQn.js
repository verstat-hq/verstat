import{Cr as e,t,u as n,ur as r}from"./index-3IeczGmI.js";import{t as i}from"./ArticleLinks-CVsQhc9J.js";import{n as a,r as o,t as s}from"./Prose-D-ZCaox1.js";import{t as c}from"./CodeBlock-C9yvYZUT.js";import{t as l}from"./ExternalLink-B3RJ9Dcn.js";import{t as u}from"./ProseList-CGqcGxNW.js";import{t as d}from"./UnpublishedNote-DuWssJjR.js";var f=`-- apps/server/migrations/0001_services.sql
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
}`,m=e();function h(){let{t:e}=r(`serverMigrations`);return(0,m.jsxs)(o,{title:e(`migrations.title`),lead:e(`migrations.lead`),children:[(0,m.jsx)(d,{packageName:`server`}),(0,m.jsxs)(a,{title:e(`migrations.file.title`),children:[(0,m.jsx)(s,{text:e(`migrations.file.lead`)}),(0,m.jsx)(c,{code:f}),(0,m.jsx)(u,{items:[e(`migrations.file.order`),e(`migrations.file.transaction`),e(`migrations.file.frozen`)]})]}),(0,m.jsxs)(a,{title:e(`migrations.run.title`),children:[(0,m.jsx)(s,{text:e(`migrations.run.lead`)}),(0,m.jsx)(c,{code:p}),(0,m.jsx)(s,{text:e(`migrations.run.ledger`)})]}),(0,m.jsxs)(a,{title:e(`migrations.guard.title`),children:[(0,m.jsx)(s,{text:e(`migrations.guard.lead`)}),(0,m.jsx)(u,{items:[e(`migrations.guard.sql`),e(`migrations.guard.comments`),e(`migrations.guard.line`)]})]}),(0,m.jsxs)(a,{title:e(`migrations.twice.title`),children:[(0,m.jsx)(s,{text:e(`migrations.twice.lead`)}),(0,m.jsx)(s,{text:e(`migrations.twice.test`)})]}),(0,m.jsxs)(a,{title:e(`migrations.next.title`),children:[(0,m.jsx)(i,{links:[{to:`/server/layers`,label:e(`migrations.next.layers`)},{to:`/contract/model`,label:e(`migrations.next.model`)}]}),(0,m.jsxs)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:[(0,m.jsx)(`li`,{children:(0,m.jsx)(l,{href:n(`packages/server/docs/migrations.md`),children:(0,m.jsx)(t,{text:e(`migrations.next.document`)})})}),(0,m.jsx)(`li`,{children:(0,m.jsx)(l,{href:n(`packages/server/docs/testing.md`),children:(0,m.jsx)(t,{text:e(`migrations.next.testing`)})})})]})]})]})}export{h as default};