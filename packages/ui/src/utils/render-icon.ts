import { type ComponentType, createElement, isValidElement, type ReactNode } from "react";

/**
 * The icon of an item: a ready node, or an icon itself, as the dictionary of an enumeration
 * (`EnumOption`) holds it. An icon of Lucide is an object, which React can't draw as a child.
 */
export function renderIcon(icon: unknown): ReactNode {
	const isComponent =
		typeof icon === "function" ||
		(typeof icon === "object" && icon !== null && "$$typeof" in icon && !isValidElement(icon));
	return isComponent
		? createElement(icon as ComponentType<{ className?: string; "aria-hidden"?: boolean }>, {
				className: "size-4",
				"aria-hidden": true,
			})
		: (icon as ReactNode);
}
