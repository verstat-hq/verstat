import { useTranslation } from "@verstat/i18n";
import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { pressable } from "../../press/index.js";
import { BottomSheet } from "../../primitives/feedback/BottomSheet/index.js";
import { cn } from "../../utils/cn.js";
import type { NavWorkspaceItem } from "../DesktopSidebar/index.js";
import { isFilled, renderSlot } from "../slot.js";

/** What the system menu gives its content when the content is a function. */
export interface SystemMenuSlotState {
	/** Closes the menu: for an item of the content that leads elsewhere, such as to the profile. */
	close: () => void;
}

/**
 * The content of the system menu, which the application fills: a node, or a function that gets
 * the way to close the menu.
 */
export type SystemMenuSlot = ReactNode | ((state: SystemMenuSlotState) => ReactNode);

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
	/** Hides the tenant's workspaces. */
	hideNavigation?: boolean;
	/**
	 * The content of the menu, above the buttons of the workspaces: a slot of the application, such
	 * as the tile of the user, a switcher of a tenant, the switches of the theme and the language.
	 */
	children?: SystemMenuSlot;
}

/**
 * SystemMenuSheet — the one system menu of an application on a phone, on the kit's own
 * `BottomSheet`. The frame is the kit's — the sheet, its heading and the buttons of the workspaces
 * at the very bottom, within reach of the thumb — and the content above them is the application's.
 * The frame draws no switch of the theme or of the language, no search, no tile and no version.
 */
export function SystemMenuSheet({
	open,
	onClose,
	workspaces,
	activeWorkspaceId,
	onSelectWorkspace,
	hideNavigation,
	children,
}: SystemMenuSheetProps) {
	const { t } = useTranslation("ui");
	const content = renderSlot(children, { close: onClose });

	return (
		<BottomSheet open={open} onClose={onClose} title={t("systemMenu.title")}>
			<div className="space-y-5 select-none">
				{/* 1. The content of the application */}
				{isFilled(content) && <div>{content}</div>}

				{/* 2. The switcher of workspaces, at the very bottom, within reach of the thumb.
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
										{...pressable("item")}
										onClick={() => {
											onSelectWorkspace?.(ws.id);
											onClose();
										}}
										className={cn(
											"flex items-center justify-between rounded-control border p-3 text-left transition-colors",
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
			</div>
		</BottomSheet>
	);
}
