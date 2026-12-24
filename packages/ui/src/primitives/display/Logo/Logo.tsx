import type { ComponentPropsWithoutRef } from "react";
import { type BrandDrawings, getBrand } from "../../../brand/brand.js";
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

// A drawn logo stands in a box as high as the plate of the mark, `box`: a head that holds either
// has one height.
const sizeVariants = {
	sm: {
		box: "h-9",
		drawing: "h-5",
		icon: "w-6 h-6",
		text: "text-lg",
		gap: "gap-2",
	},
	md: {
		box: "h-11",
		drawing: "h-7",
		icon: "w-8 h-8",
		text: "text-xl",
		gap: "gap-2.5",
	},
	lg: {
		box: "h-13",
		drawing: "h-9",
		icon: "w-10 h-10",
		text: "text-2xl",
		gap: "gap-3",
	},
};

/**
 * The drawings of a logo for the two themes, one of them hidden. The class `dark` chooses, as it
 * does for the roles, and not `useTheme`: outside `ThemeProvider` the hook doesn't follow a switch.
 *
 * The height is set and the width follows from the proportions of the drawing; one wider than its
 * place is kept within it, where an SVG gets smaller and keeps its proportions. There is no
 * `object-contain` for the other images: with it Safari draws an `<img>` a few pixels narrower than
 * its box, and the logo leaves the line of what stands under it.
 */
function ThemedDrawing({ drawings, className }: { drawings: BrandDrawings; className: string }) {
	const { light: Light, dark: Dark } = drawings;
	const drawing = cn("w-auto max-w-full", className);

	return (
		<>
			<Light className={cn(drawing, "block dark:hidden")} />
			<Dark className={cn(drawing, "hidden dark:block")} />
		</>
	);
}

/**
 * Logo: the logo of the product, from the brand's config.
 *
 * Nothing is built in: different products are built on `@verstat/ui`, and each sets its brand with
 * `configureBrand`. A product with a logo of its own gives it drawn, in a full and a compact form
 * for each theme, and it is shown as it is. For a product without one, the logo is composed of the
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

		return (
			<div
				{...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
				className={cn("inline-flex max-w-full items-center select-none", variants.box, className)}
				{...props}
			>
				<ThemedDrawing
					drawings={collapsed ? brand.logo.compact : brand.logo.full}
					className={variants.drawing}
				/>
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
