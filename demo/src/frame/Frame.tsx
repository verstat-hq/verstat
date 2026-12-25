import { useTranslation } from "@verstat/i18n";
import {
	BottomSheet,
	ColorPicker,
	IconButton,
	SegmentedControl,
	useLayoutMode,
	useOverlayState,
	useTheme,
} from "@verstat/ui";
import { Monitor, Moon, Palette, Smartphone, Sun } from "@verstat/ui/icons";
import { useEffect, useMemo, useState } from "react";
import { Stage } from "./Stage";
import { useApps } from "./use-apps";

/** What is seen: one of the kits, or both, with a curtain between them. */
export type View = "old" | "new" | "curtain";
export type Device = "computer" | "phone";

/** Sample colors of a product: data, not a look. The yellow one is too light for a white text. */
const BRANDS = [
	"#1f5fd6",
	"#0b7a5c",
	"#b4472b",
	"#f5b800",
	"#7a3fc4",
	"#c2185b",
	"#0f766e",
	"#334155",
];

/** The page around the two applications: which kit is seen, on what, and in what color. */
export function Frame(): React.ReactElement {
	const { t, i18n } = useTranslation("frame");
	const { theme, setTheme } = useTheme();
	const isPhone = useLayoutMode() === "mobile";
	const [view, setView] = useState<View>("new");
	const [device, setDevice] = useState<Device>("computer");
	const settings = useOverlayState();
	const { state, change, refOf } = useApps({
		theme,
		language: i18n.language,
		brand: null,
		hash: "#/orders",
	});

	// The bar follows the applications: the theme and the language can be changed in them too.
	useEffect(() => setTheme(state.theme), [state.theme, setTheme]);
	useEffect(() => {
		if (i18n.language !== state.language) void i18n.changeLanguage(state.language);
		document.documentElement.lang = state.language;
	}, [state.language, i18n]);
	useEffect(() => {
		document.title = t("title");
	}, [t]);

	const views = useMemo(
		() => (["old", "new", "curtain"] as const).map((value) => ({ value, label: t(value) })),
		[t],
	);
	const devices = useMemo(
		() => [
			{ value: "computer", label: t("computer"), icon: Monitor },
			{ value: "phone", label: t("phone"), icon: Smartphone },
		],
		[t],
	);

	const isDark = state.theme === "dark";
	const color = (
		<ColorPicker
			size={isPhone ? "md" : "sm"}
			label={isPhone ? t("color") : undefined}
			palette={BRANDS}
			clearable
			placeholder={t("neutral")}
			value={state.brand}
			onChange={(brand) => change({ brand })}
		/>
	);
	const themeButton = (
		<IconButton
			size={isPhone ? "md" : "sm"}
			icon={isDark ? Sun : Moon}
			label={isDark ? t("light") : t("dark")}
			onClick={() => change({ theme: isDark ? "light" : "dark" })}
		/>
	);

	return (
		<div className="flex h-dvh flex-col bg-ground">
			<header className="flex shrink-0 items-center gap-3 border-outline-variant border-b bg-ground px-3 py-1.5">
				<nav aria-label={t("kit")} className="min-w-0">
					<SegmentedControl items={views} value={view} onChange={setView} size="sm" />
				</nav>
				{!isPhone && (
					<SegmentedControl items={devices} value={device} onChange={setDevice} size="sm" />
				)}
				<div className="ml-auto flex items-center gap-1.5">
					{isPhone ? (
						<IconButton size="md" icon={Palette} label={t("settings")} onClick={settings.open} />
					) : (
						<div className="w-44" title={t("color")}>
							{color}
						</div>
					)}
					{themeButton}
				</div>
			</header>
			<Stage view={view} device={isPhone ? "computer" : device} hash={state.hash} refOf={refOf} />
			{settings.canRender && (
				<BottomSheet
					open={settings.isActive}
					onClose={settings.close}
					onExited={settings.onExited}
					title={t("settings")}
				>
					{color}
				</BottomSheet>
			)}
		</div>
	);
}
