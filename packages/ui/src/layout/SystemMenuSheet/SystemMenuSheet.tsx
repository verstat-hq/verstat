import { useTranslation } from "@verstat/i18n";
import { Check, Search } from "lucide-react";
import { useState } from "react";
import { getBrand } from "../../brand/brand.js";
import { LanguageToggle } from "../../components/LanguageToggle/index.js";
import { ThemeToggle } from "../../components/ThemeToggle/index.js";
import { BottomSheet } from "../../primitives/feedback/BottomSheet/index.js";
import { cn } from "../../utils/cn.js";
import type { NavWorkspaceItem } from "../DesktopSidebar/index.js";

export interface SystemMenuSheetProps {
	/** Whether the sheet of the menu is open. */
	open: boolean;
	/** Called to close it. */
	onClose: () => void;
	/** The workspaces the user can open. */
	workspaces: NavWorkspaceItem[];
	/** The active workspace. */
	activeWorkspaceId: string;
	/** Called when the workspace changes. */
	onSelectWorkspace?: (workspaceId: string) => void;
	/** The slot of the switcher of tenants. */
	tenantSwitcher?: React.ReactNode;
	/** Hides the tenant's workspaces. */
	hideNavigation?: boolean;
	/** The slot of the tile of the user's profile. */
	userTile?: React.ReactNode;
	/** Called with the query of the search. */
	onSearch?: (query: string) => void;
	/** The version of the application, such as 1.3.15. */
	appVersion?: string;
}

/**
 * SystemMenuSheet — the one system menu of an application, on the kit's own `BottomSheet`.
 * It holds the global search line, the switchers of workspaces and tenants, the switches of the
 * theme and the language, and the user's profile.
 */
export function SystemMenuSheet({
	open,
	onClose,
	workspaces,
	activeWorkspaceId,
	onSelectWorkspace,
	tenantSwitcher,
	hideNavigation,
	userTile,
	onSearch,
	appVersion,
}: SystemMenuSheetProps) {
	const { t } = useTranslation("ui");
	const [searchQuery, setSearchQuery] = useState("");

	return (
		<BottomSheet open={open} onClose={onClose} title={t("systemMenu.title")}>
			<div className="space-y-5 pb-4 select-none">
				{/* 1. The slot of the tile of the user's profile: the account */}
				{userTile && (
					<div className="space-y-2">
						<span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant px-1">
							{t("systemMenu.account")}
						</span>
						{userTile}
					</div>
				)}

				{/* 2. The settings of the interface: the theme and the language */}
				<div className="space-y-2">
					<span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant px-1">
						{t("systemMenu.settings")}
					</span>
					<div className="grid grid-cols-2 gap-2">
						<ThemeToggle variant="full" />
						<LanguageToggle variant="full" />
					</div>
				</div>

				{/* 3. The global search line: only when something does the search */}
				{onSearch && (
					<div className="relative">
						<Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
						<input
							type="text"
							value={searchQuery}
							onChange={(e) => {
								setSearchQuery(e.target.value);
								onSearch(e.target.value);
							}}
							placeholder={t("systemMenu.searchPlaceholder")}
							className="w-full rounded-control border border-outline-variant bg-surface-container pl-10 pr-4 py-2.5 text-xs text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:bg-surface focus:outline-none focus:ring-1 focus:ring-primary transition-all"
						/>
					</div>
				)}

				{/* 4. The slot of the switcher of tenants */}
				{tenantSwitcher && <div className="w-full">{tenantSwitcher}</div>}

				{/* 5. The switcher of workspaces, at the very bottom, within reach of the thumb.
				     A degenerate level is not shown: a control with one item has nothing to
				     switch. */}
				{!hideNavigation && workspaces.length > 1 && (
					<div className="space-y-2">
						<span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant px-1">
							{t("systemMenu.workspaces")}
						</span>
						<div className="grid grid-cols-2 gap-2">
							{workspaces.map((ws) => {
								const isActive = ws.id === activeWorkspaceId;
								return (
									<button
										key={ws.id}
										type="button"
										onClick={() => {
											onSelectWorkspace?.(ws.id);
											onClose();
										}}
										className={cn(
											"flex items-center justify-between rounded-control border p-3 text-left transition-all",
											isActive
												? "border-primary bg-primary-container text-on-primary-container font-bold"
												: "border-outline-variant bg-surface text-on-surface hover:bg-surface-container",
										)}
									>
										<span className="truncate text-xs">{ws.label}</span>
										{isActive && <Check className="h-4 w-4 text-primary shrink-0" />}
									</button>
								);
							})}
						</div>
					</div>
				)}

				{/* 6. The version of the application */}
				{appVersion && (
					<div className="pt-2 text-center text-[11px] font-medium text-on-surface-variant/70">
						{getBrand().name} v{appVersion}
					</div>
				)}
			</div>
		</BottomSheet>
	);
}
