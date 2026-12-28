import { useTranslation } from "@verstat/i18n";
import { Avatar, type ControlSize } from "@verstat/ui";
import { Building2 } from "@verstat/ui/icons";
import { useMemo } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { SAMPLE_PHOTO } from "../../../showcase/sample-photo";

/** Names of every kind, and what the kit makes of them. */
const NAMES = [
	"Olena Kravets",
	"Кравець Олена Петрівна",
	"olena@example.com",
	"«Сокіл» ТОВ",
	"Склад №5",
	"42",
];

export default function AvatarStand(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{ name: "name", type: "input", label: "name", defaultValue: "Olena Kravets" },
			{ name: "image", type: "switch", label: "image", defaultValue: false },
			{ name: "icon", type: "switch", label: "icon", defaultValue: false },
			{
				name: "size",
				type: "select",
				label: "size",
				options: ["sm", "md", "lg"],
				defaultValue: "md",
			},
		],
		[],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="Avatar" lead={t("avatar.lead")} component="avatar" />

			<ComponentShowcase
				title="Avatar"
				description={t("avatar.description")}
				controls={controls}
				renderPreview={(props) => (
					<Avatar
						name={String(props.name)}
						image={props.image ? SAMPLE_PHOTO : undefined}
						icon={props.icon ? Building2 : undefined}
						size={props.size as ControlSize}
					/>
				)}
			/>

			<ShowcasePanel title={t("avatar.names.title")} lead={t("avatar.names.lead")}>
				<ul className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
					{NAMES.map((name) => (
						<li key={name} className="flex min-w-0 items-center gap-3 text-body">
							<Avatar name={name} />
							<span className="truncate">{name}</span>
						</li>
					))}
				</ul>
			</ShowcasePanel>

			<ShowcasePanel title={t("avatar.photo.title")} lead={t("avatar.photo.lead")}>
				<ul className="flex flex-wrap gap-6 text-body">
					<li className="flex items-center gap-3">
						<Avatar name="Olena Kravets" image={SAMPLE_PHOTO} />
						{t("avatar.photo.loaded")}
					</li>
					<li className="flex items-center gap-3">
						<Avatar name="Olena Kravets" image="data:image/png;base64,broken" />
						{t("avatar.photo.failed")}
					</li>
				</ul>
			</ShowcasePanel>
		</div>
	);
}
