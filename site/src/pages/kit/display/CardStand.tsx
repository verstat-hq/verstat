import { useTranslation } from "@verstat/i18n";
import { Badge, Button, Card } from "@verstat/ui";
import { ImageOff } from "@verstat/ui/icons";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import laptop from "../foundations/press/laptop.svg";
import { CardListExample } from "./card/CardListExample";

// The labels of the settings are the names of the props: they aren't translated, and the set
// doesn't depend on the language.
const controls: ShowcaseControl[] = [
	{
		name: "variant",
		type: "select",
		label: "variant",
		options: ["elevated", "filled", "outlined"],
		defaultValue: "elevated",
	},
	{
		name: "padding",
		type: "select",
		label: "padding",
		options: ["none", "sm", "md", "lg"],
		defaultValue: "md",
	},
	{
		name: "interactive",
		type: "switch",
		label: "interactive",
		defaultValue: false,
	},
];

export default function CardStand(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");

	return (
		<div className="space-y-8">
			<StandHeader title="Card" lead={t("card.lead")} component="card" />

			<ComponentShowcase
				title="Card"
				description={t("card.description")}
				controls={controls}
				renderPreview={(props) => (
					<div className="w-full max-w-sm">
						<Card
							variant={props.variant as "elevated"}
							padding={props.padding as "md"}
							interactive={props.interactive as boolean}
						>
							<Card.Header title={t("card.sample.title")} subtitle={t("card.sample.subtitle")} />
							<Card.Content>
								<p>{t("card.sample.content")}</p>
							</Card.Content>
							<Card.Footer>
								<Button variant="text" size="sm">
									{t("card.sample.details")}
								</Button>
								<Button variant="tonal" size="sm">
									{t("card.sample.notify")}
								</Button>
							</Card.Footer>
						</Card>
					</div>
				)}
			/>

			{/* All the variants side by side. The line under the title is the token or the class the
			    variant gives. */}
			<ShowcasePanel
				title={t("card.variants.title")}
				className="grid grid-cols-1 sm:grid-cols-3 gap-4"
			>
				<Card variant="elevated">
					<Card.Header title="Elevated" subtitle={t("card.variants.elevated")} />
					<Card.Content>
						<p>shadow-panel</p>
					</Card.Content>
				</Card>
				<Card variant="filled">
					<Card.Header title="Filled" subtitle={t("card.variants.filled")} />
					<Card.Content>
						<p>surface-container-highest</p>
					</Card.Content>
				</Card>
				<Card variant="outlined">
					<Card.Header title="Outlined" subtitle={t("card.variants.outlined")} />
					<Card.Content>
						<p>border outline-variant</p>
					</Card.Content>
				</Card>
			</ShowcasePanel>

			{/* A child lies over the picture where it places itself, and is the media where there is none. */}
			<ShowcasePanel
				title={t("card.media.title")}
				lead={t("card.media.lead")}
				className="grid grid-cols-1 gap-4 sm:grid-cols-2"
			>
				<Card>
					<Card.Media src={laptop} alt={t("card.media.picture")} height={140}>
						<div className="absolute top-3 left-3">
							<Badge label={t("card.media.badge")} tone="success" />
						</div>
					</Card.Media>
					<Card.Header title={t("card.sample.title")} subtitle={t("card.sample.subtitle")} />
				</Card>
				<Card>
					<Card.Media height={140}>
						<div className="flex size-full flex-col items-center justify-center gap-2 bg-surface-container text-on-surface-variant">
							<ImageOff aria-hidden className="size-6" />
							<span className="text-caption">{t("card.media.none")}</span>
						</div>
					</Card.Media>
					<Card.Header title={t("card.sample.title")} subtitle={t("card.sample.subtitle")} />
				</Card>
			</ShowcasePanel>

			<ShowcasePanel title={t("card.list.title")} lead={t("card.list.lead")}>
				<CardListExample />
			</ShowcasePanel>
		</div>
	);
}
