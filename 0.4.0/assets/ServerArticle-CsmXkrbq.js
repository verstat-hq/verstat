import{Jn as e,sr as t,t as n,u as r}from"./index-C93s8gDQ.js";import{t as i}from"./ArticleLinks-CZRI73Zu.js";import{n as a,r as o,t as s}from"./Prose-CJG1QdO9.js";import{t as c}from"./CodeBlock-CMYVUnjV.js";import{t as l}from"./ExternalLink-PeqzBtR1.js";import{t as u}from"./ProseList-Dk_wBOIe.js";import{t as d}from"./UnpublishedNote-BDNwoicU.js";var f=`import {
	type ApiClient,
	ApiError,
	normalizeApiError,
	type RequestOptions,
} from "@verstat/api-client";
import { type ApiResponse, ErrorCode } from "@verstat/contract";

type Row = { id: number } & Record<string, unknown>;
type Page = { next: string | null; results: Row[] };

const withStringId = (row: Row) => ({ ...row, id: String(row.id) });

/** An API with a token, a slash at the end, bare records, pages, and numbers for identifiers. */
export class ForeignClient implements ApiClient {
	private readonly token: string;

	constructor(token: string) {
		this.token = token;
	}

	async get<T>(url: string, params?: Record<string, unknown>, options?: RequestOptions) {
		const body = await this.request("GET", addressOf(url, params), undefined, options);
		if (!("results" in body)) return envelope<T>(withStringId(body as Row));

		// the hooks take a list as a whole, so the client reads all its pages
		const rows = [...(body as Page).results];
		for (let next = (body as Page).next; next !== null; ) {
			const page = (await this.request("GET", next, undefined, options)) as Page;
			rows.push(...page.results);
			next = page.next;
		}
		return envelope<T>(rows.map(withStringId));
	}

	// this API knows no QUERY: the parameters of a list go in its address
	query<T, D = Record<string, unknown>>(url: string, params?: D, options?: RequestOptions) {
		return this.get<T>(url, params as Record<string, unknown> | undefined, options);
	}

	async post<T, D = unknown>(url: string, data: D, options?: RequestOptions) {
		const row = (await this.request("POST", addressOf(url), data, options)) as Row;
		return envelope<T>(withStringId(row));
	}

	async patch<T, D = unknown>(url: string, data: D, options?: RequestOptions) {
		const row = (await this.request("PATCH", addressOf(url), data, options)) as Row;
		return envelope<T>(withStringId(row));
	}

	async del<T = { success: true }>(url: string, options?: RequestOptions) {
		await this.request("DELETE", addressOf(url), undefined, options);
		return envelope<T>({ success: true });
	}

	private async request(
		method: string,
		address: string,
		data?: unknown,
		options?: RequestOptions,
	): Promise<object> {
		const response = await fetch(address, {
			method,
			signal: options?.signal ?? null,
			headers: { Authorization: \`Bearer \${this.token}\`, "Content-Type": "application/json" },
			body: data === undefined ? null : JSON.stringify(data),
		});
		if (response.status === 204) return {};
		if (response.ok) return (await response.json()) as object;
		if (response.status !== 400) throw await normalizeApiError(null, response);

		// a refusal of a check comes as { field: [text] }
		const fields = (await response.json()) as Record<string, string[]>;
		throw new ApiError(
			ErrorCode.ValidationError,
			"Invalid fields",
			400,
			Object.entries(fields).map(([field, [text = ""]]) => ({ field, code: text })),
		);
	}
}

function envelope<T>(data: unknown): ApiResponse<T> {
	return { data: data as T, meta: {} };
}

function addressOf(url: string, params: Record<string, unknown> = {}): string {
	const search = new URLSearchParams();
	for (const [key, value] of Object.entries(params)) {
		for (const one of Array.isArray(value) ? value : [value]) {
			if (one !== undefined && one !== null) search.append(key, String(one));
		}
	}
	return \`https://api.example.com\${url}/\${search.size > 0 ? \`?\${search}\` : ""}\`;
}
`,p=t(),m=`import { configureApiClient, FetchApiClient } from "@verstat/api-client";

configureApiClient({
	client: new FetchApiClient({
		baseUrl: import.meta.env.VITE_API_URL,
		onUnauthorized: () => session.end(),
	}),
	onError: (report) => showFailure(report),
});`,h=`configureApiClient({
	client: new ForeignClient(token),
	onError: (report) => showFailure(report),
});`;function g(){let{t}=e(`apiClientServer`);return(0,p.jsxs)(o,{title:t(`server.title`),lead:t(`server.lead`),children:[(0,p.jsx)(d,{packageName:`api-client`}),(0,p.jsxs)(a,{title:t(`server.own.title`),children:[(0,p.jsx)(s,{text:t(`server.own.lead`)}),(0,p.jsx)(c,{code:m}),(0,p.jsx)(s,{text:t(`server.own.order`)}),(0,p.jsx)(s,{text:t(`server.own.asks`)}),(0,p.jsx)(u,{items:[t(`server.own.success`),t(`server.own.refusal`),t(`server.own.cors`),t(`server.own.query`)]})]}),(0,p.jsxs)(a,{title:t(`server.foreign.title`),children:[(0,p.jsx)(s,{text:t(`server.foreign.lead`)}),(0,p.jsx)(c,{code:h}),(0,p.jsx)(s,{text:t(`server.foreign.translates`)}),(0,p.jsx)(u,{items:[t(`server.foreign.signIn`),t(`server.foreign.address`),t(`server.foreign.envelope`),t(`server.foreign.pages`),t(`server.foreign.ids`),t(`server.foreign.check`),t(`server.foreign.others`),t(`server.foreign.signal`)]}),(0,p.jsx)(s,{text:t(`server.foreign.whole`)}),(0,p.jsx)(c,{code:f.trimEnd(),className:`max-h-120`})]}),(0,p.jsxs)(a,{title:t(`server.next.title`),children:[(0,p.jsx)(i,{links:[{to:`/api-client/records`,label:t(`server.next.records`)},{to:`/api-client/errors`,label:t(`server.next.failures`)},{to:`/contract/errors`,label:t(`server.next.contract`)}]}),(0,p.jsx)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:(0,p.jsx)(`li`,{children:(0,p.jsx)(l,{href:r(`packages/api-client/docs/server.md`),children:(0,p.jsx)(n,{text:t(`server.next.document`)})})})})]})]})}export{g as default};