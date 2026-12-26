import { useTranslation } from "@verstat/i18n";
import {
	cn,
	EnvironmentContext,
	type EnvironmentState,
	type LayoutMode,
	SegmentedControl,
	useEnvironment,
} from "@verstat/ui";
import { useMemo, useState } from "react";

export interface ShellFrameProps {
	/**
	 * The layout the frame always stands in. Without it, the frame shows a switch between a wide
	 * screen and a phone, and starts from the layout of the site itself.
	 */
	fixedLayout?: LayoutMode;
	/**
	 * The height of the window: `screen` is a whole screen of an application, `strip` a low window
	 * for one panel of the shell.
	 */
	size?: "screen" | "strip";
	children: React.ReactNode;
}

/**
 * The frame of a stand of the shell: a "window" of a fixed size, in which the shell of an
 * application, or a part of it, stands inside a page of the site.
 *
 * **The layout is substituted by the context of the environment.** `AppShell` takes it from
 * `useLayoutMode()`; the frame puts its own `EnvironmentContext.Provider` and changes one field in the
 * value of the site, `layoutMode`. So the shell of a phone is seen on a wide screen and the other way
 * round, while the rest of the environment stays real.
 *
 * **The frame holds the height of the shell.** The root of `AppShell` and `DesktopSidebar` are made
 * for the height of the browser's window (`h-screen` / `h-dvh`). `AppShell` takes its height through
 * `className` (`h-full`); `DesktopSidebar` has no such prop, so the frame overrides its `aside` by a
 * selector of a descendant: the height of the parent, not of the screen.
 *
 * The overlays of the shell (the system menu) are drawn in a portal in `body`, and the frame doesn't
 * hold them: they open over the whole window, as in an application.
 */
export function ShellFrame({
	fixedLayout,
	size = "screen",
	children,
}: ShellFrameProps): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const environment = useEnvironment();
	const [chosenLayout, setChosenLayout] = useState<LayoutMode>(environment.layoutMode);
	const layout = fixedLayout ?? chosenLayout;

	const framed = useMemo<EnvironmentState>(
		() => ({ ...environment, layoutMode: layout }),
		[environment, layout],
	);

	const layouts = useMemo(
		() => [
			{ value: "desktop", label: t("shell.frame.desktop") },
			{ value: "mobile", label: t("shell.frame.mobile") },
		],
		[t],
	);

	return (
		<div className="flex w-full min-w-0 flex-col items-center gap-4">
			{!fixedLayout && (
				<SegmentedControl
					aria-label={t("shell.frame.layout")}
					size="sm"
					items={layouts}
					itemValue="value"
					itemLabel="label"
					value={layout}
					onChange={(value: LayoutMode | null) => {
						if (value) setChosenLayout(value);
					}}
				/>
			)}

			{/* The wide window doesn't get narrower than its least width: on a phone it scrolls
			    sideways, rather than squeezing the sidebar together with the working area. */}
			<div className="w-full overflow-x-auto">
				<div
					className={cn(
						"mx-auto overflow-hidden rounded-container bg-ground shadow-menu [&_aside]:h-full",
						layout === "mobile" ? "w-[375px] max-w-full" : "w-full min-w-[52rem]",
						size === "strip" ? "h-[280px]" : "h-[640px]",
					)}
				>
					<EnvironmentContext.Provider value={framed}>{children}</EnvironmentContext.Provider>
				</div>
			</div>
		</div>
	);
}
