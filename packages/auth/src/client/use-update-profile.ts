import type { ApiError } from "@verstat/api-client";
import { useCallback, useState } from "react";
import { useSession } from "./use-session.js";

export interface UseUpdateProfileResult {
	/** `null`: the name has been saved; otherwise the refusal. */
	updateProfile: (name: string) => Promise<ApiError | null>;
	/** Whether the server can do it. */
	isSupported: boolean;
	isSaving: boolean;
}

/** The change of the name, for a screen of the account. A refusal is returned, as in `useChangePassword`. */
export function useUpdateProfile(): UseUpdateProfileResult {
	const { updateProfile: update } = useSession();
	const [isSaving, setIsSaving] = useState(false);

	const updateProfile = useCallback(
		async (name: string): Promise<ApiError | null> => {
			if (!update)
				throw new Error("useUpdateProfile: the port of the session has no updateProfile");
			setIsSaving(true);
			try {
				await update(name);
				return null;
			} catch (cause) {
				return cause as ApiError;
			} finally {
				setIsSaving(false);
			}
		},
		[update],
	);

	return { updateProfile, isSupported: update !== undefined, isSaving };
}
