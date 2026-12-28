import { useTranslation } from "@verstat/i18n";
import { formatPhone, IconButton, Menu, type MenuContent, useToast } from "@verstat/ui";
import { ClipboardList, Copy, Ellipsis, Phone, Plus } from "@verstat/ui/icons";
import { useTexts } from "../data/texts";
import type { Client } from "../data/types";
import { go } from "../route";

/** What can be done with a client, by `⋯` on the card and by a right click on it. */
export function useClientMenu(): (client: Client) => MenuContent {
	const { t } = useTranslation("clients");
	const texts = useTexts();
	const toast = useToast();

	return (client) => {
		const address = texts.address(client);
		return {
			label: texts.client(client),
			items: [
				{
					label: t("call"),
					icon: Phone,
					caption: formatPhone(client.phone),
					onSelect: () => window.open(`tel:${client.phone}`, "_self"),
				},
				{
					label: t("copyAddress"),
					icon: Copy,
					caption: address,
					onSelect: () => {
						// A page of a sandbox may have no clipboard.
						navigator.clipboard?.writeText(address).then(
							() => toast(t("addressCopied")),
							() => toast({ text: t("notCopied"), tone: "error" }),
						);
					},
				},
				{
					items: [
						{ label: t("newOrder"), icon: Plus, onSelect: () => go("orders", { form: "1" }) },
						{
							label: t("showOrders"),
							icon: ClipboardList,
							onSelect: () => go("orders", { q: texts.client(client) }),
						},
					],
				},
			],
		};
	};
}

export function ClientMenu({ client }: { client: Client }): React.ReactElement {
	const { t } = useTranslation("clients");
	const menuOf = useClientMenu();
	return (
		<Menu
			{...menuOf(client)}
			trigger={<IconButton size="sm" icon={Ellipsis} label={t("actions")} />}
		/>
	);
}
