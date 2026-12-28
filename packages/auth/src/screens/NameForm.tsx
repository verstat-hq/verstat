import { useTranslation } from "@verstat/i18n";
import { FormShell, type FormShellProps, Input, useFocusFirstError, useToast } from "@verstat/ui";
import { useState } from "react";
import { useUpdateProfile } from "../client/use-update-profile.js";
import { NAME_MAX_LENGTH } from "../shared/limits.js";
import { AUTH_NAMESPACE } from "./locales/index.js";
import { RequestFailure } from "./RequestFailure.js";
import { type RequestErrorKey, requestErrorKey } from "./request-error-key.js";

export interface NameFormProps extends Pick<FormShellProps, "open" | "onClose" | "onExited"> {
	/** The name as it is now. */
	name: string;
}

/** The window where a person changes their name. */
export function NameForm({ name: current, onClose, ...shell }: NameFormProps): React.ReactElement {
	const { t } = useTranslation(AUTH_NAMESPACE);
	const toast = useToast();
	const { updateProfile, isSaving } = useUpdateProfile();
	const { formRef, focusFirstError } = useFocusFirstError<HTMLDivElement>();
	const [name, setName] = useState(current);
	const [isChecked, setIsChecked] = useState(false);
	const [failure, setFailure] = useState<RequestErrorKey | null>(null);

	async function save(): Promise<void> {
		setIsChecked(true);
		setFailure(null);
		if (!name.trim()) {
			focusFirstError();
			return;
		}
		const error = await updateProfile(name.trim());
		if (error) {
			setFailure(requestErrorKey(error));
			return;
		}
		onClose();
		toast({ text: t("account.saved"), tone: "success" });
	}

	return (
		<FormShell
			{...shell}
			onClose={onClose}
			title={t("account.personalData")}
			modalSize="sm"
			primaryAction={{ label: t("account.save"), onClick: () => void save(), loading: isSaving }}
			secondaryAction={{ label: t("ui:cancel"), onClick: onClose, disabled: isSaving }}
		>
			<div ref={formRef} className="flex flex-col gap-4">
				<Input
					label={t("fields.name")}
					autoComplete="name"
					aria-required
					maxLength={NAME_MAX_LENGTH}
					value={name}
					onChange={(event: React.ChangeEvent<HTMLInputElement>) => setName(event.target.value)}
					errorMessage={isChecked && !name.trim() ? t("errors.nameRequired") : undefined}
				/>
				<RequestFailure reason={failure} />
			</div>
		</FormShell>
	);
}
