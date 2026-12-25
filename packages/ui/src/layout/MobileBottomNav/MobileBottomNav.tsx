import { useTranslation } from "@verstat/i18n";
import { type TouchEvent, useRef } from "react";
import { pressable } from "../../press/index.js";
import { IconCount } from "../../primitives/display/Count/index.js";
import { cn } from "../../utils/cn.js";
import type { NavModuleItem } from "../DesktopSidebar/index.js";
import { MODULE_LIMIT } from "../module-limit.js";

export interface MobileBottomNavProps {
	/** The modules of the current workspace: up to 5 are shown. */
	modules: NavModuleItem[];
	/** The active module. */
	activeModuleId: string;
	/** Called when a module is chosen. */
	onSelectModule: (moduleId: string) => void;
	/** Called on a swipe up, or a tap on the handle that opens the system menu. */
	onOpenSystemMenu?: () => void;
	/** Additional CSS classes. */
	className?: string;
}

/**
 * MobileBottomNav — the bottom navigation of a phone, up to 5 modules.
 * It stands in the flow of its parent: `AppShell` fixes it to the bottom of the window. It keeps
 * clear of the safe areas of the screen itself.
 * It has a visible handle `—`, and a swipe up opens the system menu (`SystemMenuSheet`).
 */
export function MobileBottomNav({
	modules,
	activeModuleId,
	onSelectModule,
	onOpenSystemMenu,
	className,
}: MobileBottomNavProps) {
	const { t } = useTranslation("ui");
	// Where a touch started, to detect a swipe up that opens the system menu.
	const touchStartYRef = useRef<number | null>(null);

	function handleTouchStart(e: TouchEvent<HTMLDivElement>) {
		// A `touchstart` always carries the touch that started it.
		touchStartYRef.current = e.touches[0]!.clientY;
	}

	function handleTouchEnd(e: TouchEvent<HTMLDivElement>) {
		if (touchStartYRef.current === null) return;
		// A `touchend` always carries the touch that ended.
		const touchEndY = e.changedTouches[0]!.clientY;
		const deltaY = touchStartYRef.current - touchEndY;

		// A swipe up of more than 40 px opens the system menu.
		if (deltaY > 40 && onOpenSystemMenu) {
			if (typeof navigator !== "undefined" && "vibrate" in navigator) {
				try {
					navigator.vibrate(15);
				} catch {
					// The browser may block vibration; that is ignored.
				}
			}
			onOpenSystemMenu();
		}
		touchStartYRef.current = null;
	}

	// At most 5 modules: `AppShell` writes an error for a workspace of more, in development.
	const displayModules = modules.slice(0, MODULE_LIMIT);

	return (
		<nav
			onTouchStart={handleTouchStart}
			onTouchEnd={handleTouchEnd}
			className={cn(
				"flex shrink-0 flex-col border-t bg-surface/95 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-md text-on-surface select-none touch-none",
				className,
			)}
		>
			{/* The visible handle, a hint of the swipe up */}
			<button
				type="button"
				{...pressable("cell")}
				onClick={onOpenSystemMenu}
				aria-label={t("nav.openSystemMenuSwipe")}
				className="group flex w-full items-center justify-center py-1.5"
			>
				<div className="h-1 w-9 rounded-pill bg-on-surface-variant/40 transition-colors group-hover:bg-on-surface-variant" />
			</button>

			{/* The buttons of the modules */}
			<div className="flex w-full items-center justify-around pt-0.5 pr-[max(0.5rem,env(safe-area-inset-right))] pb-1 pl-[max(0.5rem,env(safe-area-inset-left))]">
				{displayModules.map((module) => {
					const Icon = module.icon;
					const isActive = module.id === activeModuleId;

					return (
						<button
							key={module.id}
							type="button"
							{...pressable("cell")}
							onClick={() => onSelectModule(module.id)}
							aria-current={isActive ? "page" : undefined}
							className={cn(
								"flex min-w-0 flex-1 flex-col items-center justify-center rounded-control px-1 py-1 transition-colors",
								isActive ? "text-primary" : "text-on-surface-variant hover:text-on-surface",
							)}
						>
							<div className="relative">
								<Icon
									className={cn(
										"h-6 w-6 transition-transform duration-near ease-enter",
										isActive && "scale-110 stroke-[2.3]",
									)}
								/>
								{/* `Boolean`, not the count itself: React draws `0 && …` as a bare zero. */}
								{Boolean(module.badge) && (
									<IconCount tone={module.badgeTone} className="absolute -top-1.5 -right-2.5 z-10">
										{module.badge}
									</IconCount>
								)}
							</div>
							<span
								className={cn("mt-1 max-w-full truncate text-counter", !isActive && "font-medium")}
							>
								{module.label}
							</span>
						</button>
					);
				})}
			</div>
		</nav>
	);
}
