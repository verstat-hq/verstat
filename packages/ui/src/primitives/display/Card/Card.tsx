import { Slot } from "@radix-ui/react-slot";
import { createContext, forwardRef, useContext } from "react";
import { cn } from "../../../utils/cn.js";
import { cva, type VariantProps } from "../../../utils/variants.js";

/* ================================
 * Card (the container)
 * ================================ */

type CardPadding = "none" | "sm" | "md" | "lg";

/**
 * The context passes the card's current padding to its nested parts (Card.Media
 * in particular), so that a full-bleed media compensates exactly the padding set
 * on the Card.
 */
const CardContext = createContext<{ padding: CardPadding }>({ padding: "md" });

const cardVariants = cva("rounded-container overflow-hidden transition-shadow duration-200", {
	variants: {
		variant: {
			elevated: "bg-surface-container-low shadow-elevation-1",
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
	/** An interactive card: hover and active effects, cursor: pointer */
	interactive?: boolean;

	/** The Radix pattern of rendering as another element */
	asChild?: boolean;
}

const CardRoot = forwardRef<HTMLDivElement, CardProps>(
	(
		{ className, variant, padding, interactive = false, asChild = false, onKeyDown, ...props },
		ref,
	) => {
		const Comp = asChild ? Slot : "div";
		const resolvedPadding: CardPadding = padding ?? "md";

		// Activation from the keyboard for the role button (Enter or Space).
		// With asChild, the child element itself (a or button) handles the keyboard.
		const handleKeyDown =
			interactive && !asChild
				? (event: React.KeyboardEvent<HTMLDivElement>) => {
						onKeyDown?.(event);
						if (event.defaultPrevented) return;
						if (event.key === "Enter" || event.key === " ") {
							event.preventDefault();
							event.currentTarget.click();
						}
					}
				: onKeyDown;

		return (
			<CardContext.Provider value={{ padding: resolvedPadding }}>
				<Comp
					ref={ref}
					className={cn(
						cardVariants({ variant, padding }),
						interactive &&
							"cursor-pointer hover:shadow-elevation-2 active:shadow-elevation-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
						className,
					)}
					role={interactive && !asChild ? "button" : undefined}
					tabIndex={interactive && !asChild ? 0 : undefined}
					onKeyDown={handleKeyDown}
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
	({ className, title, subtitle, action, avatar, children, ...props }, ref) => (
		<div ref={ref} className={cn("flex items-center gap-3", className)} {...props}>
			{avatar && <div className="shrink-0">{avatar}</div>}

			<div className="flex-1 min-w-0">
				{title && <h3 className="text-base font-semibold text-on-surface truncate">{title}</h3>}
				{subtitle && <p className="text-sm text-on-surface-variant truncate">{subtitle}</p>}
				{children}
			</div>

			{action && <div className="shrink-0">{action}</div>}
		</div>
	),
);

CardHeader.displayName = "CardHeader";

/* ================================
 * Card.Content
 * ================================ */

interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {}

const CardContent = forwardRef<HTMLDivElement, CardContentProps>(({ className, ...props }, ref) => (
	<div ref={ref} className={cn("text-sm text-on-surface-variant", className)} {...props} />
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
	/** The height of the media area */
	height?: number | string;
	/** The position: at the top of the card, or inside the content */
	position?: "top" | "inline";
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
	({ className, src, alt = "", height = 200, position = "top", ...props }, ref) => {
		const { padding } = useContext(CardContext);

		return (
			<div
				ref={ref}
				className={cn(
					"overflow-hidden",
					position === "top" && MEDIA_BLEED_MAP[padding],
					position === "inline" && "rounded-control",
					className,
				)}
				{...props}
			>
				{src && (
					<img
						src={src}
						alt={alt}
						className="w-full object-cover"
						style={{ height: typeof height === "number" ? `${height}px` : height }}
					/>
				)}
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
