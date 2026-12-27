import { ApiError, getApiClient } from "@verstat/api-client";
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
