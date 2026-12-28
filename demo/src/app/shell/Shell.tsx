import { useTranslation } from "@verstat/i18n";
import { AppShell, LanguageToggle, ThemeToggle, UserMenu } from "@verstat/ui";
import { LogOut, Palette } from "@verstat/ui/icons";
import { CalendarScreen } from "../calendar/CalendarScreen";
import { ClientsScreen } from "../clients/ClientsScreen";
import { OrdersScreen } from "../orders/OrdersScreen";
import { MoneyScreen } from "../reports/MoneyScreen";
import { TestScreen } from "../reports/TestScreen";
import { go, useRoute } from "../route";
import { AccessScreen } from "../settings/AccessScreen";
import { CompanyScreen } from "../settings/CompanyScreen";
import { LookScreen } from "../settings/LookScreen";
import { ServiceScreen } from "../settings/ServiceScreen";
import { PartsScreen } from "../stock/PartsScreen";
import { PurchaseScreen } from "../stock/PurchaseScreen";
import { Notifications } from "./Notifications";
import { useNav } from "./nav";
import type { Person } from "./people";

const SCREENS: Record<string, React.ComponentType> = {
	orders: OrdersScreen,
	calendar: CalendarScreen,
	clients: ClientsScreen,
	"stock/parts": PartsScreen,
	"stock/purchase": PurchaseScreen,
	"reports/money": MoneyScreen,
	"reports/test": TestScreen,
	"settings/look": LookScreen,
	"settings/workshop": CompanyScreen,
	"settings/access": AccessScreen,
	"settings/service": ServiceScreen,
};

/** The theme and the language, side by side, or one under another in the rail of icons. */
function Switches({ column = false }: { column?: boolean }): React.ReactElement {
	return (
		<div className={column ? "flex flex-col items-center gap-2" : "flex items-stretch gap-2"}>
			<LanguageToggle
				variant={column ? "icon" : "full"}
				className={column ? undefined : "flex-1"}
			/>
			<ThemeToggle variant="icon" />
		</div>
	);
}

interface SlotProps {
	person: Person;
	collapsed?: boolean;
	/** Closes the system menu of a phone, before an item leads elsewhere. */
	close?: () => void;
}

/** What the workshop puts at the bottom of the side panel, and into the menu of a phone. */
function PersonAndSwitches({ person, collapsed = false, close }: SlotProps): React.ReactElement {
	const { t } = useTranslation("entry");
	const leadTo = (address: string) => () => {
		close?.();
		go(address);
	};

	return (
		<div className="flex flex-col gap-2">
			<UserMenu
				name={t(`name.${person}`)}
				caption={t(`role.${person}`)}
				collapsed={collapsed}
				items={[
					{ label: t("look"), icon: Palette, onSelect: leadTo("settings/look") },
					{ label: t("leave"), icon: LogOut, onSelect: leadTo("entry") },
				]}
			/>
			<Switches column={collapsed} />
		</div>
	);
}

export function Shell({ person }: { person: Person }): React.ReactElement {
	const workspaces = useNav();
	const route = useRoute();

	const workspace =
		workspaces.find((item) => item.modules.some((module) => module.id === route.module)) ??
		workspaces[0];
	const module =
		workspace?.modules.find((item) => item.id === route.module) ?? workspace?.modules[0];
	const tab = module?.tabs?.find((item) => item.id === route.tab) ?? module?.tabs?.[0];
	const Screen = SCREENS[tab ? `${module?.id}/${tab.id}` : (module?.id ?? "")] ?? OrdersScreen;

	function open(workspaceId: string, moduleId?: string, tabId?: string): void {
		const target = workspaces.find((item) => item.id === workspaceId);
		const next = target?.modules.find((item) => item.id === moduleId) ?? target?.modules[0];
		if (!next) return;
		const nextTab = next.tabs ? (tabId ?? next.tabs[0]?.id) : undefined;
		go(nextTab ? `${next.id}/${nextTab}` : next.id);
	}

	return (
		<AppShell
			workspaces={workspaces}
			activeWorkspaceId={workspace?.id ?? ""}
			activeModuleId={module?.id ?? ""}
			activeTabId={tab?.id}
			onSelectWorkspace={(id) => open(id)}
			onSelectModule={open}
			sidebarBottom={({ collapsed }) => <PersonAndSwitches person={person} collapsed={collapsed} />}
			systemMenuContent={({ close }) => <PersonAndSwitches person={person} close={close} />}
			mobileHeaderTrailing={<Notifications />}
		>
			<Screen />
		</AppShell>
	);
}
