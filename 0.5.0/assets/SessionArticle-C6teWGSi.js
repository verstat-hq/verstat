import{Cr as e,t,u as n,ur as r}from"./index-3IeczGmI.js";import{t as i}from"./ArticleLinks-CVsQhc9J.js";import{n as a,r as o,t as s}from"./Prose-D-ZCaox1.js";import{t as c}from"./CodeBlock-C9yvYZUT.js";import{t as l}from"./ExternalLink-B3RJ9Dcn.js";import{t as u}from"./ProseList-CGqcGxNW.js";import{t as d}from"./UnpublishedNote-DuWssJjR.js";var f=`import { ApiError, getApiClient } from "@verstat/api-client";
import { AuthErrorCode } from "@verstat/auth";
import type { SessionPort } from "@verstat/auth/client";
import { token } from "./token";

export interface AppUser {
	id: string;
	email: string;
	position: string;
}

const isRefusal = (error: unknown): boolean => error instanceof ApiError && error.status === 401;

export const foreignSession: SessionPort<AppUser> = {
	async me() {
		if (!token.read()) return null;
		try {
			return (await getApiClient().get<AppUser>("/users/me")).data;
		} catch (error) {
			if (isRefusal(error)) return null;
			throw error;
		}
	},
	async login(email, password) {
		try {
			const body = { username: email, password };
			const { data } = await getApiClient().post<{ access: string }>("/token", body);
			token.write(data.access);
		} catch (error) {
			if (isRefusal(error)) {
				throw new ApiError(AuthErrorCode.InvalidCredentials, "Wrong email or password", 401);
			}
			throw error;
		}
		return (await getApiClient().get<AppUser>("/users/me")).data;
	},
	async logout() {
		token.clear();
	},
};
`,p=`import { ApiModule, BaseRepository, useEntity } from "@verstat/api-client";
import { type PersonalOwner, personalPlace } from "@verstat/auth/client";
import { noteModel } from "./note-model";

class NotesRepository extends BaseRepository<typeof noteModel, PersonalOwner> {}

const notesRepository = new NotesRepository(new ApiModule(noteModel, personalPlace));

export const useNotes = () => useEntity(notesRepository);
`,m=e(),h=`configureApiClient({
	client: new FetchApiClient({ baseUrl, onUnauthorized: checkSession }),
});`;function g(){let{t:e}=r(`authSession`);return(0,m.jsxs)(o,{title:e(`session.title`),lead:e(`session.lead`),children:[(0,m.jsx)(d,{packageName:`auth`}),(0,m.jsxs)(a,{title:e(`session.states.title`),children:[(0,m.jsx)(s,{text:e(`session.states.lead`)}),(0,m.jsx)(u,{items:[e(`session.states.loading`),e(`session.states.unavailable`),e(`session.states.guest`),e(`session.states.authenticated`)]}),(0,m.jsx)(s,{text:e(`session.states.key`)})]}),(0,m.jsxs)(a,{title:e(`session.own.title`),children:[(0,m.jsx)(s,{text:e(`session.own.lead`)}),(0,m.jsx)(c,{code:p.trimEnd()}),(0,m.jsx)(s,{text:e(`session.own.change`)})]}),(0,m.jsxs)(a,{title:e(`session.end.title`),children:[(0,m.jsx)(s,{text:e(`session.end.lead`)}),(0,m.jsx)(c,{code:h}),(0,m.jsx)(u,{items:[e(`session.end.ask`),e(`session.end.fetch`),e(`session.end.silent`)]})]}),(0,m.jsxs)(a,{title:e(`session.foreign.title`),children:[(0,m.jsx)(s,{text:e(`session.foreign.lead`)}),(0,m.jsx)(c,{code:f.trimEnd()}),(0,m.jsx)(u,{items:[e(`session.foreign.codes`),e(`session.foreign.missing`)]})]}),(0,m.jsxs)(a,{title:e(`session.next.title`),children:[(0,m.jsx)(i,{links:[{to:`/auth/screens`,label:e(`session.next.screens`)},{to:`/auth/server`,label:e(`session.next.server`)},{to:`/api-client/server`,label:e(`session.next.client`)}]}),(0,m.jsxs)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:[(0,m.jsx)(`li`,{children:(0,m.jsx)(l,{href:n(`packages/auth/docs/session.md`),children:(0,m.jsx)(t,{text:e(`session.next.document`)})})}),(0,m.jsx)(`li`,{children:(0,m.jsx)(l,{href:n(`packages/auth/docs/session-port.md`),children:(0,m.jsx)(t,{text:e(`session.next.port`)})})})]})]})]})}export{g as default};