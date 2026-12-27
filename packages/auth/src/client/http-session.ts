import { ApiError, getApiClient } from "@verstat/api-client";
import type { AuthUser } from "../shared/user.js";
import type { SessionPort } from "./session-port.js";

/**
 * The port to a server on `@verstat/auth/server`, through the `ApiClient` of the project, the same
 * by which its records are read: `configureApiClient`.
 */
export const httpSession: SessionPort = {
	async me() {
		try {
			return (await getApiClient().get<AuthUser>("/api/auth/me")).data;
		} catch (error) {
			if (error instanceof ApiError && error.status === 401) return null;
			throw error;
		}
	},
	async login(email, password) {
		return (await getApiClient().post<AuthUser>("/api/auth/login", { email, password })).data;
	},
	async logout() {
		await getApiClient().post("/api/auth/logout", {});
	},
	async register(email, password) {
		return (await getApiClient().post<AuthUser>("/api/auth/register", { email, password })).data;
	},
	async updateProfile(name) {
		return (await getApiClient().patch<AuthUser>("/api/auth/profile", { name })).data;
	},
	async changePassword(currentPassword, newPassword, options) {
		const body = { currentPassword, newPassword, options };
		await getApiClient().post("/api/auth/change-password", body);
	},
};
