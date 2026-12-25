import { useTranslation } from "@verstat/i18n";
import { Button, Input, useMoneyFormatter } from "@verstat/ui";
import { useEffect, useState } from "react";
import { useServices } from "./services";

export function ServicesScreen(): React.ReactElement {
	const { t } = useTranslation("apiClientRecords");
	const { formatPrice } = useMoneyFormatter();
	const { items, isLoadedList, error, getList, create, isCreating, mutationFieldErrors } =
		useServices();
	const [title, setTitle] = useState("");

	// the screen decides when to read; another company gives another `getList`
	useEffect(() => {
		void getList();
	}, [getList]);

	async function add(): Promise<void> {
		const created = await create({ title, price: "800.00" });
		if (!created) return; // the reason is under the field, or in the channel
		setTitle("");
		void getList(); // the screen reads its list again itself
	}

	const titleError = mutationFieldErrors.get("title");
	const textUnderTitle =
		titleError && t(`records.screen.${titleError.code === "REQUIRED" ? "required" : "wrong"}`);

	return (
		<div className="space-y-4">
			{!isLoadedList && !error && <p>{t("records.screen.loading")}</p>}
			{error && <p>{t("records.screen.failed")}</p>}
			{isLoadedList && items.length === 0 && <p>{t("records.screen.empty")}</p>}
			<ul className="divide-y divide-outline-variant">
				{items.map((service) => (
					<li key={service.id} className="flex justify-between gap-4 py-2">
						<span>{service.title}</span>
						<span>{formatPrice(service.price)}</span>
					</li>
				))}
			</ul>
			<Input
				label={t("records.screen.title")}
				value={title}
				onChange={(event) => setTitle(event.target.value)}
				{...(textUnderTitle ? { errorMessage: textUnderTitle } : {})}
			/>
			<Button onClick={() => void add()} disabled={isCreating}>
				{t("records.screen.add")}
			</Button>
		</div>
	);
}
