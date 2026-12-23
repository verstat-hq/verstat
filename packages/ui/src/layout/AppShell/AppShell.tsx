import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { useLayoutMode } from "../../environment/index.js";
import { cn } from "../../utils/cn.js";
import {
	DesktopSidebar,
	type NavWorkspaceItem,
	type SidebarSlot,
} from "../DesktopSidebar/index.js";
import { MobileBottomNav } from "../MobileBottomNav/index.js";
import { MobileSubTabBar } from "../MobileSubTabBar/index.js";
import { MobileTopHeader } from "../MobileTopHeader/index.js";
import { useModuleLimit } from "../module-limit.js";
import { SystemMenuSheet, type SystemMenuSlot } from "../SystemMenuSheet/index.js";
import { type ScreenScrollClaim, ScreenScrollContext } from "./screen-scroll.js";

export interface AppShellProps {
	/**
	 * The whole navigation: the workspaces, their modules and tabs. A workspace has at most five
	 * modules: a phone shows five, and in development the shell writes an error for more.
	 */
	workspaces: NavWorkspaceItem[];
	/** The active workspace. An empty string: none is active (a screen outside the workspaces). */
	activeWorkspaceId: string;
	/** The active module. */
	activeModuleId: string;
	/** The active tab of the module. */
	activeTabId?: string;
	/** How the tabs look on a phone: 'segmented' (the default) or 'underline'. */
	mobileTabVariant?: "segmented" | "underline";
	/** Called when a workspace is chosen, which only the system menu of a phone offers. */
	onSelectWorkspace?: (workspaceId: string) => void;
	/** Called when a module or a tab is chosen. */
	onSelectModule?: (workspaceId: string, moduleId: string, tabId?: string) => void;
	/** Hides the tenant's workspaces and modules. */
	hideNavigation?: boolean;

	/**
	 * The top of the side panel of a wide screen, under the logo: a slot of the application. A node,
	 * or a function of the panel's state, `{ collapsed }`.
	 */
	sidebarTop?: SidebarSlot;
	/**
	 * The bottom of the side panel of a wide screen, above the button that collapses it: a slot of
	 * the application. A node, or a function of the panel's state, `{ collapsed }`.
	 */
	sidebarBottom?: SidebarSlot;
	/**
	 * The content of the system menu of a phone, above the buttons of the workspaces: a slot of the
	 * application. A node, or a function that gets the way to close the menu, `{ close }`.
	 */
	systemMenuContent?: SystemMenuSlot;
	/**
	 * The right part of the header of a phone: a slot of the application, in the height of the
	 * header. A wide screen has no header, and doesn't draw it.
	 */
	mobileHeaderTrailing?: ReactNode;

	/** The content of the working area. */
	children: ReactNode;
	/** Additional CSS classes. */
	className?: string;
}

/**
 * AppShell — the one shell of the navigation of an application, which follows the device.
 * It follows `layoutMode`:
 * - on a phone, it draws MobileTopHeader, MobileBottomNav and SystemMenuSheet;
 * - on a wide screen, it draws DesktopSidebar, which collapses into a navigation rail.
 *
 * **The frame is the kit's, the rest is the application's.** The shell draws the navigation of the
 * tree it is given, the panels and how they open and collapse; what else stands in them — a
 * switcher of a tenant, the tile of the user, the switches of the theme and the language, a search —
 * the application puts into four slots, named by their places: `sidebarTop`, `sidebarBottom`,
 * `systemMenuContent` and `mobileHeaderTrailing`.
 *
 * **In both layouts `main` scrolls, not the page.** The panels stand in the flow around it and
 * don't cover the content: on a phone it is a column exactly as high as the screen — the header,
 * the tabs, `main`, the bottom navigation. So what sticks to the bottom of `main`, such as a
 * floating toolbar, sits above the navigation by itself, with no manual padding for it.
 *
 * **A change of the layout keeps the screen**: when a tablet is turned, or a window is narrowed, the
 * panels change around `main`, and what is in it — the text typed, the state, the focus, the scroll —
 * stays.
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
	hideNavigation,
	sidebarTop,
	sidebarBottom,
	systemMenuContent,
	mobileHeaderTrailing,
	children,
	className,
}: AppShellProps) {
	const layoutMode = useLayoutMode();
	const [isSystemMenuOpen, setIsSystemMenuOpen] = useState(false);
	const mainRef = useRef<HTMLElement>(null);
	useModuleLimit(workspaces);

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

	const isPhone = layoutMode === "mobile";

	// One tree for both layouts: the panels come and go around `main`, which keeps its place among
	// them. Two trees, one for each layout, made `main` anew when a tablet was turned, and what was
	// typed on the screen was lost.
	return (
		<div
			className={cn(
				"flex overflow-hidden bg-surface text-on-surface",
				// On a phone, a column exactly as high as the screen: `dvh`, not `vh` — on iOS `100vh` is
				// higher than the visible area while the bars of Safari are expanded, and the navigation
				// at the bottom of the column would go past the edge.
				isPhone ? "h-dvh flex-col" : "h-screen w-full",
				className,
			)}
		>
			{/* The side panel of a wide screen */}
			{!isPhone && (
				<DesktopSidebar
					workspaces={workspaces}
					activeWorkspaceId={activeWorkspaceId}
					activeModuleId={activeModuleId}
					activeTabId={activeTabId}
					onSelectModule={onSelectModule}
					hideNavigation={hideNavigation}
					top={sidebarTop}
					bottom={sidebarBottom}
				/>
			)}

			{/* The header of a phone: the label of the current section, no switcher of workspaces */}
			{isPhone && (
				<MobileTopHeader
					title={activeModule?.label}
					onOpenSystemMenu={() => setIsSystemMenuOpen(true)}
					trailing={mobileHeaderTrailing}
				/>
			)}

			{/* The bar of the tabs of the active module, on a phone */}
			{isPhone && !hideNavigation && activeModule?.tabs && (
				<MobileSubTabBar
					tabs={activeModule.tabs}
					activeTabId={activeTabId}
					variant={mobileTabVariant}
					onSelectTab={(tabId: string) =>
						onSelectModule?.(activeWorkspaceId, activeModuleId, tabId)
					}
				/>
			)}

			{/* The working area is the only thing that scrolls: the panels stand in the flow around
			    it, so it needs no padding for the bottom navigation. A screen that scrolls itself
			    gets its height. */}
			<main
				ref={mainRef}
				className={cn(
					isPhone ? "min-h-0 flex-1 p-4" : "relative flex-1 p-6",
					screenOwnsScroll ? "flex min-w-0 flex-col overflow-hidden" : "overflow-y-auto",
					bottomToEdge && "pb-0",
				)}
			>
				<ScreenScrollContext.Provider value={screenScroll}>{children}</ScreenScrollContext.Provider>
			</main>

			{/* The bottom navigation of a phone: hidden when the user has no tenants, or with
			    hideNavigation */}
			{isPhone && !hideNavigation && activeWorkspace && (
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

			{/* The one system menu, on a phone */}
			{isPhone && (
				<SystemMenuSheet
					open={isSystemMenuOpen}
					onClose={() => setIsSystemMenuOpen(false)}
					workspaces={workspaces}
					activeWorkspaceId={activeWorkspaceId}
					onSelectWorkspace={onSelectWorkspace}
					hideNavigation={hideNavigation}
				>
					{systemMenuContent}
				</SystemMenuSheet>
			)}
		</div>
	);
}
