import { useTranslation } from "@verstat/i18n";
import { ChevronRight, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { type ComponentType, type ReactNode, useEffect, useState } from "react";
import { brandStorageKey } from "../../brand/brand.js";
import { pressable } from "../../press/index.js";
import { QUIET_BUTTON, QUIET_BUTTON_TEXT } from "../../primitives/actions/quiet-button.js";
import { COUNT_TEXT, IconCount } from "../../primitives/display/Count/index.js";
import { Logo } from "../../primitives/display/Logo/index.js";
import { cn } from "../../utils/cn.js";
import { isFilled, renderSlot } from "../slot.js";

export interface NavTabItem {
	id: string;
	label: string;
	badge?: string | number;
}

export interface NavModuleItem {
	id: string;
	label: string;
	icon: ComponentType<{ className?: string }>;
	tabs?: NavTabItem[];
	badge?: string | number;
	/**
	 * What the number says: `count`, the default, only counts; `signal` calls to look, and is red
	 * wherever it stands, such as the new messages.
	 */
	badgeTone?: "count" | "signal";
}

export interface NavWorkspaceItem {
	id: string;
	label: string;
	icon?: ComponentType<{ className?: string }>;
	modules: NavModuleItem[];
}

/** What the side panel gives a slot that is a function. */
export interface SidebarSlotState {
	/** The panel is collapsed into a rail of icons, about 72 px wide. */
	collapsed: boolean;
}

/**
 * A slot of the side panel, which the application fills: a node, drawn as it is whether the panel
 * is expanded or collapsed, or a function of the panel's state, for content that changes in the
 * rail — an icon in place of a name, or nothing.
 */
export type SidebarSlot = ReactNode | ((state: SidebarSlotState) => ReactNode);

export interface DesktopSidebarProps {
	/** The workspaces the user can open. */
	workspaces: NavWorkspaceItem[];
	/** The active workspace. */
	activeWorkspaceId: string;
	/** The active module. */
	activeModuleId: string;
	/** The active tab. */
	activeTabId?: string;
	/**
	 * Called when the user chooses a module or a tab. A workspace is chosen only with a module of it:
	 * its header folds the accordion and navigates nowhere.
	 */
	onSelectModule?: (workspaceId: string, moduleId: string, tabId?: string) => void;
	/**
	 * Hides the navigation of the tenant's workspaces entirely: when there is no tenant yet, or while
	 * one is being created.
	 */
	hideNavigation?: boolean;
	/** The collapsed state, given from outside: the navigation rail. */
	collapsed?: boolean;
	/** Called when the collapsed state changes. */
	onCollapseChange?: (collapsed: boolean) => void;
	/** The top of the panel, under the logo: a slot of the application, such as a switcher. */
	top?: SidebarSlot;
	/**
	 * The bottom of the panel, above the button that collapses it: a slot of the application, such
	 * as the tile of the user.
	 */
	bottom?: SidebarSlot;
}

/**
 * The key is computed when it is read, not when the module is imported: `configureBrand` is called
 * from the composition root of the application, and when this module loads, the prefix of the brand
 * may not be set yet.
 */
const storageKey = () => brandStorageKey("sidebar_collapsed");

/**
 * DesktopSidebar — the side panel of a wide screen (`layoutMode === 'desktop'`), which expands and
 * collapses. The frame is the kit's, and the rest is the application's:
 * 1. The logo of the brand, and under it the slot `top`.
 * 2. The whole tree of workspaces, as an accordion.
 * 3. The slot `bottom`, then the button that collapses the panel into a rail of icons, with the
 *    state kept.
 *
 * The frame draws no switch of the theme or of the language, no tile of the user and no version:
 * what an application has of them goes into its slots, which get the collapsed state when they are
 * functions.
 */
export function DesktopSidebar({
	workspaces,
	activeWorkspaceId,
	activeModuleId,
	activeTabId,
	onSelectModule,
	hideNavigation,
	collapsed: controlledCollapsed,
	onCollapseChange,
	top,
	bottom,
}: DesktopSidebarProps) {
	const { t } = useTranslation("ui");

	// The collapsed state, kept in localStorage.
	const [internalCollapsed, setInternalCollapsed] = useState<boolean>(() => {
		if (typeof window === "undefined") return false;
		return localStorage.getItem(storageKey()) === "true";
	});

	const isCollapsed = controlledCollapsed ?? internalCollapsed;
	const slotState: SidebarSlotState = { collapsed: isCollapsed };
	const topContent = renderSlot(top, slotState);
	const bottomContent = renderSlot(bottom, slotState);

	function toggleCollapse() {
		const nextState = !isCollapsed;
		if (controlledCollapsed === undefined) {
			setInternalCollapsed(nextState);
			localStorage.setItem(storageKey(), String(nextState));
		}
		onCollapseChange?.(nextState);
	}

	// Which accordions of workspaces are open; the active one is open at first.
	const [openWorkspaces, setOpenWorkspaces] = useState<Record<string, boolean>>({
		[activeWorkspaceId]: true,
	});

	// A workspace that becomes active opens.
	useEffect(() => {
		setOpenWorkspaces((prev) => ({ ...prev, [activeWorkspaceId]: true }));
	}, [activeWorkspaceId]);

	function toggleWorkspaceAccordion(wsId: string) {
		setOpenWorkspaces((prev) => ({ ...prev, [wsId]: !prev[wsId] }));
	}

	return (
		<aside
			className={cn(
				"relative flex flex-col h-screen bg-ground transition-[width] duration-far ease-enter motion-reduce:transition-none select-none",
				isCollapsed ? "w-18" : "w-64",
			)}
		>
			{/* 1. The header: the logo, and the top slot under it */}
			<div className="pb-4">
				{/* The row is as wide as the panel will be, not as it is while it changes its
				    width: the logo keeps its size and its place, and the edge of the panel uncovers it. In
				    the rail it stands on the center line of the icons, and is no wider than their buttons. */}
				<div className="overflow-x-clip">
					<div
						className={cn(
							"flex items-center pt-4",
							isCollapsed ? "w-18 justify-center px-3" : "w-64 px-4",
						)}
					>
						<Logo collapsed={isCollapsed} size="md" />
					</div>
				</div>

				{isFilled(topContent) && <div className="mt-3 px-4">{topContent}</div>}
			</div>

			{/* 2. The navigation: every workspace, as an accordion */}
			{hideNavigation ? (
				<div className="flex-1" />
			) : (
				<div className="flex-1 overflow-y-auto p-3 space-y-2">
					{workspaces.map((workspace, index) => {
						const WsIcon = workspace.icon;
						const isWsActive = workspace.id === activeWorkspaceId;
						// With one workspace the level is degenerate: there is no header, and nothing for the
						// accordion to fold, so the modules rise into its place.
						const isWorkspaceLevelShown = workspaces.length > 1;
						const isAccordionOpen = isWorkspaceLevelShown
							? (openWorkspaces[workspace.id] ?? isWsActive)
							: true;

						return (
							<div key={workspace.id} className="space-y-1">
								{/* The header of the workspace: it folds the accordion and navigates nowhere. In the
								    rail there is no room for its name and nothing to fold: a hairline sets one
								    workspace apart from another. */}
								{isWorkspaceLevelShown && isCollapsed && index > 0 && (
									<hr aria-label={workspace.label} className="mx-2 my-2.5 border-0 border-t" />
								)}
								{isWorkspaceLevelShown && !isCollapsed && (
									<button
										type="button"
										{...pressable("item")}
										onClick={() => toggleWorkspaceAccordion(workspace.id)}
										aria-expanded={isAccordionOpen}
										className="flex min-h-control w-full select-none items-center gap-2 rounded-control px-3 text-left font-semibold text-caption text-on-surface-variant transition-colors hover:bg-surface-container-high"
									>
										{WsIcon && <WsIcon className="size-4 shrink-0" />}
										<span className="min-w-0 flex-1 truncate">{workspace.label}</span>
										<ChevronRight
											className={cn(
												"size-3.5 shrink-0 transition-transform duration-near ease-enter",
												isAccordionOpen && "rotate-90",
											)}
										/>
									</button>
								)}

								{/* The modules inside the accordion of the workspace */}
								{(isAccordionOpen || isCollapsed) && (
									<div className="space-y-0.5">
										{workspace.modules.map((module) => {
											const Icon = module.icon;
											const isActiveModule = isWsActive && module.id === activeModuleId;
											const activeTab =
												isActiveModule && module.tabs?.some((tab) => tab.id === activeTabId);

											return (
												<div key={module.id} className="space-y-1">
													{/* The button of the module */}
													<button
														type="button"
														{...pressable("item")}
														onClick={() => {
															onSelectModule?.(workspace.id, module.id, module.tabs?.[0]?.id);
														}}
														title={isCollapsed ? module.label : undefined}
														// The page itself is the tab, where the module has one open.
														aria-current={
															isActiveModule ? (activeTab ? "true" : "page") : undefined
														}
														className={cn(
															"flex h-control w-full items-center gap-3 rounded-control text-body transition-colors",
															isCollapsed ? "justify-center" : "px-3",
															isActiveModule
																? "bg-raised font-semibold text-on-surface shadow-panel"
																: "font-medium text-on-surface hover:bg-surface-container-high",
														)}
													>
														<Icon
															className={cn("size-4 shrink-0", isActiveModule && "text-primary")}
														/>
														{!isCollapsed && (
															<span className="min-w-0 flex-1 truncate text-left">
																{module.label}
															</span>
														)}
														{/* `Boolean`, not the count itself: React draws `0 && …` as a bare zero. */}
														{!isCollapsed && Boolean(module.badge) && (
															<NavBadge tone={module.badgeTone}>{module.badge}</NavBadge>
														)}
													</button>

													{/* The tabs of the active module */}
													{!isCollapsed &&
														isActiveModule &&
														module.tabs &&
														module.tabs.length > 0 && (
															// A hairline ties the tabs to their module; a stroke on it marks the open one.
															<div className="my-1 ml-5 space-y-0.5 border-l pl-2.25">
																{module.tabs.map((tab) => {
																	const isActiveTab = tab.id === activeTabId;
																	return (
																		<button
																			key={tab.id}
																			type="button"
																			{...pressable("item")}
																			onClick={() =>
																				onSelectModule?.(workspace.id, module.id, tab.id)
																			}
																			aria-current={isActiveTab ? "page" : undefined}
																			className={cn(
																				"flex min-h-touch w-full items-center gap-2 rounded-control px-2.5 text-left text-caption transition-colors mouse:min-h-8",
																				isActiveTab
																					? "font-semibold text-on-surface before:absolute before:inset-y-1.5 before:-left-2.75 before:w-0.75 before:rounded-pill before:bg-primary before:content-['']"
																					: "font-medium text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface",
																			)}
																		>
																			<span className="min-w-0 flex-1 truncate">{tab.label}</span>
																			{Boolean(tab.badge) && <NavBadge>{tab.badge}</NavBadge>}
																		</button>
																	);
																})}
															</div>
														)}
												</div>
											);
										})}
									</div>
								)}
							</div>
						);
					})}
				</div>
			)}

			{/* 3. The footer: the bottom slot, then the collapse */}
			<div className="p-3 flex flex-col gap-2">
				{isFilled(bottomContent) && <div>{bottomContent}</div>}

				{/* The button that collapses the panel into a navigation rail */}
				<button
					type="button"
					{...pressable("button")}
					onClick={toggleCollapse}
					title={isCollapsed ? t("sidebar.expand") : t("sidebar.collapse")}
					className={cn(QUIET_BUTTON, QUIET_BUTTON_TEXT, "w-full")}
				>
					{isCollapsed ? (
						<PanelLeftOpen className="size-4" />
					) : (
						<>
							<PanelLeftClose className="size-4" />
							<span>{t("sidebar.collapse")}</span>
						</>
					)}
				</button>
			</div>
		</aside>
	);
}

/** The number of a module or a tab: quiet by its name, and a red plate where it calls to look. */
function NavBadge({
	tone,
	children,
}: {
	tone?: NavModuleItem["badgeTone"];
	children: React.ReactNode;
}): React.ReactElement {
	if (tone === "signal") return <IconCount tone="signal">{children}</IconCount>;
	return <span className={COUNT_TEXT}>{children}</span>;
}
