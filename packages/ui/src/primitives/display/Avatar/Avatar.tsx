import { type LucideIcon, User } from "lucide-react";
import { forwardRef, useState } from "react";
import type { ControlSize } from "../../../types/size.js";
import { cn } from "../../../utils/cn.js";
import { cva } from "../../../utils/variants.js";
import { initials } from "./initials.js";

export interface AvatarProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
	/** Whose it is, a name or an email: the initials are taken from it. */
	name: string;
	/** The address of a photo. Until it is loaded, and if it can't be, the initials stay. */
	image?: string | null;
	/** An icon in place of the initials, for what has none, such as a company. */
	icon?: LucideIcon;
	/** `sm` is 32 px, for a row; `md` 40, for a card; `lg` 56, for the head of a page. */
	size?: ControlSize;
}

const avatarVariants = cva(
	"relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-pill bg-secondary-container font-semibold text-on-secondary-container",
	{
		variants: {
			size: {
				sm: "size-8 text-caption",
				md: "size-10 text-body",
				lg: "size-14 text-card-title",
			},
		},
	},
);

const ICON_SIZE: Record<ControlSize, string> = { sm: "size-4", md: "size-5", lg: "size-7" };

/**
 * Avatar — a person or a company in a circle: a photo, or the initials of the name, or an icon.
 *
 * The name stands beside it nearly always, so a screen reader passes it by. Where it stands alone,
 * give it an `aria-label`.
 *
 * @example
 * <Avatar name="Olena Kravets" />
 */
export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(
	({ name, image, icon, size = "md", className, "aria-label": label, ...props }, ref) => {
		// By the address, not by a flag: another photo in the same place starts anew.
		const [loaded, setLoaded] = useState<string | null>(null);
		const [failed, setFailed] = useState<string | null>(null);
		const letters = icon ? "" : initials(name);
		const Icon = icon ?? User;

		return (
			<span
				ref={ref}
				{...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
				className={cn(avatarVariants({ size }), className)}
				{...props}
			>
				{/* A photo with a transparent ground would show the initials through itself. */}
				{(!image || loaded !== image) && (letters || <Icon className={ICON_SIZE[size]} />)}
				{image && failed !== image && (
					<img
						src={image}
						alt=""
						draggable={false}
						onLoad={() => setLoaded(image)}
						onError={() => setFailed(image)}
						className="absolute inset-0 size-full object-cover"
					/>
				)}
			</span>
		);
	},
);

Avatar.displayName = "Avatar";
