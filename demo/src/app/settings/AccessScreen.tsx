import { useTranslation } from "@verstat/i18n";
import {
	Card,
	cn,
	DesktopSidebar,
	MobileBottomNav,
	MobileSubTabBar,
	MobileTopHeader,
	type NavWorkspaceItem,
	RadioGroup,
	SystemMenuSheet,
	Tabs,
	useOverlayState,
} from "@verstat/ui";
import { useState } from "react";
import { LOOK } from "#kit-look";
import { useNav } from "../shell/nav";
import { PageHeader } from "../shell/PageHeader";

type Role = "owner" | "dispatcher" | "master";

/** The modules a role has; the owner has them all. */
const MODULES: Record<Role, readonly string[]> = {
	owner: ["orders", "calendar", "clients", "stock", "reports", "settings"],
	dispatcher: ["orders", "calendar", "clients"],
	master: ["calendar", "stock"],
};

/** Who sees what: the navigation of a role, as its people get it on a computer and on a phone. */
export function AccessScreen(): React.ReactElement {
	const { t } = useTranslation("settings");
	const all = useNav();
	const [role, setRole] = useState<Role>("owner");
	const [device, setDevice] = useState<"computer" | "phone">("phone");

	const workspaces = all
		.map((workspace) => ({
			...workspace,
			modules: workspace.modules.filter((module) => MODULES[role].includes(module.id)),
		}))
		.filter((workspace) => workspace.modules.length > 0);

	return (
		<div className="flex max-w-5xl flex-col gap-4">
			<PageHeader title={t("accessTitle")} summary={t("accessHint")} />
			<div className="flex flex-col items-start gap-4 lg:flex-row">
				<div className="w-full lg:w-80 lg:shrink-0">
					<RadioGroup
						label={t("roleLabel")}
						variant="card"
						itemDescription="description"
						items={(["owner", "dispatcher", "master"] as const).map((value) => ({
							value,
							label: t(`role.${value}`),
							description: t(`roleHint.${value}`),
						}))}
						value={role}
						onChange={(value) => value && setRole(value as Role)}
					/>
				</div>
				<Card variant={LOOK.card} className="w-full min-w-0 flex-1">
					<Tabs
						items={[
							{ id: "phone", label: t("onPhone") },
							{ id: "computer", label: t("onComputer") },
						]}
						value={device}
						onChange={(id) => setDevice(id as "computer" | "phone")}
					/>
					<div className="flex justify-center pt-4">
						{device === "phone" ? (
							<PhonePreview key={role} workspaces={workspaces} />
						) : (
							<ComputerPreview key={role} workspaces={workspaces} />
						)}
					</div>
				</Card>
			</div>
		</div>
	);
}

/** Where a person of the role has gone inside the preview. */
function usePlace(workspaces: NavWorkspaceItem[]) {
	const first = workspaces[0]?.modules[0];
	const [place, setPlace] = useState({
		workspace: workspaces[0]?.id ?? "",
		module: first?.id ?? "",
		tab: first?.tabs?.[0]?.id,
	});
	const workspace = workspaces.find((item) => item.id === place.workspace);
	const module = workspace?.modules.find((item) => item.id === place.module);
	const open = (workspaceId: string, moduleId?: string, tabId?: string) => {
		const target = workspaces.find((item) => item.id === workspaceId);
		const next = target?.modules.find((item) => item.id === moduleId) ?? target?.modules[0];
		if (!next) return;
		setPlace({ workspace: workspaceId, module: next.id, tab: tabId ?? next.tabs?.[0]?.id });
	};
	return { place, workspace, module, open };
}

function PhonePreview({ workspaces }: { workspaces: NavWorkspaceItem[] }): React.ReactElement {
	const { t } = useTranslation("settings");
	const { place, workspace, module, open } = usePlace(workspaces);
	const menu = useOverlayState();

	return (
		<div className="isolate flex h-[30rem] w-full max-w-80 flex-col overflow-clip rounded-container border border-outline-variant bg-surface-container [&>:first-child]:rounded-t-container [&>nav]:rounded-b-container">
			<MobileTopHeader title={module?.label} onOpenSystemMenu={menu.open} />
			<MobileSubTabBar
				tabs={module?.tabs}
				activeTabId={place.tab}
				onSelectTab={(tab) => open(place.workspace, place.module, tab)}
			/>
			<p className={cn("flex flex-1 items-center justify-center p-6 text-center", LOOK.caption)}>
				{t("screenOf", { name: module?.label })}
			</p>
			<MobileBottomNav
				modules={workspace?.modules ?? []}
				activeModuleId={place.module}
				onSelectModule={(id) => open(place.workspace, id)}
				onOpenSystemMenu={menu.open}
			/>
			<SystemMenuSheet
				open={menu.isActive}
				onClose={menu.close}
				workspaces={workspaces}
				activeWorkspaceId={place.workspace}
				onSelectWorkspace={(id) => {
					open(id);
					menu.close();
				}}
			>
				<p className={LOOK.body}>{t("menuOf")}</p>
			</SystemMenuSheet>
		</div>
	);
}

function ComputerPreview({ workspaces }: { workspaces: NavWorkspaceItem[] }): React.ReactElement {
	const { t } = useTranslation("settings");
	const { place, module, open } = usePlace(workspaces);
	const [collapsed, setCollapsed] = useState(false);

	return (
		<div className="flex h-[30rem] w-full overflow-hidden rounded-container border border-outline-variant bg-surface-container [&_aside]:h-full">
			<DesktopSidebar
				workspaces={workspaces}
				activeWorkspaceId={place.workspace}
				activeModuleId={place.module}
				activeTabId={place.tab}
				onSelectModule={open}
				collapsed={collapsed}
				onCollapseChange={setCollapsed}
			/>
			<p
				className={cn(
					"flex min-w-0 flex-1 items-center justify-center p-6 text-center",
					LOOK.caption,
				)}
			>
				{t("screenOf", { name: module?.label })}
			</p>
		</div>
	);
}
