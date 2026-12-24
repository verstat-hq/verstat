import { useTranslation } from "@verstat/i18n";
import { Menu } from "lucide-react";
import type { ReactNode } from "react";
import { pressable } from "../../press/index.js";
import { cn } from "../../utils/cn.js";
import { isFilled } from "../slot.js";

export interface MobileTopHeaderProps {
	/** The label of the current section: not a switcher, but the answer to "where am I". */
	title?: string;
	/** Opens the system menu (SystemMenuSheet). */
	onOpenSystemMenu: () => void;
	/**
	 * The right part of the header: a slot of the application, such as a compact switcher or the
	 * button of its search. It gets the height of the header and no more.
	 */
	trailing?: ReactNode;
	/** Additional CSS classes. */
	className?: string;
}

/**
 * MobileTopHeader — the header of an application on a phone (`layoutMode === 'mobile'`).
 * It stands in the flow of its parent: `AppShell` fixes it to the top of the window, with the tabs
 * under it.
 * The frame is the button of the menu `☰` and the label of the current section; its right part is
 * a slot of the application.
 *
 * There is no switcher of workspaces here: it lives in the system sheet, and only there. The frame
 * draws no search: an application that searches puts its button into the right part.
 */
export function MobileTopHeader({
	title,
	onOpenSystemMenu,
	trailing,
	className,
}: MobileTopHeaderProps) {
	const { t } = useTranslation("ui");

	return (
		<header
			className={cn(
				"flex h-14 w-full shrink-0 items-center justify-between border-b border-outline-variant/40 bg-surface/90 pr-[max(0.75rem,env(safe-area-inset-right))] pl-[max(0.75rem,env(safe-area-inset-left))] backdrop-blur-md text-on-surface select-none touch-none",
				className,
			)}
		>
			{/* On the left: the button of the system menu */}
			<button
				type="button"
				{...pressable("button")}
				onClick={onOpenSystemMenu}
				aria-label={t("nav.openSystemMenu")}
				className="flex h-10 w-10 items-center justify-center rounded-control text-on-surface-variant hover:bg-surface-container-high transition-colors"
			>
				<Menu className="h-6 w-6 stroke-[2.2]" />
			</button>

			{/* In the middle: the label of the current section */}
			{title && (
				<span className="truncate px-2 text-sm font-semibold text-on-surface">{title}</span>
			)}

			{/* On the right: the slot of the application, or a spacer as wide as the button of the
			    menu, so that the label of the section stays in the middle */}
			{isFilled(trailing) ? (
				<div className="flex h-10 shrink-0 items-center gap-1 overflow-hidden">{trailing}</div>
			) : (
				<span aria-hidden className="h-10 w-10 shrink-0" />
			)}
		</header>
	);
}
