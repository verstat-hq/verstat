import * as Popover from "@radix-ui/react-popover";
import {
	getSupportedLanguages,
	type LanguageCode,
	toAppLanguage,
	useTranslation,
} from "@verstat/i18n";
import { Globe } from "lucide-react";
import { useState } from "react";
import { pressable } from "../../press/index.js";
import {
	QUIET_BUTTON,
	QUIET_BUTTON_ICON,
	QUIET_BUTTON_TEXT,
} from "../../primitives/actions/quiet-button.js";
import { MenuRow } from "../../primitives/menu/MenuRow.js";
import { MENU_PANEL, MENU_ROWS } from "../../primitives/menu/menu-variants.js";
import { capitalizeFirst } from "../../utils/capitalize-first.js";
import { cn } from "../../utils/cn.js";
import { usePortalContainer } from "../../utils/use-portal-container.js";

export interface LanguageToggleProps {
	/** Collapsed: the icon alone, for the navigation rail. */
	collapsed?: boolean;
	/**
	 * How the button looks: `button` — the icon and the short label of the current language; `icon`
	 * — the icon alone; `full` — the icon and the name of the current language.
	 */
	variant?: "button" | "icon" | "full";
	/** Additional CSS classes. */
	className?: string;
	/** Called with the code of the language the user chose. */
	onChangeLanguage?: (lang: LanguageCode) => void;
}

/** What a product sets for every `LanguageToggle` of its application. */
export interface LanguageToggleConfig {
	/**
	 * The short labels of languages on the button, by the code of the language: `{ uk: "UA" }`. A
	 * language without one shows its code in capitals: `UK`, `EN`, `KK`.
	 */
	shortLabels: Partial<Record<LanguageCode, string>>;
}

let languageToggleConfig: LanguageToggleConfig = { shortLabels: {} };

/**
 * Sets the short labels of languages for every `LanguageToggle` of the application. Called once, at
 * the start of the application, as `configureBrand` is; a second call replaces the setting.
 *
 * A setting, not a prop: the labels are the product's, one set for every switch of the language it
 * draws, wherever it puts one.
 */
export function configureLanguageToggle(config: LanguageToggleConfig): void {
	languageToggleConfig = config;
}

/**
 * The name of a language in itself, as `Intl` gives it, with its first letter in capitals by the
 * rules of that language: `uk` → "Українська", `kk` → "Қазақ тілі", and `ka` stays "ქართული". A
 * code that `Intl` can't name shows in capitals.
 */
function languageName(code: LanguageCode): string {
	try {
		const name = new Intl.DisplayNames([code], { type: "language", fallback: "none" }).of(code);
		if (name) return capitalizeFirst(name, code);
	} catch {
		// Not a language tag: `Intl` refuses it with a `RangeError`.
	}
	return code.toUpperCase();
}

/** The short label of a language on the button: the product's own, or the code in capitals. */
function shortLabel(code: LanguageCode): string {
	return languageToggleConfig.shortLabels[code] ?? code.toUpperCase();
}

/**
 * LanguageToggle — the choice of the language of the interface, from the product's set.
 *
 * The component knows no particular language: it reads the set from the instance of i18next, the
 * one the product declared in `setupI18n`. The button shows the current language, and the list the
 * whole set; with a set of one language there is nothing to choose, and the component is not drawn.
 *
 * Each language is named in itself, by `Intl`, whatever the language of the interface: a person who
 * doesn't read the current language still finds theirs in the list. The short label on the button
 * is the code of the language in capitals, unless the product set its own with
 * `configureLanguageToggle`.
 *
 * The choice is saved by the detector of i18next (`caches: ["localStorage"]`); the component keeps
 * no record of its own in storage.
 */
export function LanguageToggle({
	collapsed = false,
	variant = "button",
	className,
	onChangeLanguage,
}: LanguageToggleProps) {
	const { t, i18n } = useTranslation("ui");
	const [open, setOpen] = useState(false);
	/**
	 * The node of the button is kept in state, not in a `ref`: the container of the portal is needed
	 * at the first render of the list already, and a `ref` causes no render.
	 */
	const [triggerEl, setTriggerEl] = useState<HTMLButtonElement | null>(null);
	/**
	 * Inside the system sheet, the list goes into a portal in the sheet itself, not in `body` (as in
	 * `Select`). The sheet is a modal layer: it blocks the events outside its content, and a list
	 * sent into `body` opened on a phone but took no touches — from the outside it looked like
	 * "tapped, and nothing happened".
	 */
	const portalContainer = usePortalContainer(triggerEl);

	const languages = getSupportedLanguages(i18n);
	if (languages.length < 2) return null;

	// The set has at least two languages here, so the first one is there.
	const current = toAppLanguage(i18n.resolvedLanguage ?? i18n.language) ?? languages[0]!;

	function choose(lang: LanguageCode) {
		setOpen(false);
		if (lang === current) return;
		void i18n.changeLanguage(lang);
		onChangeLanguage?.(lang);
	}

	const iconOnly = collapsed || variant === "icon";
	const titleText = t("language.toggle");

	return (
		<Popover.Root open={open} onOpenChange={setOpen}>
			<Popover.Trigger asChild>
				<button
					ref={setTriggerEl}
					type="button"
					{...pressable("button")}
					title={titleText}
					aria-label={iconOnly ? `${titleText}: ${languageName(current)}` : titleText}
					aria-haspopup="menu"
					className={cn(QUIET_BUTTON, iconOnly ? QUIET_BUTTON_ICON : QUIET_BUTTON_TEXT, className)}
				>
					<Globe className="h-4 w-4 shrink-0" />
					{!iconOnly && (
						<span>{variant === "full" ? languageName(current) : shortLabel(current)}</span>
					)}
				</button>
			</Popover.Trigger>
			<Popover.Portal container={portalContainer}>
				<Popover.Content
					role="menu"
					aria-label={titleText}
					align="start"
					sideOffset={4}
					collisionPadding={8}
					className={cn("z-[60] min-w-40", MENU_PANEL, MENU_ROWS)}
				>
					{languages.map((lang) => (
						<MenuRow
							key={lang}
							role="menuitemradio"
							aria-checked={lang === current}
							chosen={lang === current}
							lang={lang}
							onClick={() => choose(lang)}
						>
							{languageName(lang)}
						</MenuRow>
					))}
				</Popover.Content>
			</Popover.Portal>
		</Popover.Root>
	);
}
