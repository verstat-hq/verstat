import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { useLayoutMode } from "../../environment/index.js";
import { cn } from "../../utils/cn.js";
import { DesktopSidebar, type NavWorkspaceItem } from "../DesktopSidebar/index.js";
import { MobileBottomNav } from "../MobileBottomNav/index.js";
import { MobileSubTabBar } from "../MobileSubTabBar/index.js";
import { MobileTopHeader } from "../MobileTopHeader/index.js";
import { SystemMenuSheet } from "../SystemMenuSheet/index.js";
import { type ScreenScrollClaim, ScreenScrollContext } from "./screen-scroll.js";

export interface AppShellProps {
	/** The whole navigation: the workspaces, their modules and tabs. */
	workspaces: NavWorkspaceItem[];
	/** The active workspace. An empty string: none is active (a screen outside the workspaces). */
	activeWorkspaceId: string;
	/** The active module. */
	activeModuleId: string;
	/** The active tab of the module. */
	activeTabId?: string;
	/** How the tabs look on a phone: 'segmented' (the default) or 'underline'. */
	mobileTabVariant?: "segmented" | "underline";
	/** Called when a workspace is chosen. */
	onSelectWorkspace?: (workspaceId: string) => void;
	/** Called when a module or a tab is chosen. */
	onSelectModule?: (workspaceId: string, moduleId: string, tabId?: string) => void;

	/** The slot of the switcher of tenants. */
	tenantSwitcher?: ReactNode;
	/**
	 * A small control in the header of a phone, at its right, such as a compact switcher of versions.
	 * A wide screen has no header, so the shell draws it only on a phone; there, `tenantSwitcher`
	 * stays in the system menu.
	 */
	mobileHeaderAccessory?: ReactNode;
	/** Hides the tenant's workspaces and modules. */
	hideNavigation?: boolean;

	/** The tile of the user's profile, as a node or as a function of the collapsed state. */
	userTile?: ReactNode;
	renderUserTile?: (collapsed: boolean) => ReactNode;
	/**
	 * The search. Until the application gives a handler, there is neither a magnifier in the header
	 * nor a search line in the sheet: a control that looks working and searches nothing promises a
	 * function that isn't there.
	 */
	onOpenSearch?: () => void;
	onSearch?: (query: string) => void;
	/** The content of the working area. */
	children: ReactNode;
	/** Additional CSS classes. */
	className?: string;
	/** The version of the application, such as 1.3.15. */
	appVersion?: string;
}

/**
 * AppShell — the one shell of the navigation of an application, which follows the device.
 * It follows `layoutMode`:
 * - on a phone, it draws MobileTopHeader, MobileBottomNav and SystemMenuSheet;
 * - on a wide screen, it draws DesktopSidebar, which collapses into a navigation rail.
 *
 * **In both layouts `main` scrolls, not the page.** The panels stand in the flow around it and
 * don't cover the content: on a phone it is a column exactly as high as the screen — the header,
 * the tabs, `main`, the bottom navigation. So what sticks to the bottom of `main`, such as a
 * floating toolbar, sits above the navigation by itself, with no manual padding for it.
 *
 * **A screen may scroll itself**, with `useScreenOwnsScroll()`: then `main` doesn't scroll, and
 * gives the screen its height. With `{ bottom: "edge" }`, the shell also removes the bottom padding
 * of `main`.
 */
export function AppShell({
	workspaces,
	activeWorkspaceId,
	activeModuleId,
	activeTabId,
	mobileTabVariant = "segmented",
	onSelectWorkspace,
	onSelectModule,
	tenantSwitcher,
	mobileHeaderAccessory,
	hideNavigation,
	userTile,
	renderUserTile,
	onOpenSearch,
	onSearch,
	children,
	className,
	appVersion,
}: AppShellProps) {
	const layoutMode = useLayoutMode();
	const [isSystemMenuOpen, setIsSystemMenuOpen] = useState(false);
	const mainRef = useRef<HTMLElement>(null);

	// How many mounted screens scroll themselves, and how many of them ask for a bottom without
	// padding. Counters, not flags: when the screen changes, the new one may claim the mode before
	// the old one releases it.
	const [screenScrollClaims, setScreenScrollClaims] = useState(0);
	const [bottomEdgeClaims, setBottomEdgeClaims] = useState(0);
	const screenScroll = useMemo<ScreenScrollClaim>(
		() => ({
			claim: ({ bottom }) => {
				const toEdge = bottom === "edge";
				setScreenScrollClaims((count) => count + 1);
				if (toEdge) setBottomEdgeClaims((count) => count + 1);
				return () => {
					setScreenScrollClaims((count) => count - 1);
					if (toEdge) setBottomEdgeClaims((count) => count - 1);
				};
			},
		}),
		[],
	);
	const screenOwnsScroll = screenScrollClaims > 0;
	// Only in the mode of the screen's own scroll: a `main` that scrolls needs its bottom padding
	// under the last row.
	const bottomToEdge = screenOwnsScroll && bottomEdgeClaims > 0;
	const content = (
		<ScreenScrollContext.Provider value={screenScroll}>{children}</ScreenScrollContext.Provider>
	);

	// An empty string means "no active workspace": that is how the screens outside the workspaces
	// look (the settings of a tenant, the profile). The navigation stays in place: `hideNavigation`
	// hides it, not the absence of an active workspace.
	const activeWorkspace = activeWorkspaceId
		? (workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0])
		: undefined;
	const activeModule = activeWorkspace?.modules.find((m) => m.id === activeModuleId);

	// A change of the section scrolls back to the top. Only `main` scrolls: the document is exactly
	// as high as the screen and has no scroll. The second reset catches the content that was drawn
	// after the first one.
	// biome-ignore lint/correctness/useExhaustiveDependencies: reset vertical scroll position whenever active route tab/module changes
	useEffect(() => {
		if (mainRef.current) {
			mainRef.current.scrollTop = 0;
		}
		const timer = setTimeout(() => {
			if (mainRef.current) {
				mainRef.current.scrollTop = 0;
			}
		}, 0);
		return () => clearTimeout(timer);
	}, [activeWorkspaceId, activeModuleId, activeTabId]);

	// The layout of a phone
	if (layoutMode === "mobile") {
		return (
			// A column exactly as high as the screen: `dvh`, not `vh` — on iOS `100vh` is higher than
			// the visible area while the bars of Safari are expanded, and the navigation at the bottom
			// of the column would go past the edge.
			<div
				className={cn("flex h-dvh flex-col overflow-hidden bg-surface text-on-surface", className)}
			>
				{/* The header of a phone: the label of the current section, no switcher of workspaces */}
				<MobileTopHeader
					title={activeModule?.label}
					onOpenSystemMenu={() => setIsSystemMenuOpen(true)}
					onOpenSearch={onOpenSearch}
					accessory={mobileHeaderAccessory}
				/>

				{/* The bar of the tabs of the active module, on a phone */}
				{!hideNavigation && activeModule?.tabs && (
					<MobileSubTabBar
						tabs={activeModule.tabs}
						activeTabId={activeTabId}
						variant={mobileTabVariant}
						onSelectTab={(tabId: string) =>
							onSelectModule?.(activeWorkspaceId, activeModuleId, tabId)
						}
					/>
				)}

				{/* The working area is the only thing that scrolls: the panels stand in the flow
				    around it, so it needs no padding for the bottom navigation. A screen that
				    scrolls itself gets its height. */}
				<main
					ref={mainRef}
					className={cn(
						"min-h-0 flex-1 p-4",
						screenOwnsScroll ? "flex min-w-0 flex-col overflow-hidden" : "overflow-y-auto",
						bottomToEdge && "pb-0",
					)}
				>
					{content}
				</main>

				{/* The bottom navigation of a phone: hidden when the user has no tenants, or with
				    hideNavigation */}
				{!hideNavigation && activeWorkspace && (
					<MobileBottomNav
						modules={activeWorkspace.modules}
						activeModuleId={activeModuleId}
						onSelectModule={(modId) => {
							const mod = activeWorkspace.modules.find((m) => m.id === modId);
							onSelectModule?.(activeWorkspaceId, modId, mod?.tabs?.[0]?.id);
						}}
						onOpenSystemMenu={() => setIsSystemMenuOpen(true)}
					/>
				)}

				{/* The one system menu */}
				<SystemMenuSheet
					open={isSystemMenuOpen}
					onClose={() => setIsSystemMenuOpen(false)}
					workspaces={workspaces}
					activeWorkspaceId={activeWorkspaceId}
					onSelectWorkspace={onSelectWorkspace}
					tenantSwitcher={tenantSwitcher}
					hideNavigation={hideNavigation}
					userTile={userTile}
					onSearch={onSearch}
					appVersion={appVersion}
				/>
			</div>
		);
	}

	// The layout of a wide screen
	return (
		<div
			className={cn("flex h-screen w-full overflow-hidden bg-surface text-on-surface", className)}
		>
			{/* The side panel */}
			<DesktopSidebar
				workspaces={workspaces}
				activeWorkspaceId={activeWorkspaceId}
				activeModuleId={activeModuleId}
				activeTabId={activeTabId}
				onSelectWorkspace={onSelectWorkspace}
				onSelectModule={onSelectModule}
				tenantSwitcher={tenantSwitcher}
				hideNavigation={hideNavigation}
				userTile={userTile}
				renderUserTile={renderUserTile}
				appVersion={appVersion}
			/>

			{/* The working area of a wide screen. A screen that scrolls itself gets its
			    height. */}
			<main
				ref={mainRef}
				className={cn(
					"relative flex-1 p-6",
					screenOwnsScroll ? "flex min-w-0 flex-col overflow-hidden" : "overflow-y-auto",
					bottomToEdge && "pb-0",
				)}
			>
				{content}
			</main>
		</div>
	);
}
