import { useCallback, useState } from "react";
import { variableOf } from "./roles";

const BRAND = variableOf("brand");

/**
 * The color of a product tried on the site: `--md-brand` on `<html>`, over the kit's own value, so
 * the whole site takes it. It isn't kept: a page that is loaded again shows the neutral default.
 */
export function useBrand(): [string | null, (color: string | null) => void] {
	const [brand, setBrand] = useState<string | null>(
		() => document.documentElement.style.getPropertyValue(BRAND) || null,
	);

	const choose = useCallback((color: string | null) => {
		if (color) document.documentElement.style.setProperty(BRAND, color);
		else document.documentElement.style.removeProperty(BRAND);
		setBrand(color);
	}, []);

	return [brand, choose];
}
