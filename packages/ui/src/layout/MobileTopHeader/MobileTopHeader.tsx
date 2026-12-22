import { useTranslation } from "@verstat/i18n";
import { Menu, Search } from "lucide-react";
import { cn } from "../../utils/cn.js";

export interface MobileTopHeaderProps {
	/** The label of the current section: not a switcher, but the answer to "where am I". */
	title?: string;
	/** Opens the system menu (SystemMenuSheet). */
	onOpenSystemMenu: () => void;
	/** Opens the search; without it, the button is not drawn. */
	onOpenSearch?: () => void;
	/**
	 * A small control of the application at the right of the header, before the button of the search,
	 * such as a compact switcher of versions. It gets the height of the header and no more.
	 */
	accessory?: React.ReactNode;
	/** Additional CSS classes. */
	className?: string;
}

/**
 * MobileTopHeader — the header of an application on a phone (`layoutMode === 'mobile'`).
 * It stands in the flow, as the first row of the column of `AppShell`; what scrolls is not the page
 * but `main` under it, so the header has nothing to stick to.
 * It holds the button of the menu `☰`, the label of the current section and the button of the
 * quick search, and before that button the application's own control, when it gives one.
 *
 * There is no switcher of workspaces here: it lives in the system sheet, and only there. The search
 * is drawn only when the application gave a handler: a button that looks working and opens the
 * sheet instead of a search promises a function that isn't there.
 */
export function MobileTopHeader({
	title,
	onOpenSystemMenu,
	onOpenSearch,
	accessory,
	className,
}: MobileTopHeaderProps) {
	const { t } = useTranslation("ui");

	const searchButton = onOpenSearch ? (
		<button
			type="button"
			onClick={onOpenSearch}
			aria-label={t("nav.quickSearch")}
			className="flex h-10 w-10 items-center justify-center rounded-control text-on-surface-variant hover:bg-surface-container-high active:scale-95 transition-transform"
		>
			<Search className="h-5 w-5 stroke-[2.2]" />
		</button>
	) : null;

	return (
		<header
			className={cn(
				"flex h-14 w-full shrink-0 items-center justify-between border-b border-outline-variant/40 bg-surface/90 px-3 backdrop-blur-md text-on-surface select-none touch-none",
				className,
			)}
		>
			{/* On the left: the button of the system menu */}
			<button
				type="button"
				onClick={onOpenSystemMenu}
				aria-label={t("nav.openSystemMenu")}
				className="flex h-10 w-10 items-center justify-center rounded-control text-on-surface-variant hover:bg-surface-container-high active:scale-95 transition-transform"
			>
				<Menu className="h-6 w-6 stroke-[2.2]" />
			</button>

			{/* In the middle: the label of the current section */}
			{title && (
				<span className="truncate px-2 text-sm font-semibold text-on-surface">{title}</span>
			)}

			{/* On the right: the application's control, then the button of the quick search */}
			{accessory ? (
				<div className="flex h-10 shrink-0 items-center gap-1">
					<div className="flex h-10 items-center overflow-hidden">{accessory}</div>
					{searchButton}
				</div>
			) : (
				(searchButton ?? (
					/* A spacer as wide as the button: the label of the section stays in the middle */
					<span aria-hidden className="h-10 w-10 shrink-0" />
				))
			)}
		</header>
	);
}
