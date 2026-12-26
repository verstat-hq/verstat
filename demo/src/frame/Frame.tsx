import { useTranslation } from "@verstat/i18n";
import {
	BottomSheet,
	ColorPicker,
	IconButton,
	SegmentedControl,
	Select,
	useLayoutMode,
	useOverlayState,
	useTheme,
} from "@verstat/ui";
import { Monitor, Moon, Palette, Smartphone, Sun } from "@verstat/ui/icons";
import { useEffect, useMemo, useState } from "react";
import { DATA_MODES, type DataMode } from "../app/data/records";
import { BUILD_NAME } from "../build";
import { Stage } from "./Stage";
import { useApp } from "./use-app";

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

/** The page around the application: which build it is of, on what it is seen, with what data and color. */
export function Frame(): React.ReactElement {
	const { t, i18n } = useTranslation("frame");
	const { theme, setTheme } = useTheme();
	const isPhone = useLayoutMode() === "mobile";
	const [device, setDevice] = useState<Device>("computer");
	const settings = useOverlayState();
	const { state, change, frame } = useApp({
		theme,
		language: i18n.resolvedLanguage ?? i18n.language,
		brand: null,
		hash: "#/orders",
		data: "live",
	});

	// The bar follows the application: the theme and the language can be changed in it too.
	// Only a difference is set: the kit keeps what is set as the choice of the person.
	useEffect(() => {
		if (state.theme !== theme) setTheme(state.theme);
	}, [state.theme, theme, setTheme]);
	useEffect(() => {
		if (i18n.resolvedLanguage !== state.language) void i18n.changeLanguage(state.language);
	}, [state.language, i18n]);
	useEffect(() => {
		document.title = t("title");
	}, [t]);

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

	const data = (
		<Select
			size={isPhone ? "md" : "sm"}
			label={isPhone ? t("data") : undefined}
			aria-label={t("data")}
			items={DATA_MODES.map((mode) => ({ value: mode, label: t(`mode.${mode}`) }))}
			itemValue="value"
			itemLabel="label"
			value={state.data}
			onChange={(mode: DataMode | null) => change({ data: mode ?? "live" })}
		/>
	);

	return (
		<div className="flex h-dvh flex-col bg-ground">
			<header className="flex shrink-0 items-center gap-3 border-outline-variant border-b bg-ground px-3 py-1.5">
				<p className="min-w-0 truncate text-body text-on-surface-variant">
					<span className="font-semibold text-on-surface">@verstat/ui</span> {BUILD_NAME}
				</p>
				{!isPhone && (
					<SegmentedControl
						aria-label={t("device")}
						items={devices}
						value={device}
						onChange={setDevice}
						size="sm"
					/>
				)}
				{!isPhone && (
					<div className="flex items-center gap-2">
						<span className="text-caption text-on-surface-variant max-lg:hidden">{t("data")}</span>
						<div className="w-48">{data}</div>
					</div>
				)}
				<div className="ml-auto flex items-center gap-1.5">
					{isPhone ? (
						<IconButton size="md" icon={Palette} label={t("settings")} onClick={settings.open} />
					) : (
						<div className="w-44" title={t("color")}>
							{color}
						</div>
					)}
					<IconButton
						size={isPhone ? "md" : "sm"}
						icon={isDark ? Sun : Moon}
						label={isDark ? t("light") : t("dark")}
						onClick={() => change({ theme: isDark ? "light" : "dark" })}
					/>
				</div>
			</header>
			<Stage device={isPhone ? "computer" : device} hash={state.hash} frame={frame} />
			{settings.canRender && (
				<BottomSheet
					open={settings.isActive}
					onClose={settings.close}
					onExited={settings.onExited}
					title={t("settings")}
				>
					<div className="flex flex-col gap-4">
						{data}
						{color}
					</div>
				</BottomSheet>
			)}
		</div>
	);
}
