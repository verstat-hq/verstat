import type { PlaceOf } from "@verstat/api-client";
import { useSession } from "./use-session.js";

/** The owner of the data: the person who has signed in. */
export interface PersonalOwner {
	userId: string;
}

/**
 * The person's own data: `/api/…`, with nobody named in the address.
 *
 * The user isn't written into the address, since the server takes them from the session. The
 * identifier is here so that what was read for one person is cleared when another one signs in.
 */
export const personalPlace: PlaceOf<PersonalOwner> = {
	useOwner: () => {
		const { user } = useSession();
		return user ? { userId: user.id } : null;
	},
	base: () => "/api",
};
