import { useTranslation } from "@verstat/i18n";
import { Moon, Sun } from "lucide-react";
import { pressable } from "../../press/index.js";
import { useTheme } from "../../theme/ThemeContext.js";
import { cn } from "../../utils/cn.js";

export interface ThemeToggleProps {
	/** Collapsed: the icon alone, for the navigation rail. */
	collapsed?: boolean;
	/**
	 * How the button looks: `button` — the icon and the short name of the theme; `icon` — the
	 * icon alone; `full` — the icon and the full name of the theme.
	 */
	variant?: "button" | "icon" | "full";
	/** Additional CSS classes. */
	className?: string;
}

/**
 * ThemeToggle — the one switch of the theme, light or dark.
 * It works through ThemeContext, which keeps the theme in localStorage, and takes its labels from
 * the dictionary of the kit through @verstat/i18n.
 */
export function ThemeToggle({
	collapsed = false,
	variant = "button",
	className,
}: ThemeToggleProps) {
	const { isDark, toggleTheme } = useTheme();
	const { t } = useTranslation("ui");

	const labelFull = isDark ? t("theme.dark") : t("theme.light");
	const labelShort = isDark ? t("theme.darkShort") : t("theme.lightShort");
	const titleText = isDark ? t("theme.toggleLight") : t("theme.toggleDark");

	if (collapsed || variant === "icon") {
		return (
			<button
				type="button"
				{...pressable("button")}
				onClick={toggleTheme}
				title={titleText}
				aria-label={titleText}
				className={cn(
					"flex h-9 w-9 items-center justify-center rounded-control border border-outline-variant bg-surface text-on-surface hover:bg-surface-container transition-colors shadow-xs",
					className,
				)}
			>
				{isDark ? (
					<Moon className="h-4 w-4 text-tertiary" />
				) : (
					<Sun className="h-4 w-4 text-primary" />
				)}
			</button>
		);
	}

	return (
		<button
			type="button"
			{...pressable("button")}
			onClick={toggleTheme}
			title={titleText}
			aria-label={titleText}
			className={cn(
				"flex items-center justify-center gap-2 rounded-control border border-outline-variant bg-surface px-3 py-2 text-xs font-semibold text-on-surface hover:bg-surface-container transition-colors shadow-xs select-none",
				className,
			)}
		>
			{isDark ? (
				<Moon className="h-4 w-4 text-tertiary shrink-0" />
			) : (
				<Sun className="h-4 w-4 text-primary shrink-0" />
			)}
			<span>{variant === "full" ? labelFull : labelShort}</span>
		</button>
	);
}
