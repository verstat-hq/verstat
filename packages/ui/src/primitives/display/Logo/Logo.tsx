import type { ComponentPropsWithoutRef } from "react";
import { getBrand } from "../../../brand/brand.js";
import { cn } from "../../../utils/cn.js";

export interface LogoProps extends ComponentPropsWithoutRef<"div"> {
	/** How it is shown: collapsed (the mark only) or expanded (the mark and the name) */
	collapsed?: boolean;
	/** The size of the logo */
	size?: "sm" | "md" | "lg";
	/** Extra CSS classes */
	className?: string;
	/** The name of the product. From `configureBrand` by default */
	name?: string;
	/** The accented tail of the name (".io"). From `configureBrand` by default */
	suffix?: string;
}

const sizeVariants = {
	sm: {
		icon: "w-6 h-6",
		text: "text-lg",
		gap: "gap-2",
	},
	md: {
		icon: "w-8 h-8",
		text: "text-xl",
		gap: "gap-2.5",
	},
	lg: {
		icon: "w-10 h-10",
		text: "text-2xl",
		gap: "gap-3",
	},
};

/**
 * Logo: the logo of the product — the mark and the name from the brand's config.
 *
 * Neither is built in: different products are built on `@verstat/ui`, and each
 * sets its name and its mark with `configureBrand`; the kit has no mark of its own.
 * Without a mark, the logo is the name alone, without the box of the mark; without
 * a name, the mark alone. A collapsed logo, as in a navigation rail, shows the mark
 * only, so without a mark it draws nothing — as it does with neither a name nor a
 * mark.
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
