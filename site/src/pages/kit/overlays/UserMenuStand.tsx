import { useTranslation } from "@verstat/i18n";
import { UserMenu } from "@verstat/ui";
import { useMemo } from "react";
import { ProseList } from "../../../article/ProseList";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { SAMPLE_PHOTO } from "../../../showcase/sample-photo";
import { useUserItems } from "./shell/hooks/use-user-items";

export default function UserMenuStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const items = useUserItems();

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{ name: "name", type: "input", label: "name", defaultValue: "Olena Kravets" },
			{ name: "caption", type: "input", label: "caption", defaultValue: "olena@example.com" },
			{ name: "image", type: "switch", label: "image", defaultValue: false },
			{ name: "collapsed", type: "switch", label: "collapsed", defaultValue: false },
		],
		[],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="UserMenu" lead={t("userMenu.lead")} component="user-menu" />

			<ComponentShowcase
				title="UserMenu"
				description={t("userMenu.description")}
				controls={controls}
				renderPreview={(props) => (
					// As wide as its place in the side panel, whole and collapsed.
					<div className={props.collapsed ? "w-14" : "w-58"}>
						<UserMenu
							name={String(props.name)}
							caption={String(props.caption) || undefined}
							image={props.image ? SAMPLE_PHOTO : undefined}
							collapsed={Boolean(props.collapsed)}
							items={items}
						/>
					</div>
				)}
			/>

			<ShowcasePanel title={t("userMenu.notes.title")}>
				<ProseList
					items={[t("userMenu.notes.session"), t("userMenu.notes.slot"), t("userMenu.notes.phone")]}
				/>
			</ShowcasePanel>
		</div>
	);
}
