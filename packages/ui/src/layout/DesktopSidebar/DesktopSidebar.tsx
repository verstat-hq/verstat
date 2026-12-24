import { useTranslation } from "@verstat/i18n";
import { ChevronRight, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { type ComponentType, type ReactNode, useEffect, useState } from "react";
import { brandStorageKey } from "../../brand/brand.js";
import { pressable } from "../../press/index.js";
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
				"relative flex flex-col h-screen border-r border-outline-variant bg-surface-container-low transition-all duration-300 ease-in-out select-none",
				isCollapsed ? "w-18" : "w-64",
			)}
		>
			{/* 1. The header: the logo, and the top slot under it */}
			<div className="border-b border-outline-variant pb-4">
				{/* The row is as wide as the panel will be, less its border, not as it is while it changes its
				    width: the logo keeps its size and its place, and the edge of the panel uncovers it. In
				    the rail it stands on the center line of the icons, and is no wider than their buttons. */}
				<div className="overflow-x-clip">
					<div
						className={cn(
							"flex items-center pt-4",
							isCollapsed ? "w-[calc(4.5rem-1px)] justify-center px-3" : "w-[calc(16rem-1px)] px-4",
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
					{workspaces.map((workspace) => {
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
								{/* The header of the workspace: it folds the accordion and navigates nowhere */}
								{isWorkspaceLevelShown && (
									<button
										type="button"
										{...pressable("item")}
										onClick={() => {
											toggleWorkspaceAccordion(workspace.id);
										}}
										title={isCollapsed ? workspace.label : undefined}
										className={cn(
											"flex w-full items-center justify-between rounded-control px-3 py-2 text-xs font-extrabold uppercase tracking-wider transition-colors select-none",
											isWsActive
												? "text-primary bg-primary-container/40"
												: "text-on-surface-variant hover:bg-surface-container-high",
											isCollapsed && "justify-center px-0 py-2.5",
										)}
									>
										<div className="flex items-center gap-2 truncate">
											{WsIcon && <WsIcon className="h-4 w-4 shrink-0 text-primary" />}
											{!isCollapsed && <span className="truncate">{workspace.label}</span>}
										</div>
										{!isCollapsed && (
											<ChevronRight
												className={cn(
													"h-3.5 w-3.5 transition-transform duration-200 shrink-0",
													isAccordionOpen && "rotate-90",
												)}
											/>
										)}
									</button>
								)}

								{/* The modules inside the accordion of the workspace */}
								{(isAccordionOpen || isCollapsed) && (
									<div
										className={cn(
											"space-y-1",
											!isCollapsed &&
												isWorkspaceLevelShown &&
												"pl-2 border-l border-outline-variant/50 ml-3",
										)}
									>
										{workspace.modules.map((module) => {
											const Icon = module.icon;
											const isActiveModule = isWsActive && module.id === activeModuleId;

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
														className={cn(
															"flex w-full items-center rounded-control px-3 py-2 text-sm font-medium transition-colors group relative",
															isCollapsed ? "justify-center" : "justify-between",
															isActiveModule
																? "bg-primary text-on-primary shadow-xs font-semibold"
																: "text-on-surface hover:bg-surface-container-high",
														)}
													>
														<div className="flex items-center gap-3 truncate">
															<Icon className="h-4 w-4 shrink-0" />
															{!isCollapsed && (
																<span className="truncate text-xs font-semibold">
																	{module.label}
																</span>
															)}
														</div>

														{/* `Boolean`, not the count itself: React draws `0 && …` as a bare zero. */}
														{!isCollapsed && Boolean(module.badge) && (
															<span
																className={cn(
																	"rounded-compact px-2 py-0.5 text-[10px] font-bold",
																	isActiveModule
																		? "bg-on-primary/20 text-on-primary"
																		: "bg-surface-container-highest text-on-surface-variant",
																)}
															>
																{module.badge}
															</span>
														)}
													</button>

													{/* The tabs of the active module */}
													{!isCollapsed &&
														isActiveModule &&
														module.tabs &&
														module.tabs.length > 0 && (
															<div className="ml-6 space-y-1 border-l-2 border-primary/40 pl-2 my-1">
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
																			className={cn(
																				"flex w-full items-center justify-between rounded-control px-2.5 py-1.5 text-xs font-medium transition-colors text-left",
																				isActiveTab
																					? "bg-primary-container text-on-primary-container font-bold"
																					: "text-on-surface-variant hover:bg-surface-container-high",
																			)}
																		>
																			<span className="truncate">{tab.label}</span>
																			{Boolean(tab.badge) && (
																				<span className="text-[10px] opacity-75">{tab.badge}</span>
																			)}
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
			<div className="border-t border-outline-variant p-3 flex flex-col gap-2">
				{isFilled(bottomContent) && <div>{bottomContent}</div>}

				{/* The button that collapses the panel into a navigation rail */}
				<button
					type="button"
					{...pressable("button")}
					onClick={toggleCollapse}
					title={isCollapsed ? t("sidebar.expand") : t("sidebar.collapse")}
					className="flex w-full items-center justify-center gap-2 rounded-control border border-outline-variant bg-surface py-2 text-xs font-semibold text-on-surface hover:bg-surface-container transition-colors"
				>
					{isCollapsed ? (
						<PanelLeftOpen className="h-4 w-4 text-on-surface-variant" />
					) : (
						<>
							<PanelLeftClose className="h-4 w-4 text-on-surface-variant" />
							<span>{t("sidebar.collapse")}</span>
						</>
					)}
				</button>
			</div>
		</aside>
	);
}
