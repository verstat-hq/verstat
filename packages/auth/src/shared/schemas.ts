import { z } from "zod";
import { NAME_MAX_LENGTH, PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "./limits.js";

/*
 * The checks of sign-in, shared by the server and the forms.
 *
 * There are no phrases for a person here: a refusal is a code of a field, and the screen chooses the
 * words for it.
 */

/** An email and a new password: what a registration takes. */
export const authCredentialsSchema = z.object({
	email: z.string().trim().toLowerCase().pipe(z.email()).pipe(z.string().max(255)),
	password: z.string().min(PASSWORD_MIN_LENGTH).max(PASSWORD_MAX_LENGTH),
});
export type AuthCredentials = z.infer<typeof authCredentialsSchema>;

/**
 * What signing in takes. The least length is a rule of a new password: a shorter one is wrong here
 * like any other, and the answer is that the pair is wrong, not that a field is.
 */
export const signInSchema = authCredentialsSchema.extend({
	password: z.string().min(1).max(PASSWORD_MAX_LENGTH),
});

export const updateProfileSchema = z.object({
	name: z.string().trim().min(1).max(NAME_MAX_LENGTH),
});
export type UpdateProfilePayload = z.infer<typeof updateProfileSchema>;

export const changePasswordSchema = z.object({
	currentPassword: z.string().min(1),
	newPassword: z.string().min(PASSWORD_MIN_LENGTH).max(PASSWORD_MAX_LENGTH),
	/**
	 * What a person has answered to the other parts of the project while changing the password, such
	 * as whether to disconnect what was connected under the old one. Sign-in doesn't read it: it
	 * hands the answers over as they are to whoever listens to the change of a password,
	 * `onPasswordChanged` of `createAuth`, and that one checks them.
	 */
	options: z.record(z.string(), z.unknown()).optional(),
});
export type ChangePasswordPayload = z.infer<typeof changePasswordSchema>;
