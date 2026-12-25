import { useTranslation } from "@verstat/i18n";
import { FormShell, Input, PhoneInput, SegmentedControl } from "@verstat/ui";
import { useState } from "react";
import { useWorkshop } from "../data/store";
import type { Client } from "../data/types";
import { patchParams, useRouteWindow } from "../route";

/** A new client, by `add=1` in the address. */
export function ClientForm(): React.ReactElement | null {
	const form = useRouteWindow("add");
	if (!form.canRender) return null;
	return <OpenForm open={form.isActive} onClose={form.close} onExited={form.onExited} />;
}

interface OpenFormProps {
	open: boolean;
	onClose: () => void;
	onExited: () => void;
}

function OpenForm({ open, onClose, onExited }: OpenFormProps): React.ReactElement {
	const { t } = useTranslation("clients");
	const { clients, addClient, today } = useWorkshop();
	const [name, setName] = useState("");
	const [phone, setPhone] = useState({ value: "", isValid: false });
	const [address, setAddress] = useState("");
	const [kind, setKind] = useState<Client["kind"]>("home");
	const [isChecked, setIsChecked] = useState(false);
	const [error, setError] = useState<Error | null>(null);

	function save(): void {
		setIsChecked(true);
		if (!name.trim() || !phone.isValid) return;
		// What a server would say, and the form alone can't know.
		if (clients.some((client) => client.phone === phone.value)) {
			setError(new Error(t("phoneTaken")));
			return;
		}
		const id = addClient({
			name: name.trim(),
			phone: phone.value,
			address: address.trim(),
			street: 0,
			house: 1,
			kind,
			since: today,
		});
		patchParams({ add: null, client: id });
	}

	return (
		<FormShell
			open={open}
			onClose={onClose}
			onExited={onExited}
			title={t("add")}
			modalSize="sm"
			error={error}
			primaryAction={{ label: t("save"), onClick: save }}
			secondaryAction={{ label: t("cancel"), onClick: onClose }}
		>
			<div className="flex flex-col gap-4">
				<SegmentedControl
					label={t("who")}
					fullWidthItems
					items={[
						{ value: "home", label: t("home") },
						{ value: "business", label: t("business") },
					]}
					value={kind}
					onChange={setKind}
				/>
				<Input
					label={t("name")}
					required
					value={name}
					onChange={(event) => setName(event.target.value)}
					errorMessage={isChecked && !name.trim() ? t("missingName") : undefined}
				/>
				<PhoneInput
					label={t("phone")}
					required
					value={phone.value}
					onChange={(value, { isValid }) => {
						setPhone({ value, isValid });
						setError(null);
					}}
					errorMessage={isChecked && !phone.isValid ? t("missingPhone") : undefined}
				/>
				<Input
					label={t("address")}
					value={address}
					onChange={(event) => setAddress(event.target.value)}
					helperText={t("addressHint")}
				/>
			</div>
		</FormShell>
	);
}
