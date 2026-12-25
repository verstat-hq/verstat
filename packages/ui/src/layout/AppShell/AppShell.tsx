import { type CSSProperties, type ReactNode, useContext, useMemo, useRef, useState } from "react";
import { useLayoutMode } from "../../environment/index.js";
import { useToastLandmark } from "../../primitives/feedback/Toast/toast-place.js";
import { cn } from "../../utils/cn.js";
import { PageInsetsContext } from "../../utils/page-insets.js";
import { useBothRefs } from "../../utils/use-both-refs.js";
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
import {
	type ShellScroller,
	useKeyboardOpen,
	usePageScrollPadding,
	usePanelHeight,
	useScrollPlace,
	useStickyAfterKeyboard,
} from "./page-scroll.js";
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
 * **On a phone the page scrolls**, as in any site: so the bars of Safari collapse, a tap on the status
 * bar takes the page to the top, and a pull refreshes it at its very top only. The header with the
 * tabs and the bottom navigation are fixed to the window; `main` keeps the content clear of them by
 * their measured heights, and what sticks to the edges of the page takes the heights from
 * `--app-shell-top` and `--app-shell-bottom`, as `FloatingToolbar` does. While the on-screen keyboard
 * is open, the navigation hides.
 *
 * **On a wide screen `main` scrolls**, beside the side panel, and so it does in a shell inside
 * another shell, such as a stand: there it is a column of its own height, with nothing fixed.
 *
 * **A change of the layout keeps the screen**: when a tablet is turned, or a window is narrowed, the
 * panels change around `main`, and what is in it — the text typed, the state, the focus, the scroll —
 * stays.
 *
 * **A screen may scroll itself**, with `useScreenOwnsScroll()`: then neither the page nor `main`
 * scrolls, the shell is a column as high as the screen, and `main` gives the screen its height. With
 * `{ bottom: "edge" }`, the shell also removes the bottom padding of `main`. A screen that is scrolled
 * by the shell asks for that by `useScreenReachesBottom()`.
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

	// How many mounted screens scroll themselves, and how many ask for a bottom without padding.
	// Counters, not flags: when the screen changes, the new one may claim the mode before the old one
	// releases it.
	const [screenScrollClaims, setScreenScrollClaims] = useState(0);
	const [bottomEdgeClaims, setBottomEdgeClaims] = useState(0);
	const screenScroll = useMemo<ScreenScrollClaim>(
		() => ({
			claim: ({ ownsScroll, bottom }) => {
				const toEdge = bottom === "edge";
				if (ownsScroll) setScreenScrollClaims((count) => count + 1);
				if (toEdge) setBottomEdgeClaims((count) => count + 1);
				return () => {
					if (ownsScroll) setScreenScrollClaims((count) => count - 1);
					if (toEdge) setBottomEdgeClaims((count) => count - 1);
				};
			},
		}),
		[],
	);
	const screenOwnsScroll = screenScrollClaims > 0;
	const bottomToEdge = bottomEdgeClaims > 0;

	// An empty string means "no active workspace": that is how the screens outside the workspaces
	// look (the settings of a tenant, the profile). The navigation stays in place: `hideNavigation`
	// hides it, not the absence of an active workspace.
	const activeWorkspace = activeWorkspaceId
		? (workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0])
		: undefined;
	const activeModule = activeWorkspace?.modules.find((m) => m.id === activeModuleId);

	const isPhone = layoutMode === "mobile";
	// A shell inside another one is a part of its page, such as a stand: it doesn't scroll the page
	// and fixes nothing to the window.
	const isNested = useContext(ScreenScrollContext) !== null;
	const scroller: ShellScroller = screenOwnsScroll
		? "screen"
		: isPhone && !isNested
			? "page"
			: "main";
	const pageScrolls = scroller === "page";

	const [topRef, topHeight] = usePanelHeight();
	const [bottomPanelRef, bottomHeight] = usePanelHeight();
	// A toast stands at the left of the working area, over the navigation of a phone.
	const areaRef = useBothRefs(mainRef, useToastLandmark("area", !isNested));
	const bottomRef = useBothRefs(bottomPanelRef, useToastLandmark("bar"));
	const keyboardOpen = useKeyboardOpen(pageScrolls);
	useStickyAfterKeyboard(keyboardOpen);
	// What the fixed panels cover at this moment.
	const coveredTop = pageScrolls ? topHeight : 0;
	const coveredBottom = pageScrolls && !keyboardOpen ? bottomHeight : 0;
	const pageInsets = useMemo(
		() => ({ top: coveredTop, bottom: coveredBottom }),
		[coveredTop, coveredBottom],
	);
	usePageScrollPadding(pageScrolls, coveredTop, coveredBottom);
	useScrollPlace(scroller, [activeWorkspaceId, activeModuleId, activeTabId].join("/"), mainRef);

	// One tree for both layouts: the panels come and go around `main`, which keeps its place among
	// them. Two trees, one for each layout, made `main` anew when a tablet was turned, and what was
	// typed on the screen was lost.
	return (
		<div
			className={cn(
				"flex bg-ground text-on-surface",
				// A column exactly as high as the screen, where the page doesn't scroll on a phone: `dvh`,
				// not `vh` — on iOS `100vh` is higher than the visible area while the bars of Safari are
				// expanded, and the navigation at the bottom of the column would go past the edge.
				isPhone && (pageScrolls ? "min-h-dvh flex-col" : "h-dvh flex-col overflow-hidden"),
				!isPhone && "h-screen w-full overflow-hidden",
				className,
			)}
			// Always set, zero included: a shell inside another one must not take the outer one's.
			style={
				{
					"--app-shell-top": `${coveredTop}px`,
					"--app-shell-bottom": `${coveredBottom}px`,
				} as CSSProperties
			}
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

			{/* The top of a phone, over the page. `fixed`, as the navigation is: it stays in the window
			    whatever happens to the page under it, such as a library of dialogs that fixes the
			    `body` while a dialog is open. */}
			{isPhone && (
				<div ref={topRef} className={pageScrolls ? "fixed inset-x-0 top-0 z-40" : "shrink-0"}>
					{/* The label of the current section, no switcher of workspaces */}
					<MobileTopHeader
						title={activeModule?.label}
						onOpenSystemMenu={() => setIsSystemMenuOpen(true)}
						trailing={mobileHeaderTrailing}
					/>
					{/* The bar of the tabs of the active module */}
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
				</div>
			)}

			{/* The working area. Where the page scrolls, it only keeps the content clear of the fixed
			    panels: by the height of the navigation even while the keyboard hides it, so that the
			    content doesn't jump. A screen that scrolls itself gets its height. */}
			<main
				ref={areaRef}
				data-own-scroll={(isPhone && screenOwnsScroll) || undefined}
				className={cn(
					// The sides keep clear of the camera of a phone turned sideways.
					isPhone
						? "min-h-0 flex-1 py-4 pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))]"
						: "relative flex-1 p-6",
					// A column, for the screen to stretch in.
					(scroller === "screen" || bottomToEdge) && "flex min-w-0 flex-col",
					scroller === "screen" && "overflow-hidden",
					scroller === "main" && "overflow-y-auto",
					bottomToEdge && "pb-0",
				)}
				style={
					pageScrolls
						? {
								paddingTop: `calc(${topHeight}px + 1rem)`,
								paddingBottom: bottomToEdge ? bottomHeight : `calc(${bottomHeight}px + 1rem)`,
							}
						: undefined
				}
			>
				<ScreenScrollContext.Provider value={screenScroll}>
					<PageInsetsContext.Provider value={pageInsets}>{children}</PageInsetsContext.Provider>
				</ScreenScrollContext.Provider>
			</main>

			{/* The bottom navigation of a phone: hidden when the user has no tenants, or with
			    hideNavigation */}
			{isPhone && !hideNavigation && activeWorkspace && (
				<div
					ref={bottomRef}
					className={
						pageScrolls
							? cn("fixed inset-x-0 bottom-0 z-40", keyboardOpen && "invisible")
							: "shrink-0"
					}
				>
					<MobileBottomNav
						modules={activeWorkspace.modules}
						activeModuleId={activeModuleId}
						onSelectModule={(modId) => {
							const mod = activeWorkspace.modules.find((m) => m.id === modId);
							onSelectModule?.(activeWorkspaceId, modId, mod?.tabs?.[0]?.id);
						}}
						onOpenSystemMenu={() => setIsSystemMenuOpen(true)}
					/>
				</div>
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
