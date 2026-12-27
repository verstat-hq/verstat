import type { IsoDateTime } from "@verstat/values";

/** The person who has signed in, as the server of sign-in gives them, `/api/auth/*`. */
export interface AuthUser {
	id: string;
	email: string;
	name: string | null;
	/**
	 * The administrator of the platform: a flag of a user, and not a role. It has nothing to do with
	 * what a person may do inside a company or a workspace of the project.
	 */
	isPlatformAdmin: boolean;
	createdAt: IsoDateTime;
}
