import type { ApiError } from "@verstat/api-client";
import { useTranslation } from "@verstat/i18n";
import {
	Alert,
	AlertDescription,
	Button,
	Card,
	Input,
	useDateFormatter,
	useToast,
} from "@verstat/ui";
import { User } from "@verstat/ui/icons";
import { useEffect, useState } from "react";
import type { SessionUser } from "../client/session-port.js";
import { useUpdateProfile } from "../client/use-update-profile.js";
import { NAME_MAX_LENGTH } from "../shared/limits.js";
import { AccountCardHeader } from "./AccountCardHeader.js";
import { useFocusFirstError } from "./hooks/use-focus-first-error.js";
import { AUTH_NAMESPACE } from "./locales/index.js";
import { requestErrorKey } from "./request-error-key.js";

export interface AccountProfileCardProps {
	user: SessionUser;
}

/**
 * The personal data: the email and the date of the registration as a text, the name as a field.
 *
 * The email can't be changed, so it isn't a field: a person signs in by it, and changing it takes a
 * confirmation, which there isn't. A server that doesn't change the profile leaves the name a text too.
 */
export function AccountProfileCard({ user }: AccountProfileCardProps): React.ReactElement {
	const { t } = useTranslation(AUTH_NAMESPACE);
	const { formatDate } = useDateFormatter();
	const toast = useToast();
	const { updateProfile, isSupported, isSaving } = useUpdateProfile();
	const { formRef, focusFirstError } = useFocusFirstError();
	const [name, setName] = useState(user.name ?? "");
	const [isChecked, setIsChecked] = useState(false);
	const [failure, setFailure] = useState<ApiError | null>(null);

	// The name follows its source: after a saving, the session gives the user with the new one.
	useEffect(() => {
		setName(user.name ?? "");
	}, [user.name]);

	async function handleSubmit(event: React.FormEvent): Promise<void> {
		event.preventDefault();
		setIsChecked(true);
		setFailure(null);
		if (!name.trim()) {
			focusFirstError();
			return;
		}
		const error = await updateProfile(name.trim());
		if (error) setFailure(error);
		else toast({ text: t("account.saved"), tone: "success" });
	}

	const facts = [
		{ label: t("fields.email"), value: user.email },
		{ label: t("fields.name"), value: isSupported ? undefined : user.name },
		{ label: t("fields.registeredAt"), value: user.createdAt && formatDate(user.createdAt) },
	].filter((fact) => fact.value);

	return (
		<Card className="space-y-5">
			<AccountCardHeader icon={User} title={t("account.personalData")} />

			<dl className="grid gap-x-6 gap-y-3 text-body sm:grid-cols-2">
				{facts.map((fact) => (
					<div key={fact.label} className="min-w-0">
						<dt className="text-caption text-on-surface-variant">{fact.label}</dt>
						<dd className="break-words text-on-surface">{fact.value}</dd>
					</div>
				))}
			</dl>

			{isSupported && (
				<form ref={formRef} noValidate onSubmit={handleSubmit} className="space-y-4">
					<Input
						label={t("fields.name")}
						autoComplete="name"
						required
						maxLength={NAME_MAX_LENGTH}
						value={name}
						onChange={(event: React.ChangeEvent<HTMLInputElement>) => setName(event.target.value)}
						errorMessage={isChecked && !name.trim() ? t("errors.nameRequired") : undefined}
					/>
					{failure && (
						<Alert variant="error">
							<AlertDescription>{t(requestErrorKey(failure))}</AlertDescription>
						</Alert>
					)}
					<div className="flex justify-end">
						<Button type="submit" loading={isSaving}>
							{t("account.save")}
						</Button>
					</div>
				</form>
			)}
		</Card>
	);
}
