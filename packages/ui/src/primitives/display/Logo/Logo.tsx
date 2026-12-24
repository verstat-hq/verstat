import type { ComponentPropsWithoutRef } from "react";
import { type BrandDrawing, getBrand } from "../../../brand/brand.js";
import { cn } from "../../../utils/cn.js";

export interface LogoProps extends ComponentPropsWithoutRef<"div"> {
	/** How it is shown: collapsed (the compact form, or the mark only) or expanded (the full form) */
	collapsed?: boolean;
	/** The size of the logo */
	size?: "sm" | "md" | "lg";
	/** Extra CSS classes */
	className?: string;
	/**
	 * The name of the product. From `configureBrand` by default. Given here, the logo is composed of
	 * the mark and this name: the letters of a drawn logo can't change.
	 */
	name?: string;
	/** The accented tail of the name (".io"). From `configureBrand` by default; composes the logo too */
	suffix?: string;
}

// A logo of the product's own stands in a box as high as the plate of the mark, `box`: a head that
// holds either has one height.
const sizeVariants = {
	sm: {
		box: "h-9",
		image: "h-5",
		drawn: "[&_img]:h-5 [&_svg:not(svg_*)]:h-5",
		icon: "w-6 h-6",
		text: "text-lg",
		gap: "gap-2",
	},
	md: {
		box: "h-11",
		image: "h-7",
		drawn: "[&_img]:h-7 [&_svg:not(svg_*)]:h-7",
		icon: "w-8 h-8",
		text: "text-xl",
		gap: "gap-2.5",
	},
	lg: {
		box: "h-13",
		image: "h-9",
		drawn: "[&_img]:h-9 [&_svg:not(svg_*)]:h-9",
		icon: "w-10 h-10",
		text: "text-2xl",
		gap: "gap-3",
	},
};

/**
 * One picture of the logo, fitted into its place: whole, in its own proportions, whatever they are. The
 * height comes from the size of the logo and the width follows; one that is too wide for its place gets
 * smaller. The kit sets this itself and asks nothing of the picture.
 */
function Drawing({
	drawing: Picture,
	variants,
}: {
	drawing: BrandDrawing;
	variants: { image: string; drawn: string };
}) {
	// The first image isn't seen: it takes the place, as wide as the height and the limit of the width
	// make it. The second fills that width, and its height follows from its proportions. One image
	// can't do both: with its height set and its width limited it is squeezed. The second is laid out
	// eight times larger and scaled down: Safari drops the fraction of the height it draws an SVG at, and
	// at the size of a logo that makes it a few pixels narrower than its place, off the line of what
	// stands under it. The alt is empty: the name of the product is on the root of the logo.
	if (typeof Picture === "string") {
		return (
			<span className="relative inline-flex max-w-full">
				<img src={Picture} alt="" className={cn("invisible w-auto max-w-full", variants.image)} />
				<img
					src={Picture}
					alt=""
					draggable={false}
					className="absolute top-1/2 left-0 h-auto w-[800%] max-w-none origin-top-left -translate-y-[6.25%] scale-[0.125]"
				/>
			</span>
		);
	}

	// What the component of a product draws is there once, as its ids are: an inline `<svg>` fits itself
	// into its box by its `viewBox`, and an `<img>` is fitted by `object-contain`, but for an SVG.
	return (
		<span
			className={cn(
				"contents [&_img]:w-auto [&_img]:max-w-full [&_img:not([src*='.svg'],[src^='data:image/svg'])]:object-contain [&_svg:not(svg_*)]:w-auto [&_svg:not(svg_*)]:max-w-full",
				variants.drawn,
			)}
		>
			<Picture />
		</span>
	);
}

/**
 * Logo: the logo of the product, from the brand's config.
 *
 * Nothing is built in: different products are built on `@verstat/ui`, and each sets its brand with
 * `configureBrand`. A product with a logo of its own gives its pictures, a full and a compact one
 * for each theme, and they are shown as they are. For a product without one, the logo is composed of the
 * mark, on a plate, and the name in the font of the interface; without a mark, it is the name alone;
 * without a name, the mark alone.
 *
 * A collapsed logo, as in a navigation rail, is the compact form of the drawn logo, or the mark of a
 * composed one; so with neither it draws nothing — as it does with neither a name nor a mark.
 */
export function Logo({
	collapsed = false,
	size = "md",
	className,
	name,
	suffix,
	...props
}: LogoProps) {
	const variants = sizeVariants[size];
	const brand = getBrand();
	const brandName = name ?? brand.name;
	const brandSuffix = suffix ?? brand.suffix;

	// A name of its own asks for a text, which the drawing of the brand can't show.
	if (brand.logo && name === undefined && suffix === undefined) {
		// The letters of a drawing are not text: a screen reader takes the name from here.
		const label = `${brandName}${brandSuffix ?? ""}`;

		const { light, dark } = collapsed ? brand.logo.compact : brand.logo.full;

		return (
			<div
				{...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
				className={cn("inline-flex max-w-full items-center select-none", variants.box, className)}
				{...props}
			>
				{/* The class `dark` chooses, as it does for the roles, and not `useTheme`: outside
				    `ThemeProvider` the hook doesn't follow a switch. */}
				<span className="contents dark:hidden">
					<Drawing drawing={light} variants={variants} />
				</span>
				<span className="hidden dark:contents">
					<Drawing drawing={dark} variants={variants} />
				</span>
			</div>
		);
	}

	const Mark = brand.mark;
	// The name is hidden when collapsed, and when the brand has none.
	const showName = !collapsed && Boolean(brandName);

	if (!Mark && !showName) return null;

	return (
		<div className={cn("inline-flex items-center select-none", variants.gap, className)} {...props}>
			{/* The mark of the logo */}
			{Mark && (
				<div className="relative flex items-center justify-center rounded-container bg-primary-container p-1.5 text-on-primary-container transition-transform hover:scale-105">
					<Mark className={variants.icon} aria-hidden="true" />
				</div>
			)}

			{/* The name of the brand */}
			{showName && (
				<span
					className={cn(
						"font-extrabold tracking-tight text-on-surface transition-opacity duration-200",
						variants.text,
					)}
				>
					{brandName}
					{brandSuffix && <span className="text-primary">{brandSuffix}</span>}
				</span>
			)}
		</div>
	);
}
