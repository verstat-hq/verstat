import { forwardRef } from "react";
import { LanguageToggle } from "../../components/LanguageToggle/index.js";
import { ThemeToggle } from "../../components/ThemeToggle/index.js";
import { useLayoutMode } from "../../environment/useLayoutMode.js";
import { Card } from "../../primitives/display/Card/index.js";
import { Logo } from "../../primitives/display/Logo/index.js";
import { cn } from "../../utils/cn.js";
import { isFilled } from "../slot.js";

export interface StandaloneShellProps extends React.HTMLAttributes<HTMLElement> {
	/** Whose application it is. By default, `Logo` with the brand of the product; `null` leaves it out. */
	logo?: React.ReactNode;
	/**
	 * The corner at the top right. By default, the switches of the language and of the theme; `null`
	 * leaves it out. `LanguageToggle` isn't drawn where there is one language.
	 */
	actions?: React.ReactNode;
	/** The line at the bottom: a version, a link to the terms. */
	footer?: React.ReactNode;
	/**
	 * `"form"`: something to fill in. On a wide screen it stands in a card; on a phone it begins at the
	 * top and takes the whole width, so that the keyboard covers less of it.
	 * `"message"`: something to read, such as an `EmptyState`. It stands in the middle with no card.
	 */
	variant?: "form" | "message";
	/** What the page is for. Its title, an `<h1>`, is a part of it. */
	children: React.ReactNode;
}

/** The sides of a phone keep clear of its camera and of the line of the system gesture. */
const SAFE_AREA =
	"pt-[max(0.75rem,env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))]";

/** The card with nothing of a card: no ground, no shadow, and the rings of the fields aren't cut. */
const NO_CARD = "overflow-visible rounded-none bg-transparent shadow-none";

/**
 * StandaloneShell — a page that stands by itself, outside `AppShell`: signing in, an invitation, a page
 * that isn't found, a server that doesn't answer. The logo, the switches of the language and the
 * theme, and one thing in the middle.
 *
 * The content keeps its place in the tree in both layouts, and so does the card around it: when a tablet
 * is turned, the layout changes, and what a person has typed stays.
 */
export const StandaloneShell = forwardRef<HTMLElement, StandaloneShellProps>(
	({ logo, actions, footer, variant = "form", className, children, ...props }, ref) => {
		const isPhone = useLayoutMode() === "mobile";
		const isForm = variant === "form";
		const isInCard = isForm && !isPhone;

		const logoNode = logo === undefined ? <Logo size={isPhone ? "md" : "lg"} /> : logo;
		const actionsNode =
			actions === undefined ? (
				<>
					<LanguageToggle />
					<ThemeToggle variant="icon" />
				</>
			) : (
				actions
			);
		const hasLogo = isFilled(logoNode);
		const hasActions = isFilled(actionsNode);
		const hasFooter = isFilled(footer);

		return (
			<main
				ref={ref}
				className={cn(
					"min-h-dvh",
					isPhone
						? ["flex flex-col bg-surface", SAFE_AREA]
						: "grid grid-rows-[minmax(var(--md-control),auto)_1fr_minmax(var(--md-control),auto)] bg-ground p-4",
					className,
				)}
				{...props}
			>
				{/* The rows of a wide screen stay when they are empty: they hold the content in the middle. */}
				{(!isPhone || hasLogo || hasActions) && (
					<div className={cn("flex", isPhone && "min-h-control-lg items-center gap-3")}>
						{isPhone && hasLogo && <div className="min-w-0">{logoNode}</div>}
						{hasActions && (
							<div className="ml-auto flex shrink-0 items-center gap-1">{actionsNode}</div>
						)}
					</div>
				)}
				<div
					className={cn(
						!isPhone &&
							"mx-auto flex w-full max-w-sm flex-col items-center justify-center gap-6 py-6",
						isPhone && (isForm ? "pt-8" : "my-auto py-8"),
					)}
				>
					{!isPhone && hasLogo && <div className="flex max-w-full justify-center">{logoNode}</div>}
					<Card padding={isInCard ? "lg" : "none"} className={cn("w-full", !isInCard && NO_CARD)}>
						{children}
					</Card>
				</div>
				{(!isPhone || hasFooter) && (
					<div className={isPhone ? "mt-auto pt-8" : "self-end"}>
						{hasFooter && (
							<footer className="text-center text-caption text-on-surface-variant">{footer}</footer>
						)}
					</div>
				)}
			</main>
		);
	},
);

StandaloneShell.displayName = "StandaloneShell";
