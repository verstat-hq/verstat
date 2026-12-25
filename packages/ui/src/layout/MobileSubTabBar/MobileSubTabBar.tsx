import { useTranslation } from "@verstat/i18n";
import { useEffect, useRef } from "react";
import { pressable } from "../../press/index.js";
import { COUNT_TEXT } from "../../primitives/display/Count/index.js";
import { SEGMENT_TRACK, segmentVariants } from "../../primitives/selectors/segment-variants.js";
import { cn } from "../../utils/cn.js";
import type { NavTabItem } from "../DesktopSidebar/index.js";

export interface MobileSubTabBarProps {
	/** The tabs of the active module. */
	tabs?: NavTabItem[];
	/** The active tab. */
	activeTabId?: string;
	/** Called when a tab is chosen. */
	onSelectTab: (tabId: string) => void;
	/** How the bar looks: 'segmented' (the default) or 'underline'. */
	variant?: "segmented" | "underline";
	/** Additional CSS classes. */
	className?: string;
}

/**
 * MobileSubTabBar — the horizontal, scrolling bar of the tabs of the active module, on a phone.
 * It stands right under MobileTopHeader.
 * Its variants:
 * - 'segmented': segments on a common floating track;
 * - 'underline': plain text tabs, the active one underlined in the accent color.
 */
export function MobileSubTabBar({
	tabs,
	activeTabId,
	onSelectTab,
	variant = "segmented",
	className,
}: MobileSubTabBarProps) {
	const { t } = useTranslation("ui");
	const navRef = useRef<HTMLElement>(null);
	const activeTabRef = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		if (!activeTabId) return;

		const timer = setTimeout(() => {
			if (activeTabRef.current && navRef.current) {
				const container = navRef.current;
				const activeEl = activeTabRef.current;

				const targetLeft =
					activeEl.offsetLeft - container.offsetWidth / 2 + activeEl.offsetWidth / 2;

				container.scrollTo({
					left: Math.max(0, targetLeft),
					behavior: "smooth",
				});
			}
		}, 0);

		return () => clearTimeout(timer);
	}, [activeTabId]);

	if (!tabs || tabs.length <= 1) return null;

	const isUnderline = variant === "underline";

	return (
		<div
			className={cn(
				"w-full shrink-0 bg-ground/90 backdrop-blur-md select-none touch-pan-x",
				isUnderline
					? "pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))]"
					: "py-1.5 pr-[max(0.75rem,env(safe-area-inset-right))] pl-[max(0.75rem,env(safe-area-inset-left))]",
			)}
		>
			<nav
				ref={navRef}
				aria-label={t("nav.moduleTabs")}
				className={cn(
					"flex w-full items-center overflow-x-auto no-scrollbar",
					isUnderline ? "gap-6" : cn("gap-0.5", SEGMENT_TRACK),
					className,
				)}
			>
				{tabs.map((tab) => {
					const isActive = tab.id === activeTabId;

					return (
						<button
							key={tab.id}
							ref={isActive ? activeTabRef : null}
							type="button"
							{...pressable("item")}
							onClick={() => onSelectTab(tab.id)}
							aria-current={isActive ? "page" : undefined}
							className={
								isUnderline
									? cn(
											"flex min-h-touch shrink-0 items-center gap-1.5 whitespace-nowrap rounded-t-compact text-body transition-colors [--press-inset:0px_-0.5rem]",
											isActive
												? "font-semibold text-primary after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-pill after:bg-primary"
												: "font-medium text-on-surface-variant hover:text-on-surface",
										)
									: segmentVariants({ size: "md", isActive })
							}
						>
							<span>{tab.label}</span>
							{/* `Boolean`, not the count itself: React draws `0 && …` as a bare zero. */}
							{Boolean(tab.badge) && (
								<span className={cn(COUNT_TEXT, isActive && !isUnderline && "text-on-surface")}>
									{tab.badge}
								</span>
							)}
						</button>
					);
				})}
			</nav>
		</div>
	);
}
