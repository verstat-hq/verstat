import type { ApiError } from "@verstat/api-client";
import { useCallback, useState } from "react";
import { useSession } from "./use-session.js";

export interface UseChangePasswordResult {
	/** `null`: the password has been changed; otherwise the refusal. `options` are those of the port. */
	changePassword: (
		currentPassword: string,
		newPassword: string,
		options?: Record<string, unknown>,
	) => Promise<ApiError | null>;
	/** Whether the server can do it. */
	isSupported: boolean;
	isSaving: boolean;
}

/**
 * The change of the password, for a screen of the account.
 *
 * A refusal isn't thrown but returned: the screen has to tell a wrong current password,
 * `INVALID_CREDENTIALS`, from anything else, and by its code, not by its text. It doesn't go to the
 * common channel of errors: that one speaks of collections, and this screen shows the refusal itself.
 *
 * The server ends every other session of the account then, and the current one stays.
 */
export function useChangePassword(): UseChangePasswordResult {
	const { changePassword: change } = useSession();
	const [isSaving, setIsSaving] = useState(false);

	const changePassword = useCallback<UseChangePasswordResult["changePassword"]>(
		async (currentPassword, newPassword, options) => {
			if (!change)
				throw new Error("useChangePassword: the port of the session has no changePassword");
			setIsSaving(true);
			try {
				await change(currentPassword, newPassword, options);
				return null;
			} catch (cause) {
				return cause as ApiError;
			} finally {
				setIsSaving(false);
			}
		},
		[change],
	);

	return { changePassword, isSupported: change !== undefined, isSaving };
}
