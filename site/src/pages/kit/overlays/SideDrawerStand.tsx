import { useTranslation } from "@verstat/i18n";
import { Button, SideDrawer, useOverlayState } from "@verstat/ui";
import { useMemo } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { StandHeader } from "../../../showcase/StandHeader";

/**
 * The preview of the showcase: a component of its own, so that the state of the overlay lives at the
 * top level of a component.
 */
function SideDrawerPreview({ props }: { props: Record<string, unknown> }): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const drawer = useOverlayState();

	return (
		<div className="flex flex-col gap-3 items-center">
			<Button variant="filled" onClick={drawer.open}>
				{t("sideDrawer.preview.open")}
			</Button>
			<p className="text-xs text-on-surface-variant">{t("sideDrawer.preview.hint")}</p>

			{drawer.canRender && (
				<SideDrawer
					open={drawer.isActive}
					onClose={drawer.close}
					onExited={drawer.onExited}
					title={String(props.title)}
					header={
						props.withHeader ? (
							<div className="flex gap-2 pt-3">
								<Button size="sm" variant="text">
									{t("sideDrawer.preview.edit")}
								</Button>
								<Button size="sm" variant="text">
									{t("sideDrawer.preview.link")}
								</Button>
							</div>
						) : undefined
					}
					footer={
						props.withFooter ? (
							<span className="text-sm font-semibold text-primary">
								{t("sideDrawer.preview.passport")}
							</span>
						) : undefined
					}
				>
					<div className="space-y-3 text-sm text-on-surface">
						{Array.from({ length: props.longContent ? 30 : 4 }, (_, i) => (
							// biome-ignore lint/suspicious/noArrayIndexKey: the rows of the demo have no identity
							<p key={i}>{t("sideDrawer.preview.row", { number: i + 1 })}</p>
						))}
					</div>
				</SideDrawer>
			)}
		</div>
	);
}

export default function SideDrawerStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "title",
				type: "input",
				label: "title",
				defaultValue: t("sideDrawer.sample.title"),
			},
			{
				name: "withHeader",
				type: "switch",
				label: t("sideDrawer.controls.withHeader"),
				defaultValue: true,
			},
			{
				name: "withFooter",
				type: "switch",
				label: t("sideDrawer.controls.withFooter"),
				defaultValue: true,
			},
			{
				name: "longContent",
				type: "switch",
				label: t("sideDrawer.controls.longContent"),
				defaultValue: false,
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="SideDrawer" lead={t("sideDrawer.lead")} component="side-drawer" />

			<ComponentShowcase
				title="SideDrawer"
				description={t("sideDrawer.description")}
				controls={controls}
				renderPreview={(props) => <SideDrawerPreview props={props} />}
			/>
		</div>
	);
}
