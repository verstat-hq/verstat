import { ChevronDown } from "@verstat/ui/icons";

/** The version the placeholder shows: a number, the same in every language. */
const DEMO_VERSION = "1.4";

/**
 * A placeholder of a compact control of the application in the right part of the header of a
 * phone, the slot `trailing` of `MobileTopHeader` and `mobileHeaderTrailing` of `AppShell`: it
 * looks like a compact switcher of versions and switches nothing. The real control comes from the
 * application; the header only gives it its place.
 */
export function DemoAccessory(): React.ReactElement {
	return (
		<div className="flex h-9 items-center gap-1.5 rounded-control px-2 font-medium text-on-surface text-sm">
			<span className="truncate">{DEMO_VERSION}</span>
			<ChevronDown className="size-4 shrink-0 text-on-surface-variant" aria-hidden="true" />
		</div>
	);
}
