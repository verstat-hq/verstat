import { useTranslation } from "@verstat/i18n";
import { Logo } from "@verstat/ui";
import { useMemo } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { LogoExample } from "./logo/LogoExample";

type LogoSize = "sm" | "md" | "lg";
const SIZES: LogoSize[] = ["sm", "md", "lg"];

/**
 * The stand of the logo. The brand of the site is set once, at the start (`configureBrand`), and
 * isn't set again here: it is the state of the whole application, and the logo of the side panel
 * reads it too. The kit has no logo and no mark of its own, so both here are the site's: the drawn
 * logo is what `Logo` shows with no props, and the mark is in the composed ones. The page shows
 * what `Logo` takes from the brand, and what its props change.
 */
export default function LogoStand(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{ name: "name", type: "input", label: t("logo.controls.name"), defaultValue: "" },
			{ name: "suffix", type: "input", label: t("logo.controls.suffix"), defaultValue: "" },
			{ name: "size", type: "select", label: "size", options: SIZES, defaultValue: "md" },
			{ name: "collapsed", type: "switch", label: "collapsed", defaultValue: false },
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="Logo" lead={t("logo.lead")} component="logo" />

			<ComponentShowcase
				title="Logo"
				description={t("logo.description")}
				controls={controls}
				renderPreview={(props) => (
					// An empty field passes no prop, and the value comes from the brand.
					<Logo
						name={String(props.name) || undefined}
						suffix={String(props.suffix) || undefined}
						size={props.size as LogoSize}
						collapsed={Boolean(props.collapsed)}
					/>
				)}
			/>

			<ShowcasePanel
				title={t("logo.sizes.title")}
				lead={t("logo.sizes.lead")}
				className="flex flex-wrap items-end gap-x-10 gap-y-6"
			>
				{SIZES.map((size) => (
					<LogoExample key={size} caption={size}>
						<Logo size={size} />
					</LogoExample>
				))}
				{SIZES.map((size) => (
					<LogoExample key={size} caption={`collapsed · ${size}`}>
						<Logo size={size} collapsed />
					</LogoExample>
				))}
			</ShowcasePanel>

			<ShowcasePanel
				title={t("logo.source.title")}
				lead={t("logo.source.lead")}
				className="flex flex-wrap items-end gap-x-10 gap-y-6"
			>
				<LogoExample caption="configureBrand">
					<Logo />
				</LogoExample>
				<LogoExample caption="name · suffix">
					<Logo name={t("logo.sample.name")} suffix={t("logo.sample.suffix")} />
				</LogoExample>
				<LogoExample caption="name · suffix · collapsed">
					<Logo name={t("logo.sample.name")} suffix={t("logo.sample.suffix")} collapsed />
				</LogoExample>
				<LogoExample caption={'name=""'}>
					<Logo name="" />
				</LogoExample>
			</ShowcasePanel>
		</div>
	);
}
