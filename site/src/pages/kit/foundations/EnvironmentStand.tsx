import { useTranslation } from "@verstat/i18n";
import {
	calculateLayoutMode,
	type DeviceType,
	detectDevice,
	detectEnvironmentState,
	detectIsIPad,
	detectOrientation,
	detectOS,
	type Orientation,
	useEnvironment,
	useIsMobile,
	useLayoutMode,
} from "@verstat/ui";
import { useState } from "react";
import { CodeBlock } from "../../../article/CodeBlock";
import { InlineText } from "../../../article/InlineText";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ExampleValue } from "../../../showcase/ExampleValue";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { StandNotes } from "../../../showcase/StandNotes";
import { DocumentLink } from "./shared/DocumentLink";

// The sample is code, one for both languages: how a product connects the environment.
const USAGE_SAMPLE = `import {
  detectEnvironmentState,
  EnvironmentProvider,
  useEnvironment,
  useLayoutMode,
} from "@verstat/ui";

export function App() {
  return (
    <EnvironmentProvider>
      <MainLayout />
    </EnvironmentProvider>
  );
}

function MainLayout() {
  const layoutMode = useLayoutMode(); // "mobile" | "desktop"
  const { capabilities } = useEnvironment();

  return layoutMode === "mobile" ? <PhoneLayout /> : <WideLayout hover={capabilities.canHover} />;
}

// Without React, and on a server, where it takes a window of 1024 × 768 px: a desktop.
const environment = detectEnvironmentState();`;

/** A value of this browser, by the name code reads it with. */
function Readout({
	values,
}: {
	values: readonly (readonly [string, unknown])[];
}): React.ReactElement {
	return (
		<div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
			{values.map(([name, value]) => (
				<ExampleValue key={name} name={name} value={value} />
			))}
		</div>
	);
}

/**
 * The state of `useEnvironment()`, field by field, and the two hooks: they render again whenever
 * the provider replaces its state, or the media query of `useIsMobile` changes.
 */
function BrowserState(): React.ReactElement {
	const environment = useEnvironment();
	const layoutMode = useLayoutMode();
	const isMobile = useIsMobile();
	const { viewport, device, capabilities, app } = environment;

	return (
		<Readout
			values={[
				["viewport.width", viewport.width],
				["viewport.height", viewport.height],
				["viewport.orientation", viewport.orientation],
				["device.type", device.type],
				["device.os", device.os],
				["device.isIPad", device.isIPad],
				["capabilities.hasTouch", capabilities.hasTouch],
				["capabilities.pointer", capabilities.pointer],
				["capabilities.canHover", capabilities.canHover],
				["app.isStandalone", app.isStandalone],
				["useLayoutMode()", layoutMode],
				["useIsMobile()", isMobile],
			]}
		/>
	);
}

/**
 * The detectors, each called as `detectEnvironmentState` calls them: with the size of the window,
 * here the one the provider holds, and with what the navigator says.
 */
function Detectors(): React.ReactElement {
	const { viewport } = useEnvironment();
	const { width, height } = viewport;
	const { userAgent, platform, maxTouchPoints } = navigator;
	const orientation = detectOrientation(width, height);
	const deviceType = detectDevice(userAgent, width, maxTouchPoints);

	return (
		<div className="space-y-4">
			<Readout
				values={[
					["navigator.userAgent", userAgent],
					["navigator.platform", platform],
					["navigator.maxTouchPoints", maxTouchPoints],
				]}
			/>
			<Readout
				values={[
					[`detectOrientation(${width}, ${height})`, orientation],
					["detectIsIPad(navigator)", detectIsIPad(navigator)],
					[
						`detectOS(userAgent, ${JSON.stringify(platform)}, ${maxTouchPoints})`,
						detectOS(userAgent, platform, maxTouchPoints),
					],
					[`detectDevice(userAgent, ${width}, ${maxTouchPoints})`, deviceType],
					[
						`calculateLayoutMode(${JSON.stringify(deviceType)}, ${JSON.stringify(orientation)}, ${width})`,
						calculateLayoutMode(deviceType, orientation, width),
					],
				]}
			/>
			{/* The call is code, so it stands as code above the block, not in its label, which is text. */}
			<div>
				<p className="mb-2 font-mono text-xs text-on-surface-variant">
					detectEnvironmentState(window)
				</p>
				<CodeBlock value={detectEnvironmentState(window)} className="max-h-80" />
			</div>
		</div>
	);
}

export default function EnvironmentStand(): React.ReactElement {
	const { t } = useTranslation("kitFoundations");
	const environment = useEnvironment();

	// The settings start from this browser; the names of the arguments are code, not translated.
	const [controls] = useState<ShowcaseControl[]>(() => [
		{
			name: "deviceType",
			type: "select",
			label: "deviceType",
			options: ["mobile", "tablet", "desktop"],
			defaultValue: environment.device.type,
		},
		{
			name: "orientation",
			type: "select",
			label: "orientation",
			options: ["portrait", "landscape"],
			defaultValue: environment.viewport.orientation,
		},
		{ name: "width", type: "number", label: "width", defaultValue: environment.viewport.width },
	]);

	return (
		<div className="space-y-8">
			<div>
				<StandHeader
					title={t("environment.title")}
					lead={<InlineText text={t("environment.lead")} />}
				/>
				<DocumentLink document="environment.md" />
			</div>

			<ShowcasePanel title={t("environment.state.title")} lead={t("environment.state.lead")}>
				<BrowserState />
			</ShowcasePanel>

			<ShowcasePanel
				title={t("environment.detectors.title")}
				lead={t("environment.detectors.lead")}
			>
				<Detectors />
			</ShowcasePanel>

			<ComponentShowcase
				title={t("environment.rule.title")}
				description={t("environment.rule.description")}
				controls={controls}
				renderPreview={(props) => {
					const deviceType = props.deviceType as DeviceType;
					const orientation = props.orientation as Orientation;
					const width = Number(props.width);

					return (
						<div className="space-y-2 text-center">
							<p className="font-mono text-sm text-on-surface-variant">
								{`calculateLayoutMode(${JSON.stringify(deviceType)}, ${JSON.stringify(orientation)}, ${width})`}
							</p>
							<p className="font-mono text-2xl font-semibold text-primary">
								{calculateLayoutMode(deviceType, orientation, width)}
							</p>
						</div>
					);
				}}
				renderValue={(props) => ({
					layoutMode: calculateLayoutMode(
						props.deviceType as DeviceType,
						props.orientation as Orientation,
						Number(props.width),
					),
				})}
			/>

			<StandNotes
				title={t("environment.usage.title")}
				lead={t("environment.usage.lead")}
				notes={[
					t("environment.notes.hooks"),
					t("environment.notes.isMobile"),
					t("environment.notes.initialState"),
				]}
				code={USAGE_SAMPLE}
			/>

			<StandNotes
				title={t("environment.notes.title")}
				notes={[t("environment.notes.rule"), t("environment.notes.updates")]}
			/>
		</div>
	);
}
