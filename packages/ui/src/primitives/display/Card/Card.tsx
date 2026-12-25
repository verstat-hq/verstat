import { Slot } from "@radix-ui/react-slot";
import { createContext, forwardRef, useContext, useEffect, useId, useState } from "react";
import { COVER_ATTRIBUTE, isOwnControl, isTextSelected } from "../../../press/controls.js";
import { pressable } from "../../../press/index.js";
import { cn } from "../../../utils/cn.js";
import { cva, type VariantProps } from "../../../utils/variants.js";

/* ================================
 * Card (the container)
 * ================================ */

type CardPadding = "none" | "sm" | "md" | "lg";

interface CardContextValue {
	/**
	 * The card's current padding, for its nested parts (Card.Media in particular), so that a
	 * full-bleed media compensates exactly the padding set on the Card.
	 */
	padding: CardPadding;
	/** The id of the title, by which an interactive card is named. */
	titleId?: string;
	/** Tells the card that its title is there, or no longer is. */
	onTitleChange?: (hasTitle: boolean) => void;
}

const CardContext = createContext<CardContextValue>({ padding: "md" });

const cardVariants = cva("rounded-container overflow-hidden transition-colors", {
	variants: {
		variant: {
			elevated: "bg-surface shadow-panel",
			filled: "bg-surface-container-highest",
			outlined: "bg-surface border border-outline-variant",
		},
		padding: {
			none: "",
			sm: "p-3",
			md: "p-4",
			lg: "p-6",
		},
	},
	defaultVariants: {
		variant: "elevated",
		padding: "md",
	},
});

interface CardProps
	extends React.HTMLAttributes<HTMLDivElement>,
		VariantProps<typeof cardVariants> {
	/**
	 * A clickable card: a press anywhere on it calls `onClick`, and it answers the press. A button or
	 * a link inside does its own, and is not a press on the card.
	 */
	interactive?: boolean;

	/** The Radix pattern of rendering as another element */
	asChild?: boolean;
}

/**
 * The ring of the focus of a clickable card, when the card itself takes it, as a link does.
 *
 * It goes along the edges inside the card, not around it: a row of `VirtualList`, or whatever else
 * the card fills to the edges and that cuts what goes past them, would leave only its corners. And it
 * is a layer over the content, not an outline of the card: a positioned picture at the edge, such as
 * one with `absolute inset-0`, would cover an outline.
 */
const FOCUS_RING =
	"focus-visible:outline-none focus-visible:after:pointer-events-none focus-visible:after:absolute focus-visible:after:inset-0 focus-visible:after:rounded-[inherit] focus-visible:after:border-2 focus-visible:after:border-primary";

/** The same ring on the card while its own button has the focus: positioned content would cover one on the button. */
const COVER_FOCUS_RING =
	"has-[>[data-press-cover]:focus-visible]:after:pointer-events-none has-[>[data-press-cover]:focus-visible]:after:absolute has-[>[data-press-cover]:focus-visible]:after:inset-0 has-[>[data-press-cover]:focus-visible]:after:rounded-[inherit] has-[>[data-press-cover]:focus-visible]:after:border-2 has-[>[data-press-cover]:focus-visible]:after:border-primary";

/** The attributes that say what a clickable card is and does: they belong to its button, not to the box. */
function splitAccess(
	props: React.HTMLAttributes<HTMLDivElement>,
): [React.HTMLAttributes<HTMLElement>, React.HTMLAttributes<HTMLDivElement>] {
	const isAccess = (name: string) =>
		name === "role" || name === "tabIndex" || name.startsWith("aria-");
	const entries = Object.entries(props);
	return [
		Object.fromEntries(entries.filter(([name]) => isAccess(name))),
		Object.fromEntries(entries.filter(([name]) => !isAccess(name))),
	];
}

/**
 * A clickable card: a box with a button over it, not a button around its content.
 *
 * What stands inside a button is only its text to a screen reader, so the buttons of the card would
 * be out of reach, and a press on them would press the card as well. The button here has no look and
 * lets the pointer through: it is for the keyboard and the screen reader, and the pointer presses the
 * box, wherever it isn't on a control inside.
 */
const ClickableCard = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
	({ className, onClick, children, id, ...props }, ref) => {
		const { padding } = useContext(CardContext);
		const ownId = useId();
		const [hasTitle, setHasTitle] = useState(false);
		const [access, rest] = splitAccess(props);
		const boxId = id ?? ownId;
		const titleId = `${ownId}title`;

		return (
			<CardContext.Provider value={{ padding, titleId, onTitleChange: setHasTitle }}>
				{/* biome-ignore lint/a11y/noStaticElementInteractions: the button inside is what is pressed; the box only takes the pointer in its place */}
				{/* biome-ignore lint/a11y/useKeyWithClickEvents: a press of the button from the keyboard comes here as a click */}
				<div
					ref={ref}
					id={boxId}
					className={cn(COVER_FOCUS_RING, className)}
					onClick={(event) => {
						const card = event.currentTarget;
						if (isOwnControl(event.target, card)) return;
						// From the keyboard the click comes from the button, whatever is selected.
						if (event.target instanceof HTMLButtonElement || !isTextSelected(card))
							onClick?.(event);
					}}
					{...rest}
				>
					<button
						type="button"
						{...{ [COVER_ATTRIBUTE]: "" }}
						aria-labelledby={access["aria-label"] ? undefined : hasTitle ? titleId : boxId}
						{...access}
					/>
					{children}
				</div>
			</CardContext.Provider>
		);
	},
);

ClickableCard.displayName = "ClickableCard";

const CardRoot = forwardRef<HTMLDivElement, CardProps>(
	({ className, variant, padding, interactive = false, asChild = false, ...props }, ref) => {
		const Comp = asChild ? Slot : interactive ? ClickableCard : "div";

		return (
			<CardContext.Provider value={{ padding: padding ?? "md" }}>
				<Comp
					ref={ref}
					// With asChild, the child itself, a link or a button, is what is pressed.
					{...(interactive && pressable("card"))}
					// By it a window learns that panels lie in it, and becomes their ground.
					data-panel={variant === "elevated" || !variant ? "" : undefined}
					className={cn(
						cardVariants({ variant, padding }),
						// The color changes under the pointer, not the shadow: a deeper one is that of a menu.
						interactive && [
							variant === "filled" ? "hover:bg-surface-container-high" : "hover:bg-surface-hover",
							FOCUS_RING,
						],
						className,
					)}
					{...props}
				/>
			</CardContext.Provider>
		);
	},
);

CardRoot.displayName = "Card";

/* ================================
 * Card.Header
 * ================================ */

interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
	/** The title */
	title?: string;
	/** The subtitle */
	subtitle?: string;
	/** An element on the right: a button, an icon, a menu */
	action?: React.ReactNode;
	/** An avatar or an icon on the left */
	avatar?: React.ReactNode;
}

const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
	({ className, title, subtitle, action, avatar, children, ...props }, ref) => {
		const { titleId, onTitleChange } = useContext(CardContext);
		const hasTitle = Boolean(title);

		useEffect(() => {
			if (!hasTitle) return;
			onTitleChange?.(true);
			return () => onTitleChange?.(false);
		}, [hasTitle, onTitleChange]);

		return (
			<div ref={ref} className={cn("flex items-center gap-3", className)} {...props}>
				{avatar && <div className="shrink-0">{avatar}</div>}

				<div className="flex-1 min-w-0">
					{title && (
						<h3 id={titleId} className="font-title text-card-title text-on-surface truncate">
							{title}
						</h3>
					)}
					{subtitle && <p className="text-body text-on-surface-variant truncate">{subtitle}</p>}
					{children}
				</div>

				{action && <div className="shrink-0">{action}</div>}
			</div>
		);
	},
);

CardHeader.displayName = "CardHeader";

/* ================================
 * Card.Content
 * ================================ */

interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {}

const CardContent = forwardRef<HTMLDivElement, CardContentProps>(({ className, ...props }, ref) => (
	<div ref={ref} className={cn("text-body text-on-surface-variant", className)} {...props} />
));

CardContent.displayName = "CardContent";

/* ================================
 * Card.Footer
 * ================================ */

interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
	/** The alignment of the elements */
	align?: "start" | "center" | "end" | "between";
}

const FOOTER_ALIGN_MAP = {
	start: "justify-start",
	center: "justify-center",
	end: "justify-end",
	between: "justify-between",
} as const;

const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
	({ className, align = "end", ...props }, ref) => (
		<div
			ref={ref}
			className={cn("flex items-center gap-2 pt-2", FOOTER_ALIGN_MAP[align], className)}
			{...props}
		/>
	),
);

CardFooter.displayName = "CardFooter";

/* ================================
 * Card.Media
 * ================================ */

interface CardMediaProps extends React.HTMLAttributes<HTMLDivElement> {
	/** The URL of the image */
	src?: string;
	/** The alt text */
	alt?: string;
	/** The height of the media area: 200 px for a picture, that of the content without one */
	height?: number | string;
	/** The position: at the top of the card, or inside the content */
	position?: "top" | "inline";
	/** What lies over the picture, such as a badge in its corner; without `src`, the media itself */
	children?: React.ReactNode;
}

/**
 * The full-bleed offsets for position="top": they compensate the padding of the
 * Card, so that the media reaches the edges whatever the padding.
 */
const MEDIA_BLEED_MAP: Record<CardPadding, string> = {
	none: "rounded-t-container mb-0",
	sm: "-mx-3 -mt-3 mb-3 rounded-t-container",
	md: "-mx-4 -mt-4 mb-4 rounded-t-container",
	lg: "-mx-6 -mt-6 mb-6 rounded-t-container",
};

const CardMedia = forwardRef<HTMLDivElement, CardMediaProps>(
	({ className, src, alt = "", height, position = "top", style, children, ...props }, ref) => {
		const { padding } = useContext(CardContext);
		const size = height ?? (src ? 200 : undefined);

		return (
			<div
				ref={ref}
				className={cn(
					"relative overflow-hidden",
					position === "top" && MEDIA_BLEED_MAP[padding],
					position === "inline" && "rounded-control",
					className,
				)}
				style={{ height: size, ...style }}
				{...props}
			>
				{src && <img src={src} alt={alt} className="size-full object-cover" />}
				{children}
			</div>
		);
	},
);

CardMedia.displayName = "CardMedia";

/* ================================
 * Compound export
 * ================================ */

const Card = Object.assign(CardRoot, {
	Header: CardHeader,
	Content: CardContent,
	Footer: CardFooter,
	Media: CardMedia,
});

export {
	Card,
	type CardContentProps,
	type CardFooterProps,
	type CardHeaderProps,
	type CardMediaProps,
	type CardProps,
	cardVariants,
};
